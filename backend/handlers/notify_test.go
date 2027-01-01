package handlers

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"portfolio-backend/models"
)

func fakeTelegram(t *testing.T, handler http.HandlerFunc) *httptest.Server {
	t.Helper()
	server := httptest.NewServer(handler)
	previous := telegramAPI
	telegramAPI = server.URL
	t.Cleanup(func() {
		telegramAPI = previous
		server.Close()
	})
	return server
}

func TestNotifyNewMessage(t *testing.T) {
	var path, chatID, text string
	calls := 0
	fakeTelegram(t, func(_ http.ResponseWriter, r *http.Request) {
		calls++
		path, chatID, text = r.URL.Path, r.FormValue("chat_id"), r.FormValue("text")
	})
	msg := models.Message{Name: "Rina", Email: "rina@example.com", Message: strings.Repeat("é", 5000)}

	t.Setenv("TELEGRAM_BOT_TOKEN", "")
	t.Setenv("TELEGRAM_CHAT_ID", "")
	notifyNewMessage(msg)
	if calls != 0 {
		t.Fatal("sent a notification without a bot token")
	}

	t.Setenv("TELEGRAM_BOT_TOKEN", "secret")
	t.Setenv("TELEGRAM_CHAT_ID", "42")
	notifyNewMessage(msg)
	if calls != 1 || path != "/botsecret/sendMessage" || chatID != "42" {
		t.Fatalf("calls=%d path=%q chat_id=%q", calls, path, chatID)
	}
	if !strings.Contains(text, "Rina") || !strings.Contains(text, "rina@example.com") {
		t.Fatalf("sender missing from %q", text[:100])
	}
	if n := len([]rune(text)); n > 4096 {
		t.Fatalf("text has %d characters, Telegram allows 4096", n)
	}
}

func TestSendTelegramErrors(t *testing.T) {
	server := fakeTelegram(t, func(w http.ResponseWriter, _ *http.Request) {
		w.WriteHeader(http.StatusUnauthorized)
	})
	if err := sendTelegram("secret", "42", "hi"); err == nil {
		t.Fatal("a rejected notification must be an error")
	}

	server.Close()
	err := sendTelegram("secret", "42", "hi")
	if err == nil {
		t.Fatal("an unreachable server must be an error")
	}
	if strings.Contains(err.Error(), "secret") {
		t.Fatalf("error leaks the bot token: %v", err)
	}
}

func TestNotifyNewMessageRetries(t *testing.T) {
	previous := telegramRetryDelays
	telegramRetryDelays = []time.Duration{0, 0, 0}
	t.Cleanup(func() { telegramRetryDelays = previous })
	t.Setenv("TELEGRAM_BOT_TOKEN", "secret")
	t.Setenv("TELEGRAM_CHAT_ID", "42")

	tests := []struct {
		name    string
		answers []int
		want    int
	}{
		{"stops after a success", []int{502, 429, 200}, 3},
		{"gives up when Telegram stays down", []int{502, 502, 502, 502}, 4},
		{"does not repeat a rejected request", []int{404}, 1},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			calls := 0
			fakeTelegram(t, func(w http.ResponseWriter, _ *http.Request) {
				status := http.StatusOK
				if calls < len(tt.answers) {
					status = tt.answers[calls]
				}
				calls++
				w.WriteHeader(status)
			})
			notifyNewMessage(models.Message{Name: "Rina"})
			if calls != tt.want {
				t.Fatalf("sent %d times, want %d", calls, tt.want)
			}
		})
	}

	t.Run("retries a dropped connection", func(t *testing.T) {
		calls := 0
		fakeTelegram(t, func(w http.ResponseWriter, _ *http.Request) {
			calls++
			if calls == 1 {
				panic(http.ErrAbortHandler)
			}
		})
		notifyNewMessage(models.Message{Name: "Rina"})
		if calls != 2 {
			t.Fatalf("sent %d times, want 2", calls)
		}
	})
}
