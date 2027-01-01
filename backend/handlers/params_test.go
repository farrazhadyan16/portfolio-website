package handlers

import (
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/gin-gonic/gin"
)

func TestParamID(t *testing.T) {
	gin.SetMode(gin.TestMode)

	cases := []struct {
		raw    string
		want   uint
		wantOK bool
	}{
		{"12", 12, true},
		{"0", 0, false},
		{"-3", 0, false},
		{"", 0, false},
		{"abc", 0, false},
		{"1 OR 1=1", 0, false},
		{"1) UNION SELECT password_hash FROM users --", 0, false},
	}

	for _, tc := range cases {
		w := httptest.NewRecorder()
		c, _ := gin.CreateTestContext(w)
		c.Params = gin.Params{{Key: "id", Value: tc.raw}}

		got, ok := paramID(c)
		if got != tc.want || ok != tc.wantOK {
			t.Errorf("paramID(%q) = %d, %v; want %d, %v", tc.raw, got, ok, tc.want, tc.wantOK)
		}
		if !tc.wantOK && w.Code != http.StatusBadRequest {
			t.Errorf("paramID(%q) answered %d; want 400", tc.raw, w.Code)
		}
	}
}
