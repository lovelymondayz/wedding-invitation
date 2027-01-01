package main

import (
	"bytes"
	"context"
	"encoding/json"
	"net/http/httptest"
	"strconv"
	"testing"

	"wedding-api/internal/database"
)

const mapEmbed = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3"

func TestCoupleLinksAreChecked(t *testing.T) {
	r := testRouter(t)
	couple := createCouple(t, r, "links-couple", "2030-01-01")
	token := couple["access_token"].(string)
	path := "/api/v1/admin/couples/" + couple["slug"].(string)

	tests := []struct {
		field, value string
		want         int
	}{
		{"maps_embed_url", mapEmbed, 200},
		{"maps_embed_url", "https://maps.google.com/maps?q=Jakarta&output=embed", 200},
		{"maps_embed_url", "", 200},
		{"maps_embed_url", "javascript:alert(1)//www.google.com/maps/embed", 400},
		{"maps_embed_url", "data:text/html,<script>alert(1)</script>/embed", 400},
		{"maps_embed_url", "https://evil.example/www.google.com/maps/embed", 400},
		{"maps_embed_url", "https://www.google.com@evil.example/maps/embed", 400},
		{"maps_embed_url", "https://www.google.com/maps/../url?q=https://evil.example", 400},
		{"maps_embed_url", "http://www.google.com/maps/embed", 400},
		{"maps_url", "https://maps.app.goo.gl/abc", 200},
		{"maps_url", "https://maps.google.com/?q=Grand+Ballroom+Hotel", 200},
		{"maps_url", " JavaScript:alert(1)", 400},
		{"maps_url", "java\nscript:alert(1)", 400},
		{"maps_url", "//evil.example", 400},
		{"video_url", "https://youtu.be/dQw4w9WgXcQ", 200},
		{"video_url", "vbscript:x", 400},
		{"music_url", "/music/song.mp3", 200},
		{"music_url", "javascript:alert(1)", 400},
	}
	for _, tt := range tests {
		// With the other fields, as the settings page sends them.
		code, out := call(t, r, "PUT", path, token, map[string]any{"quote": "Hi", tt.field: tt.value})
		if code != tt.want {
			t.Errorf("%s = %q: got %d %v, want %d", tt.field, tt.value, code, out, tt.want)
		}
		if code == 200 && out[tt.field] != tt.value {
			t.Errorf("%s was stored as %v, want %q", tt.field, out[tt.field], tt.value)
		}
	}

	music := []struct {
		url, source string
		want        int
		stored      string
	}{
		{"/music/song.mp3", "", 201, "direct"},
		{"https://cdn.example/song.mp3", "direct", 201, "direct"},
		{"https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC", "", 201, "spotify"},
		{"https://music.youtube.com/watch?v=dQw4w9WgXcQ", "youtube", 201, "youtube"},
		{"https://soundcloud.com/a/b", "", 201, "soundcloud"},
		{"https://cdn.example/youtube.com/song.mp3", "", 201, "direct"},
		{"javascript:alert(1)//spotify.com", "spotify", 400, ""},
		{"https://evil.example/embed/spotify.com", "spotify", 400, ""},
		{"/\\evil.example", "", 400, ""},
		{"//evil.example/a.mp3", "", 400, ""},
		{"https://cdn.example/song.mp3", "other", 400, ""},
	}
	for _, tt := range music {
		code, out := call(t, r, "POST", path+"/music", token, map[string]any{"url": tt.url, "source": tt.source})
		if code != tt.want || (code == 201 && out["source"] != tt.stored) {
			t.Errorf("song %q as %q: got %d %v, want %d %s", tt.url, tt.source, code, out, tt.want, tt.stored)
		}
	}
}

func TestCoupleAndLoginAreCreatedTogether(t *testing.T) {
	r := testRouter(t)
	createCouple(t, r, "taken-name", "2030-01-01")
	count := func() (n int) {
		if err := database.GetDB().QueryRow(context.Background(), "SELECT COUNT(*) FROM couples").Scan(&n); err != nil {
			t.Fatal(err)
		}
		return n
	}
	t.Cleanup(func() {
		_, _ = database.GetDB().Exec(context.Background(), "DELETE FROM admins WHERE username = 'free-name'")
		_, _ = database.GetDB().Exec(context.Background(), "DELETE FROM couples WHERE groom_name = 'Half'")
	})
	before := count()

	body := map[string]any{"groom_name": "Half", "bride_name": "Done", "wedding_date": "2030-01-01", "username": "taken-name", "password": "x-password", "template_id": 1}
	code, out := call(t, r, "POST", "/api/v1/couples", "", body)
	if code != 409 {
		t.Errorf("taken username: got %d %v, want 409", code, out)
	}
	if n := count(); n != before {
		t.Errorf("a failed creation left %d couple(s) without a login", n-before)
	}

	// The couple corrects the username and sends the same form again.
	body["username"] = "free-name"
	code, out = call(t, r, "POST", "/api/v1/couples", "", body)
	if code != 201 {
		t.Fatalf("second try: got %d %v, want 201", code, out)
	}
}

// nginx and the tunnel append the real address; whatever the client sent comes before it.
func TestRateLimitsIgnoreForgedAddresses(t *testing.T) {
	r := testRouter(t)
	for path, max := range map[string]int{"/api/v1/couples": 10, "/api/v1/auth/login": 5} {
		attempt := func(realAddress string, i int) int {
			req := httptest.NewRequest("POST", path, bytes.NewReader([]byte("{}")))
			req.RemoteAddr = "172.18.0.5:1234"
			req.Header.Set("X-Forwarded-For", "9.9.9."+strconv.Itoa(i)+", "+realAddress+", 172.18.0.1")
			w := httptest.NewRecorder()
			r.ServeHTTP(w, req)
			return w.Code
		}
		for i := 1; i <= max; i++ {
			if code := attempt("203.0.113.7", i); code != 400 {
				t.Errorf("%s attempt %d: got %d, want 400", path, i, code)
			}
		}
		if code := attempt("203.0.113.7", 99); code != 429 {
			t.Errorf("%s attempt %d: got %d, want 429", path, max+1, code)
		}
		if code := attempt("203.0.113.8", 99); code != 400 {
			t.Errorf("%s from another address: got %d, want 400", path, code)
		}
	}
}

func TestPublicGuestHasNoContactDetails(t *testing.T) {
	r := testRouter(t)
	couple := createCouple(t, r, "guest-couple", "2030-01-01")
	slug := couple["slug"].(string)
	guest := map[string]any{"full_name": "Guest One", "phone": "000-test-phone", "notes": "private note"}
	code, created := call(t, r, "POST", "/api/v1/admin/couples/"+slug+"/guests", couple["access_token"].(string), guest)
	if code != 201 {
		t.Fatalf("create guest: %d %v", code, created)
	}

	code, out := call(t, r, "GET", "/api/v1/couples/"+slug+"/guest/"+created["slug"].(string), "", nil)
	if code != 200 || out["full_name"] != "Guest One" || out["id"] == nil {
		t.Errorf("public guest: %d %v", code, out)
	}
	raw, _ := json.Marshal(out)
	if bytes.Contains(raw, []byte("000-test-phone")) || bytes.Contains(raw, []byte("private note")) {
		t.Errorf("the public response contains contact details: %s", raw)
	}
}
