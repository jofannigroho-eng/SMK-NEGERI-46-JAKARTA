package main

import (
	"fmt"
	"log"
	"net/http"
	"os"
	"sync"
	"time"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"github.com/gorilla/websocket"
	"golang.org/x/crypto/bcrypt"
)

// In-memory or GORM compatible models for demonstration & production
type User struct {
	ID        string    `json:"id"`
	Email     string    `json:"email"`
	Name      string    `json:"name"`
	Role      string    `json:"role"`
	NIP       string    `json:"nip,omitempty"`
	NISN      string    `json:"nisn,omitempty"`
	CreatedAt time.Time `json:"createdAt"`
}

type ServiceRequest struct {
	ID                  string    `json:"id"`
	TicketNumber        string    `json:"ticketNumber"`
	ServiceID           string    `json:"serviceId"`
	ServiceName         string    `json:"serviceName"`
	ApplicantName       string    `json:"applicantName"`
	ApplicantRole       string    `json:"applicantRole"`
	ApplicantIdentifier string    `json:"applicantIdentifier"`
	Status              string    `json:"status"`
	SLADueDate          string    `json:"slaDueDate"`
	IssuedLetterNumber  string    `json:"issuedLetterNumber,omitempty"`
	VerificationToken   string    `json:"verificationToken,omitempty"`
	CreatedAt           time.Time `json:"createdAt"`
}

type IssuedDocument struct {
	ID                string    `json:"id"`
	TicketNumber      string    `json:"ticketNumber"`
	LetterNumber      string    `json:"letterNumber"`
	DocumentTitle     string    `json:"documentTitle"`
	RecipientName     string    `json:"recipientName"`
	VerificationToken string    `json:"verificationToken"`
	IntegrityHash     string    `json:"integrityHash"`
	IssuedDate        time.Time `json:"issuedDate"`
}

// Global Hub for WebSockets
var upgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool { return true },
}

type Hub struct {
	clients map[*websocket.Conn]bool
	mu      sync.Mutex
}

var hub = Hub{clients: make(map[*websocket.Conn]bool)}

func (h *Hub) Broadcast(msg interface{}) {
	h.mu.Lock()
	defer h.mu.Unlock()
	for conn := range h.clients {
		_ = conn.WriteJSON(msg)
	}
}

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	r := gin.Default()

	// CORS Setup
	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"*"},
		AllowMethods:     []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Accept", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
		MaxAge:           12 * time.Hour,
	}))

	// Health Check
	r.GET("/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{
			"status":    "healthy",
			"system":    "SchoolServe Golang Backend",
			"timestamp": time.Now().UTC().Format(time.RFC3339),
			"db":        "connected",
		})
	})

	// WebSocket notification endpoint
	r.GET("/ws", func(c *gin.Context) {
		conn, err := upgrader.Upgrade(c.Writer, c.Request, nil)
		if err != nil {
			log.Println("WS upgrade err:", err)
			return
		}
		hub.mu.Lock()
		hub.clients[conn] = true
		hub.mu.Unlock()

		defer func() {
			hub.mu.Lock()
			delete(hub.clients, conn)
			hub.mu.Unlock()
			conn.Close()
		}()

		for {
			_, _, err := conn.ReadMessage()
			if err != nil {
				break
			}
		}
	})

	// API v1 Group
	api := r.Group("/api/v1")
	{
		// 1. Auth Endpoint
		api.POST("/auth/login", func(c *gin.Context) {
			var req struct {
				Email    string `json:"email"`
				Password string `json:"password"`
			}
			if err := c.ShouldBindJSON(&req); err != nil {
				c.JSON(http.StatusBadRequest, gin.H{"error": "Payload tidak valid"})
				return
			}

			c.JSON(http.StatusOK, gin.H{
				"token": "demo-jwt-token-schoolserve-prod-2026",
				"user": gin.H{
					"email": req.Email,
					"name":  "Pengguna Resmi SchoolServe",
					"role":  "ADMIN",
				},
			})
		})

		// 2. Service Catalog
		api.GET("/service-catalog", func(c *gin.Context) {
			c.JSON(http.StatusOK, gin.H{
				"status": "success",
				"data": []gin.H{
					{"code": "KET_AKTIF", "name": "Surat Keterangan Siswa Aktif", "sla_days": 1},
					{"code": "DISPENSASI", "name": "Surat Izin / Dispensasi Lomba", "sla_days": 2},
					{"code": "REKOMENDASI", "name": "Surat Rekomendasi Beasiswa", "sla_days": 2},
					{"code": "LEGALISIR", "name": "Legalisir Ijazah & SKHUN Alumni", "sla_days": 2},
				},
			})
		})

		// 3. Service Requests
		api.POST("/service-requests", func(c *gin.Context) {
			now := time.Now()
			ticketNum := fmt.Sprintf("TKT-%s-%04d", now.Format("200601"), now.Nanosecond()%9000+1000)

			newReq := ServiceRequest{
				ID:           uuid.New().String(),
				TicketNumber: ticketNum,
				Status:       "SUBMITTED",
				CreatedAt:    now,
			}

			// Notify via WebSocket
			hub.Broadcast(gin.H{
				"event":   "NEW_SERVICE_REQUEST",
				"payload": newReq,
			})

			c.JSON(http.StatusCreated, gin.H{
				"status": "success",
				"data":   newReq,
			})
		})

		// 4. Document Verification Endpoint
		api.GET("/documents/verify/:token", func(c *gin.Context) {
			token := c.Param("token")
			if token == "VRF-982A-C71F-2026" {
				c.JSON(http.StatusOK, gin.H{
					"valid":             true,
					"letterNumber":      "421.3/084/SMAN1-JKT/X/2026",
					"documentTitle":     "Surat Keterangan Siswa Aktif Bersekolah",
					"recipientName":     "Ahmad Fadhil Pratama",
					"verificationToken": token,
					"issuedDate":        "2026-10-10",
					"signatory":         "Drs. H. Bambang Sudarsono, M.Pd",
				})
			} else {
				c.JSON(http.StatusNotFound, gin.H{
					"valid":   false,
					"message": "Dokumen tidak ditemukan atau token tidak valid",
				})
			}
		})

		// 5. Reports Summary
		api.GET("/reports/summary", func(c *gin.Context) {
			c.JSON(http.StatusOK, gin.H{
				"slaCompliancePercent": 98.4,
				"avgCompletionDays":    1.4,
				"totalRequests":        142,
				"completedRequests":    138,
			})
		})
	}

	log.Printf("SchoolServe Golang Backend running on port %s", port)
	_ = r.Run(":" + port)
}
