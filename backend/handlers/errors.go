package handlers

import (
	"log"
	"net/http"

	"github.com/gin-gonic/gin"
)

// dbFailed answers 500 with message when err is set, and logs the cause. It
// reports whether the handler must stop.
func dbFailed(c *gin.Context, err error, message string) bool {
	if err == nil {
		return false
	}
	log.Printf("%s: %v", message, err)
	c.JSON(http.StatusInternalServerError, gin.H{"error": message})
	return true
}
