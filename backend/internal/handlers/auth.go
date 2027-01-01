package handlers

import (
	"context"
	"errors"
	"log"
	"time"

	"wedding-api/internal/database"
	"wedding-api/internal/middleware"
	"wedding-api/internal/models"
	"wedding-api/internal/utils"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5/pgconn"
	"golang.org/x/crypto/bcrypt"
)

type LoginRequest struct {
	Username string `json:"username" binding:"required"`
	Password string `json:"password" binding:"required"`
}

type LoginResponse struct {
	AccessToken  string `json:"access_token"`
	RefreshToken string `json:"refresh_token"`
	Role         string `json:"role"`
	CoupleID     string `json:"couple_id"`
	CoupleSlug   string `json:"couple_slug"`
}

func LoginHandler(c *gin.Context) {
	var req LoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		utils.Error(c, 400, "Invalid request body")
		return
	}

	ctx := context.Background()
	db := database.GetDB()

	var admin models.Admin
	var coupleID *string
	err := db.QueryRow(ctx, "SELECT id, username, password_hash, couple_id FROM admins WHERE username = $1", req.Username).Scan(
		&admin.ID, &admin.Username, &admin.PasswordHash, &coupleID,
	)
	if err != nil {
		utils.ErrorWithCode(c, 401, "INVALID_CREDENTIALS", "Invalid username or password")
		return
	}

	if err := bcrypt.CompareHashAndPassword([]byte(admin.PasswordHash), []byte(req.Password)); err != nil {
		utils.ErrorWithCode(c, 401, "WRONG_PASSWORD", "Incorrect password. Please try again.")
		return
	}

	role := "couple"
	coupleIDStr := ""
	if coupleID == nil {
		role = "super"
	} else {
		coupleIDStr = *coupleID
	}

	jwtSecret := c.GetString("jwtSecret")
	token, err := utils.GenerateToken(admin.ID, coupleIDStr, role, jwtSecret)
	if err != nil {
		utils.Error(c, 500, "Failed to generate token")
		return
	}

	refreshToken, err := utils.GenerateRefreshToken(admin.ID, jwtSecret)
	if err != nil {
		utils.Error(c, 500, "Failed to generate refresh token")
		return
	}

	// Get couple slug if couple ID exists
	var coupleSlug string
	if coupleIDStr != "" {
		_ = db.QueryRow(ctx, "SELECT slug FROM couples WHERE id = $1", coupleIDStr).Scan(&coupleSlug)
	}

	utils.JSON(c, 200, LoginResponse{
		AccessToken:  token,
		RefreshToken: refreshToken,
		Role:         role,
		CoupleID:     coupleIDStr,
		CoupleSlug:   coupleSlug,
	})
}

func MeHandler(c *gin.Context) {
	adminID, _ := c.Get("adminID")
	coupleID, _ := c.Get("coupleID")
	role, _ := c.Get("role")

	ctx := context.Background()
	db := database.GetDB()

	var admin models.Admin
	err := db.QueryRow(ctx, "SELECT id, username, couple_id, created_at FROM admins WHERE id = $1", adminID).Scan(
		&admin.ID, &admin.Username, &admin.CoupleID, &admin.CreatedAt,
	)
	if err != nil {
		utils.Error(c, 404, "Admin not found")
		return
	}

	// Get couple slug if couple admin
	var coupleSlug string
	if coupleID != "" {
		_ = db.QueryRow(ctx, "SELECT slug FROM couples WHERE id = $1", coupleID).Scan(&coupleSlug)
	}

	utils.JSON(c, 200, gin.H{
		"id":          admin.ID,
		"username":    admin.Username,
		"role":        role,
		"couple_id":   coupleID,
		"couple_slug": coupleSlug,
		"created_at":  admin.CreatedAt,
	})
}

