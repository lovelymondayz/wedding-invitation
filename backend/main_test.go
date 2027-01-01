package main

import (
	"bytes"
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"testing"

	"wedding-api/internal/config"
	"wedding-api/internal/database"
	"wedding-api/internal/utils"

	"github.com/gin-gonic/gin"
)

// These tests need a throwaway PostgreSQL with the migrations applied.
func testRouter(t *testing.T) *gin.Engine {
	t.Helper()
	url := os.Getenv("TEST_DATABASE_URL")
	if url == "" {
		t.Skip("TEST_DATABASE_URL not set")
	}
	if err := database.InitDB(url); err != nil {
		t.Fatal(err)
	}
	t.Cleanup(database.Close)
	gin.SetMode(gin.TestMode)
	return newRouter(&config.Config{JWTSecret: "test-secret"})
}

func call(t *testing.T, r http.Handler, method, path, token string, body any) (int, map[string]any) {
	t.Helper()
	raw, err := json.Marshal(body)
	if err != nil {
		t.Fatal(err)
	}
	req := httptest.NewRequest(method, path, bytes.NewReader(raw))
	req.Header.Set("Content-Type", "application/json")
	if token != "" {
		req.Header.Set("Authorization", "Bearer "+token)
	}
	w := httptest.NewRecorder()
	r.ServeHTTP(w, req)
	var out map[string]any
	_ = json.Unmarshal(w.Body.Bytes(), &out)
	if data, ok := out["data"].(map[string]any); ok {
		out = data
	}
	return w.Code, out
}

func createCouple(t *testing.T, r http.Handler, username, weddingDate string) map[string]any {
	t.Helper()
	code, out := call(t, r, "POST", "/api/v1/couples", "", map[string]any{
		"groom_name": "Test", "bride_name": "Couple", "wedding_date": weddingDate,
		"username": username, "password": "couple-pass", "template_id": 1,
	})
	if code != 201 {
		t.Fatalf("create couple: %d %v", code, out)
	}
	t.Cleanup(func() {
		_, _ = database.GetDB().Exec(context.Background(), "DELETE FROM admins WHERE username = $1", username)
		_, _ = database.GetDB().Exec(context.Background(), "DELETE FROM couples WHERE slug = $1", out["slug"])
	})
	return out
}

func superToken(t *testing.T) string {
	t.Helper()
	token, err := utils.GenerateToken(1, "", "super", "test-secret")
	if err != nil {
		t.Fatal(err)
	}
	return token
}

func TestResetPasswordIsSuperAdminOnly(t *testing.T) {
	r := testRouter(t)
	couple := createCouple(t, r, "reset-couple", "2030-01-01")
	const path = "/api/v1/admin/auth/reset-password"

	for _, target := range []string{"admin", "reset-couple"} {
		body := map[string]any{"username": target, "new_password": "changed-by-couple"}
		if code, _ := call(t, r, "POST", path, couple["access_token"].(string), body); code != 403 {
			t.Errorf("couple resetting %q: got %d, want 403", target, code)
		}
		login := map[string]any{"username": target, "password": "changed-by-couple"}
		if code, _ := call(t, r, "POST", "/api/v1/auth/login", "", login); code != 401 {
			t.Errorf("login to %q with the rejected password: got %d, want 401", target, code)
		}
	}

	body := map[string]any{"username": "reset-couple", "new_password": "set-by-super"}
	if code, _ := call(t, r, "POST", path, superToken(t), body); code != 200 {
		t.Errorf("super admin reset: got %d, want 200", code)
	}
	login := map[string]any{"username": "reset-couple", "password": "set-by-super"}
	if code, _ := call(t, r, "POST", "/api/v1/auth/login", "", login); code != 200 {
		t.Errorf("login with the new password: got %d, want 200", code)
	}
}
