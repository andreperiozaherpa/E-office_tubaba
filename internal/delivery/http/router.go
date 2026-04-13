package http

import (
	"github.com/andre/e-office-backend/internal/delivery/http/handler"
	"github.com/andre/e-office-backend/internal/delivery/http/middleware"
	"github.com/andre/e-office-backend/internal/usecase"
	"github.com/andre/e-office-backend/pkg/config"
	"github.com/gin-gonic/gin"
)

type RouterConfig struct {
	Router              *gin.Engine
	Cfg                 *config.Config
	AuthUsecase         usecase.AuthUsecase
	UserUsecase         usecase.UserUsecase
	OrgUsecase          usecase.OrganizationUsecase
	MailUsecase         usecase.MailDraftUsecase
	MasterUsecase       usecase.MasterDataUsecase
	DistributionUsecase usecase.MailDistributionUsecase
	DashboardUsecase    usecase.DashboardUsecase
	ConfigUsecase       usecase.MailConfigUsecase
	RoleRepo            usecase.RoleRepository
}

// SetupRouter mengatur seluruh route aplikasi.
func SetupRouter(c *RouterConfig) {
	// Middleware Global
	c.Router.Use(middleware.CORSMiddleware())

	// Serve Static Files for uploads
	handler.ServeFiles(c.Router)

	r := c.Router.Group("/api/v1")

	// Handler instances
	authHandler := handler.NewAuthHandler(c.AuthUsecase, c.UserUsecase)
	userHandler := handler.NewUserHandler(c.UserUsecase)
	orgHandler := handler.NewOrganizationHandler(c.OrgUsecase)
	mailHandler := handler.NewMailDraftHandler(c.MailUsecase)
	distHandler := handler.NewMailDistributionHandler(c.DistributionUsecase)
	masterHandler := handler.NewMasterDataHandler(c.MasterUsecase)
	dashboardHandler := handler.NewDashboardHandler(c.DashboardUsecase)
	configHandler := handler.NewMailConfigHandler(c.ConfigUsecase)
	uploadHandler := handler.NewUploadHandler()

	// ... (rest of router.go logic with added routes)

	// --- Public Routes ---
	auth := r.Group("/auth")
	{
		auth.POST("/login", authHandler.Login)
		auth.POST("/refresh", authHandler.Refresh)
	}

	// --- Protected Routes ---
	protected := r.Group("")
	protected.Use(middleware.AuthMiddleware(c.Cfg))
	{
		// Auth profile
		protected.GET("/auth/me", authHandler.Me)
		protected.POST("/auth/fcm-token", authHandler.RegisterFCMToken)

		// Dashboard
		dash := protected.Group("/dashboard")
		{
			dash.GET("/stats", middleware.RBACMiddleware(c.RoleRepo, "dash.view"), dashboardHandler.GetStats)
		}

		// User Management
		users := protected.Group("/users")
		{
			users.GET("", middleware.RBACMiddleware(c.RoleRepo, "user.view"), userHandler.List)
			users.GET("/:id", middleware.RBACMiddleware(c.RoleRepo, "user.view"), userHandler.GetByID)
			users.POST("", middleware.RBACMiddleware(c.RoleRepo, "user.create"), userHandler.Create)
			users.PUT("/:id", middleware.RBACMiddleware(c.RoleRepo, "user.edit"), userHandler.Update)
			users.DELETE("/:id", middleware.RBACMiddleware(c.RoleRepo, "user.delete"), userHandler.Delete)
			users.GET("/:id/placements", middleware.RBACMiddleware(c.RoleRepo, "user.view"), userHandler.GetPlacementHistory)
			users.POST("/:id/placements", middleware.RBACMiddleware(c.RoleRepo, "user.edit"), userHandler.PlaceUser)
			users.PUT("/:id/placements/:placement_id", middleware.RBACMiddleware(c.RoleRepo, "user.edit"), userHandler.UpdatePlacement)
			users.POST("/:id/placements/:placement_id/activate", middleware.RBACMiddleware(c.RoleRepo, "user.edit"), userHandler.ActivatePlacement)
		}

		// Organization Management
		opd := protected.Group("/opd")
		{
			opd.GET("", middleware.RBACMiddleware(c.RoleRepo, "opd.view"), orgHandler.ListOPDs)
			opd.GET("/:id", middleware.RBACMiddleware(c.RoleRepo, "opd.view"), orgHandler.GetOPD)
			opd.POST("", middleware.RBACMiddleware(c.RoleRepo, "opd.create"), orgHandler.CreateOPD)
			opd.PUT("/:id", middleware.RBACMiddleware(c.RoleRepo, "opd.edit"), orgHandler.UpdateOPD)
			opd.DELETE("/:id", middleware.RBACMiddleware(c.RoleRepo, "opd.delete"), orgHandler.DeleteOPD)
		}

		// UPTD Management
		uptd := protected.Group("/uptd")
		{
			uptd.GET("", middleware.RBACMiddleware(c.RoleRepo, "opd.view"), orgHandler.ListUPTDs)
			uptd.GET("/:id", middleware.RBACMiddleware(c.RoleRepo, "opd.view"), orgHandler.GetUPTD)
			uptd.POST("", middleware.RBACMiddleware(c.RoleRepo, "opd.create"), orgHandler.CreateUPTD)
			uptd.PUT("/:id", middleware.RBACMiddleware(c.RoleRepo, "opd.edit"), orgHandler.UpdateUPTD)
			uptd.DELETE("/:id", middleware.RBACMiddleware(c.RoleRepo, "opd.delete"), orgHandler.DeleteUPTD)
		}

		// Org Structure & Categories
		protected.GET("/org-tree", middleware.RBACMiddleware(c.RoleRepo, "opd.view"), orgHandler.GetOrgTree)
		orgCats := protected.Group("/org-categories")
		{
			orgCats.GET("", middleware.RBACMiddleware(c.RoleRepo, "opd.view"), orgHandler.ListOrgCategories)
			orgCats.POST("", middleware.RBACMiddleware(c.RoleRepo, "opd.create"), orgHandler.CreateOrgCategory)
			orgCats.PUT("/:id", middleware.RBACMiddleware(c.RoleRepo, "opd.edit"), orgHandler.UpdateOrgCategory)
			orgCats.DELETE("/:id", middleware.RBACMiddleware(c.RoleRepo, "opd.delete"), orgHandler.DeleteOrgCategory)
		}

		// Mail & Workflow Management
		mail := protected.Group("/mail")
		{
			mail.GET("/drafts", middleware.RBACMiddleware(c.RoleRepo, "mail.draft.view"), mailHandler.List)
			mail.GET("/drafts/:id", middleware.RBACMiddleware(c.RoleRepo, "mail.draft.view"), mailHandler.GetByID)
			mail.POST("/drafts", middleware.RBACMiddleware(c.RoleRepo, "mail.draft.create"), mailHandler.Create)
			mail.PUT("/drafts/:id", middleware.RBACMiddleware(c.RoleRepo, "mail.draft.edit"), mailHandler.Update)
			mail.DELETE("/drafts/:id", middleware.RBACMiddleware(c.RoleRepo, "mail.draft.delete"), mailHandler.Delete)
			mail.GET("/drafts/:id/assignments", middleware.RBACMiddleware(c.RoleRepo, "mail.draft.view"), mailHandler.GetAssignments)
			mail.POST("/drafts/:id/assign", middleware.RBACMiddleware(c.RoleRepo, "mail.draft.submit"), mailHandler.AssignUsers)
			mail.POST("/drafts/:id/submit", middleware.RBACMiddleware(c.RoleRepo, "mail.draft.submit"), mailHandler.Submit)
			mail.POST("/drafts/:id/review", middleware.RBACMiddleware(c.RoleRepo, "mail.draft.review"), mailHandler.Review)
			mail.POST("/drafts/:id/sign", middleware.RBACMiddleware(c.RoleRepo, "mail.draft.review"), mailHandler.Sign)

			// Phase 4: Incoming & Disposition
			mail.GET("/incoming", middleware.RBACMiddleware(c.RoleRepo, "mail.incoming.view"), distHandler.ListIncoming)
			mail.POST("/incoming", middleware.RBACMiddleware(c.RoleRepo, "mail.incoming.create"), distHandler.RegisterLetter)
			mail.DELETE("/incoming/:id", middleware.RBACMiddleware(c.RoleRepo, "mail.incoming.delete"), distHandler.DeleteIncoming)
			mail.POST("/incoming/:id/disposition", middleware.RBACMiddleware(c.RoleRepo, "mail.incoming.disposition"), distHandler.ProcessDisposition)
			mail.GET("/outgoing", middleware.RBACMiddleware(c.RoleRepo, "mail.outgoing.view"), distHandler.ListOutgoing)
			mail.POST("/outgoing/:id/distribute", middleware.RBACMiddleware(c.RoleRepo, "mail.outgoing.distribute"), distHandler.DistributeLetter)

			// Config
			mail.GET("/categories", middleware.RBACMiddleware(c.RoleRepo, "mail.category.manage"), configHandler.ListCategories)
			mail.POST("/categories", middleware.RBACMiddleware(c.RoleRepo, "mail.category.manage"), configHandler.CreateCategory)
			mail.PUT("/categories/:id", middleware.RBACMiddleware(c.RoleRepo, "mail.category.manage"), configHandler.UpdateCategory)
			mail.DELETE("/categories/:id", middleware.RBACMiddleware(c.RoleRepo, "mail.category.manage"), configHandler.DeleteCategory)

			mail.GET("/workflow-templates", middleware.RBACMiddleware(c.RoleRepo, "mail.template.manage"), configHandler.ListTemplates)
			mail.GET("/workflow-templates/:id", middleware.RBACMiddleware(c.RoleRepo, "mail.template.manage"), configHandler.GetTemplate)
			mail.POST("/workflow-templates", middleware.RBACMiddleware(c.RoleRepo, "mail.template.manage"), configHandler.CreateTemplate)
			mail.PUT("/workflow-templates/:id", middleware.RBACMiddleware(c.RoleRepo, "mail.template.manage"), configHandler.UpdateTemplate)
			mail.DELETE("/workflow-templates/:id", middleware.RBACMiddleware(c.RoleRepo, "mail.template.manage"), configHandler.DeleteTemplate)
		}

		// Master Data Management
		master := protected.Group("")
		{
			// Roles
			master.GET("/roles", middleware.RBACMiddleware(c.RoleRepo, "role.view"), masterHandler.ListRoles)
			master.GET("/roles/:id", middleware.RBACMiddleware(c.RoleRepo, "role.view"), masterHandler.GetRole)
			master.POST("/roles", middleware.RBACMiddleware(c.RoleRepo, "role.edit"), masterHandler.CreateRole)
			master.PUT("/roles/:id", middleware.RBACMiddleware(c.RoleRepo, "role.edit"), masterHandler.UpdateRole)
			master.DELETE("/roles/:id", middleware.RBACMiddleware(c.RoleRepo, "role.edit"), masterHandler.DeleteRole)

			// Ranks
			master.GET("/ranks", middleware.RBACMiddleware(c.RoleRepo, "rank.view"), masterHandler.ListRanks)
			master.GET("/ranks/:id", middleware.RBACMiddleware(c.RoleRepo, "rank.view"), masterHandler.GetRank)
			master.POST("/ranks", middleware.RBACMiddleware(c.RoleRepo, "rank.edit"), masterHandler.CreateRank)
			master.PUT("/ranks/:id", middleware.RBACMiddleware(c.RoleRepo, "rank.edit"), masterHandler.UpdateRank)
			master.DELETE("/ranks/:id", middleware.RBACMiddleware(c.RoleRepo, "rank.edit"), masterHandler.DeleteRank)

			// Positions
			master.GET("/positions", middleware.RBACMiddleware(c.RoleRepo, "position.view"), masterHandler.ListPositions)
			master.GET("/positions/:id", middleware.RBACMiddleware(c.RoleRepo, "position.view"), masterHandler.GetPosition)
			master.POST("/positions", middleware.RBACMiddleware(c.RoleRepo, "position.edit"), masterHandler.CreatePosition)
			master.PUT("/positions/:id", middleware.RBACMiddleware(c.RoleRepo, "position.edit"), masterHandler.UpdatePosition)
			master.DELETE("/positions/:id", middleware.RBACMiddleware(c.RoleRepo, "position.edit"), masterHandler.DeletePosition)

			// Career Types
			master.GET("/career-types", middleware.RBACMiddleware(c.RoleRepo, "career.view"), masterHandler.ListCareerTypes)
			master.GET("/career-types/:id", middleware.RBACMiddleware(c.RoleRepo, "career.view"), masterHandler.GetCareerType)
			master.POST("/career-types", middleware.RBACMiddleware(c.RoleRepo, "career.edit"), masterHandler.CreateCareerType)
			master.PUT("/career-types/:id", middleware.RBACMiddleware(c.RoleRepo, "career.edit"), masterHandler.UpdateCareerType)
			master.DELETE("/career-types/:id", middleware.RBACMiddleware(c.RoleRepo, "career.edit"), masterHandler.DeleteCareerType)
		}

		// File Upload
		protected.POST("/upload", uploadHandler.UploadFile)
	}
}
