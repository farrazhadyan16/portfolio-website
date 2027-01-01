package handlers

import (
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"testing"

	"portfolio-backend/database"
	"portfolio-backend/models"

	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

// setupDB points the handlers at the PostgreSQL in TEST_DATABASE_URL, inside a
// transaction that is always rolled back, so no data is left behind.
func setupDB(t *testing.T) {
	t.Helper()
	dsn := os.Getenv("TEST_DATABASE_URL")
	if dsn == "" {
		t.Skip("TEST_DATABASE_URL is not set")
	}
	db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{})
	if err != nil {
		t.Fatal(err)
	}
	tx := db.Begin()
	previous := database.DB
	database.DB = tx
	t.Cleanup(func() {
		database.DB = previous
		tx.Rollback()
		if sqlDB, err := db.DB(); err == nil {
			sqlDB.Close()
		}
	})
	if err := tx.AutoMigrate(&models.User{}, &models.Bio{}, &models.Project{}, &models.Experience{},
		&models.Skill{}, &models.Contact{}, &models.Message{}); err != nil {
		t.Fatal(err)
	}
}

func testRouter() *gin.Engine {
	gin.SetMode(gin.TestMode)
	r := gin.New()
	r.POST("/login", Login)
	r.GET("/bio", GetBio)
	r.PUT("/bio", UpdateBio)
	r.GET("/contact", GetContact)
	r.PUT("/contact", UpdateContact)
	r.GET("/projects", GetProjects)
	r.GET("/projects/:id", GetProject)
	r.POST("/projects", CreateProject)
	r.PUT("/projects/:id", UpdateProject)
	r.DELETE("/projects/:id", DeleteProject)
	r.GET("/experiences", GetExperiences)
	r.POST("/experiences", CreateExperience)
	r.PUT("/experiences/:id", UpdateExperience)
	r.DELETE("/experiences/:id", DeleteExperience)
	r.GET("/skills", GetSkills)
	r.POST("/skills", CreateSkill)
	r.PUT("/skills/:id", UpdateSkill)
	r.DELETE("/skills/:id", DeleteSkill)
	r.GET("/messages", GetMessages)
	r.POST("/messages", CreateMessage)
	r.GET("/messages/:id", GetMessage)
	r.PUT("/messages/:id/toggle-read", ToggleMessageRead)
	r.DELETE("/messages/:id", DeleteMessage)
	r.POST("/messages/batch-delete", BatchDeleteMessages)
	return r
}

// call sends a request, checks the status and returns the decoded JSON object
// (nil when the answer is a list).
func call(t *testing.T, method, path, body string, want int) map[string]any {
	t.Helper()
	req := httptest.NewRequest(method, path, strings.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	testRouter().ServeHTTP(w, req)
	if w.Code != want {
		t.Fatalf("%s %s: got %d, want %d: %s", method, path, w.Code, want, w.Body)
	}
	var out map[string]any
	_ = json.Unmarshal(w.Body.Bytes(), &out)
	return out
}

func TestCollections(t *testing.T) {
	cases := []struct{ path, create, update, field, want string }{
		{"/projects", `{"title":"A","featured":true}`, `{"title":"B","featured":false}`, "title", "B"},
		{"/experiences", `{"company":"A","role":"Dev","start_period":"2025"}`, `{"company":"B","role":"Dev","start_period":"2025"}`, "company", "B"},
		{"/skills", `{"name":"Go","category":"Lang"}`, `{"name":"Rust","category":"Lang"}`, "name", "Rust"},
	}
	for _, tc := range cases {
		t.Run(tc.path, func(t *testing.T) {
			setupDB(t)
			created := call(t, "POST", tc.path, tc.create, http.StatusCreated)
			item := fmt.Sprintf("%s/%v", tc.path, created["ID"])

			updated := call(t, "PUT", item, tc.update, http.StatusOK)
			if updated[tc.field] != tc.want {
				t.Errorf("%s = %v, want %s", tc.field, updated[tc.field], tc.want)
			}
			call(t, "GET", tc.path, "", http.StatusOK)
			call(t, "POST", tc.path, `{}`, http.StatusBadRequest)
			call(t, "DELETE", item, "", http.StatusOK)
			call(t, "DELETE", item, "", http.StatusNotFound)
			call(t, "PUT", item, tc.update, http.StatusNotFound)
		})
	}
}

func TestBioAndContact(t *testing.T) {
	setupDB(t)
	database.DB.Create(&models.Bio{FullName: "Old"})
	database.DB.Create(&models.Contact{Email: "old@example.com"})

	call(t, "PUT", "/bio", `{"full_name":"New","open_to_opportunities":false}`, http.StatusOK)
	bio := call(t, "GET", "/bio", "", http.StatusOK)
	if bio["full_name"] != "New" || bio["open_to_opportunities"] != false {
		t.Errorf("bio was not saved: %v", bio)
	}
	call(t, "PUT", "/contact", `{"email":"new@example.com"}`, http.StatusOK)
	if got := call(t, "GET", "/contact", "", http.StatusOK)["email"]; got != "new@example.com" {
		t.Errorf("contact email = %v", got)
	}
}

func TestMessages(t *testing.T) {
	setupDB(t)
	call(t, "POST", "/messages", `{"name":"A","email":"not-an-email","message":"hi"}`, http.StatusBadRequest)
	call(t, "POST", "/messages", `{"name":"A","email":"a@example.com","message":"hi"}`, http.StatusCreated)

	var msg models.Message
	if err := database.DB.Last(&msg).Error; err != nil {
		t.Fatal(err)
	}
	item := fmt.Sprintf("/messages/%d", msg.ID)

	// The answer must be the new state, since the admin panel displays it.
	if got := call(t, "PUT", item+"/toggle-read", "", http.StatusOK)["read"]; got != true {
		t.Errorf("first toggle answered read=%v, want true", got)
	}
	if got := call(t, "PUT", item+"/toggle-read", "", http.StatusOK)["read"]; got != false {
		t.Errorf("second toggle answered read=%v, want false", got)
	}
	if got := call(t, "GET", item, "", http.StatusOK)["read"]; got != true {
		t.Errorf("opened message has read=%v, want true", got)
	}
	call(t, "POST", "/messages/batch-delete", fmt.Sprintf(`{"ids":[%d]}`, msg.ID), http.StatusOK)
	call(t, "DELETE", item, "", http.StatusNotFound)
}

func TestLogin(t *testing.T) {
	setupDB(t)
	hash, err := bcrypt.GenerateFromPassword([]byte("right-password"), bcrypt.MinCost)
	if err != nil {
		t.Fatal(err)
	}
	database.DB.Create(&models.User{Username: "login-test", PasswordHash: string(hash)})

	call(t, "POST", "/login", `{"username":"login-test","password":"wrong"}`, http.StatusUnauthorized)
	call(t, "POST", "/login", `{"username":"nobody","password":"wrong"}`, http.StatusUnauthorized)
	if out := call(t, "POST", "/login", `{"username":"login-test","password":"right-password"}`, http.StatusOK); out["token"] == "" {
		t.Error("login answered without a token")
	}
}

// A failed write must not be answered as a success.
func TestFailedUpdateIsReported(t *testing.T) {
	setupDB(t)
	created := call(t, "POST", "/projects", `{"title":"A"}`, http.StatusCreated)
	if err := database.DB.Exec(`ALTER TABLE projects ADD CONSTRAINT no_b CHECK (title <> 'B')`).Error; err != nil {
		t.Fatal(err)
	}
	call(t, "PUT", fmt.Sprintf("/projects/%v", created["ID"]), `{"title":"B"}`, http.StatusInternalServerError)
}
