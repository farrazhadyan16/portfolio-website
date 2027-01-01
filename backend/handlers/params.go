package handlers

import (
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
)

// paramID reads the numeric :id URL parameter and answers 400 when it is not
// one. GORM runs a non-numeric string given as a primary key as raw SQL, so
// every id taken from the URL must pass through here before it reaches the
// database.
func paramID(c *gin.Context) (uint, bool) {
	n, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil || n == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID"})
		return 0, false
	}
	return uint(n), true
}