// CreateCoupleHandler — POST /api/couples (public, from homepage form)
func CreateCoupleHandler(c *gin.Context) {
	var req struct {
		GroomName    string `json:"groom_name" binding:"required"`
		BrideName    string `json:"bride_name" binding:"required"`
		WeddingDate  string `json:"wedding_date" binding:"required"`
		WeddingTime  string `json:"wedding_time"`
		VenueName    string `json:"venue_name"`
		VenueAddress string `json:"venue_address"`
		Username     string `json:"username" binding:"required"`
		Password     string `json:"password" binding:"required"`
		TemplateID   int    `json:"template_id"` // optional, defaults to 1
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		utils.Error(c, 400, "Invalid request body")
		return
	}

	ctx := context.Background()

	slug := utils.Slugify(req.GroomName) + "-" + utils.Slugify(req.BrideName) + "-" + uuidShort()

	hash, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	if err != nil {
		utils.Error(c, 500, "Failed to hash password")
		return
	}

	// Both or neither: a couple without a login could never be edited.
	tx, err := database.GetDB().Begin(ctx)
	if err != nil {
		utils.Error(c, 500, "Failed to create couple")
		return
	}
	defer func() { _ = tx.Rollback(ctx) }()

	var coupleID string
	err = tx.QueryRow(ctx, `INSERT INTO couples (slug, groom_name, bride_name, wedding_date, wedding_time, venue_name, venue_address, template_id, is_published) VALUES ($1, $2, $3, $4, NULLIF($5, '')::time, $6, $7, $8, true) RETURNING id`,
		slug, req.GroomName, req.BrideName, req.WeddingDate, req.WeddingTime, req.VenueName, req.VenueAddress, req.TemplateID,
	).Scan(&coupleID)
	if isDuplicate(err) {
		utils.ErrorWithCode(c, 409, "COUPLE_EXISTS", "An invitation with these two names was already created today. Add a last name and try again.")
		return
	}
	if err != nil {
		log.Printf("Create couple: %v", err)
		utils.Error(c, 500, "Failed to create couple")
		return
	}

	var adminID int
	err = tx.QueryRow(ctx, `INSERT INTO admins (username, password_hash, couple_id) VALUES ($1, $2, $3) RETURNING id`,
		req.Username, string(hash), coupleID,
	).Scan(&adminID)
	if isDuplicate(err) {
		utils.ErrorWithCode(c, 409, "USERNAME_TAKEN", "That username is taken. Choose another one.")
		return
	}
	if err != nil {
		log.Printf("Create couple login: %v", err)
		utils.Error(c, 500, "Failed to create couple")
		return
	}
	if err := tx.Commit(ctx); err != nil {
		log.Printf("Create couple: %v", err)
		utils.Error(c, 500, "Failed to create couple")
		return
	}

	jwtSecret := c.GetString("jwtSecret")
	token, err := utils.GenerateToken(adminID, coupleID, "couple", jwtSecret)
	if err != nil {
		utils.Error(c, 500, "Failed to generate token")
		return
	}

	refreshToken, err := utils.GenerateRefreshToken(adminID, jwtSecret)
	if err != nil {
		utils.Error(c, 500, "Failed to generate refresh token")
		return
	}

	utils.JSON(c, 201, gin.H{
		"couple_id":     coupleID,
		"slug":          slug,
		"access_token":  token,
		"refresh_token": refreshToken,
		"role":          "couple",
		"created_at":    time.Now().UTC(),
	})
}

// ResetPasswordHandler — POST /api/admin/auth/reset-password (super admin only)
func ResetPasswordHandler(c *gin.Context) {
	var req struct {
		Username    string `json:"username" binding:"required"`
		NewPassword string `json:"new_password" binding:"required,min=6"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		utils.Error(c, 400, "Invalid request body")
		return
	}

	ctx := context.Background()
	db := database.GetDB()

	hash, err := bcrypt.GenerateFromPassword([]byte(req.NewPassword), bcrypt.DefaultCost)
	if err != nil {
		utils.Error(c, 500, "Failed to hash password")
		return
	}

	result, err := db.Exec(ctx, "UPDATE admins SET password_hash = $1 WHERE username = $2", string(hash), req.Username)
	if err != nil {
		utils.Error(c, 500, "Failed to reset password")
		return
	}

	if result.RowsAffected() == 0 {
		utils.Error(c, 404, "Admin not found")
		return
	}

	utils.JSON(c, 200, gin.H{"message": "Password reset successfully"})
}

// RefreshHandler — POST /api/auth/refresh (rotate refresh token)
func RefreshHandler(c *gin.Context) {
	var req struct {
		RefreshToken string `json:"refresh_token" binding:"required"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		utils.Error(c, 400, "Invalid request body")
		return
	}

	jwtSecret := c.GetString("jwtSecret")
	adminID, err := utils.ValidateRefreshToken(req.RefreshToken, jwtSecret)
	if err != nil {
		utils.ErrorWithCode(c, 401, "INVALID_REFRESH_TOKEN", "Invalid or expired refresh token")
		return
	}

	ctx := context.Background()
	db := database.GetDB()

	var admin models.Admin
	var coupleID *string
	err = db.QueryRow(ctx, "SELECT id, username, couple_id FROM admins WHERE id = $1", adminID).Scan(
		&admin.ID, &admin.Username, &coupleID,
	)
	if err != nil {
		utils.ErrorWithCode(c, 401, "INVALID_REFRESH_TOKEN", "Admin not found")
		return
	}

	role := "couple"
	coupleIDStr := ""
	if coupleID == nil {
		role = "super"
	} else {
		coupleIDStr = *coupleID
	}

	// Generate new access token
	accessToken, err := utils.GenerateToken(admin.ID, coupleIDStr, role, jwtSecret)
	if err != nil {
		utils.Error(c, 500, "Failed to generate access token")
		return
	}

	// Generate new refresh token (rotation)
	newRefreshToken, err := utils.GenerateRefreshToken(admin.ID, jwtSecret)
	if err != nil {
		utils.Error(c, 500, "Failed to generate refresh token")
		return
	}

	utils.JSON(c, 200, gin.H{
		"access_token":  accessToken,
		"refresh_token": newRefreshToken,
	})
}

// LogoutHandler — POST /api/auth/logout (client discards tokens)
func LogoutHandler(c *gin.Context) {
	utils.JSON(c, 200, gin.H{"message": "Logged out successfully"})
}

// CSRFTokenHandler — GET /api/auth/csrf-token (returns CSRF token for frontend)
func CSRFTokenHandler(c *gin.Context) {
	utils.JSON(c, 200, gin.H{"csrf_token": middleware.GenerateCSRFToken()})
}

func uuidShort() string {
	return utils.Slugify(time.Now().Format("20060102150405"))[:8]
}

func isDuplicate(err error) bool {
	var pgErr *pgconn.PgError
	return errors.As(err, &pgErr) && pgErr.Code == "23505"
}
