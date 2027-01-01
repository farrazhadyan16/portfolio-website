package middleware

import (
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/gin-gonic/gin"
)

func TestRateLimitPerClient(t *testing.T) {
	gin.SetMode(gin.TestMode)
	r := gin.New()
	r.TrustedPlatform = gin.PlatformCloudflare
	r.POST("/x", RateLimit(3, time.Minute, "slow down"), func(c *gin.Context) {
		c.Status(http.StatusOK)
	})

	send := func(ip string) int {
		req := httptest.NewRequest(http.MethodPost, "/x", nil)
		req.Header.Set("CF-Connecting-IP", ip)
		w := httptest.NewRecorder()
		r.ServeHTTP(w, req)
		return w.Code
	}

	for i := 1; i <= 3; i++ {
		if got := send("203.0.113.1"); got != http.StatusOK {
			t.Fatalf("request %d from first client: got %d, want 200", i, got)
		}
	}
	if got := send("203.0.113.1"); got != http.StatusTooManyRequests {
		t.Fatalf("4th request from first client: got %d, want 429", got)
	}
	if got := send("203.0.113.2"); got != http.StatusOK {
		t.Fatalf("first request from second client: got %d, want 200", got)
	}
}
