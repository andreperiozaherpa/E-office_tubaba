package main

import (
	"fmt"

	"github.com/andre/e-office-backend/internal/delivery/http"
	"github.com/andre/e-office-backend/internal/repository/mysql"
	"github.com/andre/e-office-backend/internal/usecase"
	"github.com/andre/e-office-backend/pkg/config"
	"github.com/andre/e-office-backend/pkg/database"
	"github.com/andre/e-office-backend/pkg/utils"
	"github.com/gin-gonic/gin"
)

func main() {
	// 1. Load configuration
	cfg := config.LoadConfig()
	fmt.Println("🚀 [APP] E-Office Backend — Tubaba Digital Service")

	// 2. Database connection
	db := database.NewMySQLConnection(&cfg.Database)

	// 2.5 Initialize Notification Service
	notifService := utils.NewFirebaseNotificationService("serviceAccountKey.json")

	// 3. Initialize Repositories
	userRepo := mysql.NewUserRepository(db)
	roleRepo := mysql.NewRoleRepository(db)
	opdRepo := mysql.NewOPDRepository(db)
	uptdRepo := mysql.NewUPTDRepository(db)
	rankRepo := mysql.NewRankRepository(db)
	posRepo := mysql.NewPositionRepository(db)
	careerRepo := mysql.NewCareerTypeRepository(db)
	orgCatRepo := mysql.NewOrgCategoryRepository(db)
	placementRepo := mysql.NewPlacementRepository(db)

	draftRepo := mysql.NewMailDraftRepository(db)
	catRepo := mysql.NewMailCategoryRepository(db)
	tmplRepo := mysql.NewWorkflowTemplateRepository(db)
	stepRepo := mysql.NewWorkflowStepRepository(db)
	assignmentRepo := mysql.NewParafAssignmentRepository(db)
	incomingRepo := mysql.NewIncomingLetterRepository(db)
	dispRepo := mysql.NewDispositionRepository(db)
	dashboardRepo := mysql.NewDashboardRepository(db)
	outgoingRepo := mysql.NewOutgoingLetterRepository(db)

	// 4. Initialize Usecases
	authUC := usecase.NewAuthUsecase(userRepo, roleRepo, cfg)
	userUC := usecase.NewUserUsecase(userRepo, placementRepo, db)
	orgUC := usecase.NewOrganizationUsecase(opdRepo, uptdRepo, orgCatRepo)
	mailUC := usecase.NewMailDraftUsecase(draftRepo, stepRepo, tmplRepo, userRepo, outgoingRepo, assignmentRepo, db)
	masterUC := usecase.NewMasterDataUsecase(roleRepo, rankRepo, posRepo, careerRepo)
	distUC := usecase.NewMailDistributionUsecase(incomingRepo, dispRepo, outgoingRepo, userRepo, notifService)
	dashboardUC := usecase.NewDashboardUsecase(dashboardRepo)
	configUC := usecase.NewMailConfigUsecase(catRepo, tmplRepo)

	// 5. Setup Router
	engine := gin.Default()
	http.SetupRouter(&http.RouterConfig{
		Router:              engine,
		Cfg:                 cfg,
		AuthUsecase:         authUC,
		UserUsecase:         userUC,
		OrgUsecase:          orgUC,
		MailUsecase:         mailUC,
		MasterUsecase:       masterUC,
		DistributionUsecase: distUC,
		DashboardUsecase:    dashboardUC,
		ConfigUsecase:       configUC,
		RoleRepo:            roleRepo,
	})

	// 6. Start Server
	addr := ":" + cfg.App.Port
	fmt.Printf("🌐 [SERVER] Berjalan di http://localhost%s\n", addr)
	engine.Run(addr)
}
