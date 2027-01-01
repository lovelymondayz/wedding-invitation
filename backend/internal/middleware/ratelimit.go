package middleware

import (
	"sync"
	"time"

	"github.com/gin-gonic/gin"
)

type rateLimiter struct {
	attempts map[string][]time.Time
	mu       sync.Mutex
	max      int
	window   time.Duration
}

func newRateLimiter(max int, window time.Duration) *rateLimiter {
	return &rateLimiter{
		attempts: make(map[string][]time.Time),
		max:      max,
		window:   window,
	}
}

func (rl *rateLimiter) isAllowed(key string) bool {
	rl.mu.Lock()
	defer rl.mu.Unlock()

	now := time.Now()
	cutoff := now.Add(-rl.window)
	if len(rl.attempts) > 10000 {
		rl.drop(cutoff)
	}

	valid := rl.attempts[key][:0]
	for _, t := range rl.attempts[key] {
		if t.After(cutoff) {
			valid = append(valid, t)
		}
	}
	rl.attempts[key] = valid

	if len(valid) >= rl.max {
		return false
	}

	rl.attempts[key] = append(valid, now)
	return true
}

// drop forgets keys without recent attempts, so the map does not grow with every visitor. Needs the lock.
func (rl *rateLimiter) drop(cutoff time.Time) {
	for key, attempts := range rl.attempts {
		if len(attempts) == 0 || !attempts[len(attempts)-1].After(cutoff) {
			delete(rl.attempts, key)
		}
	}
}

func RateLimitLogin() gin.HandlerFunc {
	return rateLimit(5, 5*time.Minute, "Too many login attempts. Please try again later.")
}

// RateLimitCreateCouple leaves room for a few corrections, such as a taken username.
func RateLimitCreateCouple() gin.HandlerFunc {
	return rateLimit(10, time.Hour, "Too many invitations from this connection. Please try again in an hour.")
}

func rateLimit(max int, window time.Duration, message string) gin.HandlerFunc {
	limiter := newRateLimiter(max, window)
	return func(c *gin.Context) {
		if !limiter.isAllowed(c.ClientIP()) {
			c.JSON(429, gin.H{"error": gin.H{"code": "RATE_LIMITED", "message": message}})
			c.Abort()
			return
		}
		c.Next()
	}
}
