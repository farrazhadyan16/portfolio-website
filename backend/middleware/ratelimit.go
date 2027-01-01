package middleware

import (
	"net/http"
	"strconv"
	"sync"
	"time"

	"github.com/gin-gonic/gin"
)

type rateWindow struct {
	start time.Time
	count int
}

// RateLimit lets each client IP make at most limit requests per window and
// answers 429 after that. The client IP comes from gin's ClientIP, which main
// sets to Cloudflare's CF-Connecting-IP header.
func RateLimit(limit int, window time.Duration, message string) gin.HandlerFunc {
	var mu sync.Mutex
	clients := make(map[string]*rateWindow)

	// Drop finished windows so the map does not grow without bound.
	go func() {
		for range time.Tick(window) {
			now := time.Now()
			mu.Lock()
			for ip, w := range clients {
				if now.Sub(w.start) >= window {
					delete(clients, ip)
				}
			}
			mu.Unlock()
		}
	}()

	retryAfter := strconv.Itoa(int(window.Seconds()))

	return func(c *gin.Context) {
		ip := c.ClientIP()
		now := time.Now()

		mu.Lock()
		w, ok := clients[ip]
		if !ok || now.Sub(w.start) >= window {
			w = &rateWindow{start: now}
			clients[ip] = w
		}
		w.count++
		over := w.count > limit
		mu.Unlock()

		if over {
			c.Header("Retry-After", retryAfter)
			c.AbortWithStatusJSON(http.StatusTooManyRequests, gin.H{"error": message})
			return
		}
		c.Next()
	}
}
