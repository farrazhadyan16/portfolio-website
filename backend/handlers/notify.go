package handlers

import (
	"errors"
	"fmt"
	"log"
	"net/http"
	"net/url"
	"os"
	"time"

	"portfolio-backend/models"
)

var (
	telegramAPI    = "https://api.telegram.org"
	telegramClient = &http.Client{Timeout: 10 * time.Second}

	// Waits before each new attempt, long enough to outlast a short outage.
	telegramRetryDelays = []time.Duration{5 * time.Second, 30 * time.Second, 2 * time.Minute}
)

// errTelegramRejected marks an answer that a new attempt would not change,
// such as a wrong token.
var errTelegramRejected = errors.New("telegram rejected the request")

// notifyNewMessage tells the site owner on Telegram that a visitor wrote. It
// does nothing unless TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID are both set.
// The message is already saved, so a failure is only logged.
func notifyNewMessage(msg models.Message) {
	token, chatID := os.Getenv("TELEGRAM_BOT_TOKEN"), os.Getenv("TELEGRAM_CHAT_ID")
	if token == "" || chatID == "" {
		return
	}
	text := notificationText(msg)
	err := sendTelegram(token, chatID, text)
	for _, delay := range telegramRetryDelays {
		if err == nil || errors.Is(err, errTelegramRejected) {
			break
		}
		time.Sleep(delay)
		err = sendTelegram(token, chatID, text)
	}
	if err != nil {
		log.Printf("Failed to notify about message %d: %v", msg.ID, err)
	}
}

func notificationText(msg models.Message) string {
	// Telegram rejects texts over 4096 characters.
	body := []rune(msg.Message)
	if len(body) > 3000 {
		body = append(body[:3000], '…')
	}
	return fmt.Sprintf("📩 New portfolio message\n\nName: %s\nEmail: %s\n\n%s", msg.Name, msg.Email, string(body))
}

func sendTelegram(token, chatID, text string) error {
	resp, err := telegramClient.PostForm(telegramAPI+"/bot"+token+"/sendMessage",
		url.Values{"chat_id": {chatID}, "text": {text}})
	if err != nil {
		// url.Error prints the URL, which contains the bot token.
		var urlErr *url.Error
		if errors.As(err, &urlErr) {
			err = urlErr.Err
		}
		return err
	}
	defer resp.Body.Close()
	if resp.StatusCode >= 400 && resp.StatusCode < 500 && resp.StatusCode != http.StatusTooManyRequests {
		return fmt.Errorf("%w: %s", errTelegramRejected, resp.Status)
	}
	if resp.StatusCode != http.StatusOK {
		return fmt.Errorf("telegram answered %s", resp.Status)
	}
	return nil
}
