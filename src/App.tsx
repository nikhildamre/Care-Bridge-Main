import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { TooltipProvider } from "./components/ui/tooltip";
import { Toaster } from "./components/ui/sonner";
import { LandingPage } from "./components/LandingPage";
import { AuthSystem } from "./components/AuthSystem";
import { NotificationCenter } from "./components/NotificationCenter";
import { UserProfileModal } from "./components/UserProfileModal";
import { Sidebar } from "./components/layout/Sidebar";
import { TopBar } from "./components/layout/TopBar";
import { ErrorBoundary } from "./components/layout/ErrorBoundary";
import { LoadingScreen } from "./components/layout/LoadingScreen";
import { ViewRouter } from "./components/layout/ViewRouter";
import { SafeComponent } from "./components/SafeComponent";
import { toast } from "sonner@2.0.3";

// Hooks
import { useAuth } from "./hooks/useAuth";
import { useAppData } from "./hooks/useAppData";
import { useNavigation } from "./hooks/useNavigation";
import { useTheme } from "./hooks/useTheme";

// Utils and types
import {
  pageVariants,
  pageTransition,
} from "./utils/animations";
import {
  initializeHealthCheck,
  formatHealthStatus,
  isSystemHealthy,
  SystemHealthStatus,
} from "./utils/systemHealth";

export default function App() {
  const [appState, setAppState] = useState<
    "landing" | "auth" | "app"
  >("landing");
  const [searchQuery, setSearchQuery] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showNotifications, setShowNotifications] =
    useState(false);
  const [showUserProfile, setShowUserProfile] = useState(false);
  const [systemInitialized, setSystemInitialized] =
    useState(false);
  const [systemStatus, setSystemStatus] =
    useState<SystemHealthStatus | null>(null);

  // Custom hooks with error handling
  const { user, isLoading, error, handleLogin, handleLogout } =
    useAuth();
  const {
    patients,
    notifications,
    selectedPatient,
    setSelectedPatient,
    loadInitialData,
    initializeSubscriptions,
    markNotificationAsRead,
    clearAllNotifications,
    resetData,
  } = useAppData();
  const {
    currentView,
    navigateToView,
    navigateBack,
    getNavigationItems,
    resetNavigation,
  } = useNavigation();
  const { darkMode, toggleTheme, initializeTheme } = useTheme();

  // System initialization with improved error handling
  useEffect(() => {
    const initializeSystem = async () => {
      try {
        console.log("🚀 Initializing CareBridge system...");

        // Initialize theme first
        initializeTheme();

        // Run system health check
        const healthStatus = await initializeHealthCheck();
        setSystemStatus(healthStatus);

        // Show user-friendly messages based on system status
        if (isSystemHealthy(healthStatus)) {
          console.log(
            "✅ CareBridge system initialized successfully",
          );

          if (healthStatus.mode === "demo") {
            toast.info("CareBridge Demo Mode", {
              description:
                "Using sample data. Full functionality requires backend connection.",
              duration: 4000,
            });
          }
        } else {
          console.warn(
            "⚠️ CareBridge system initialized with warnings",
          );

          if (healthStatus.mode === "demo") {
            toast.info("Running in Demo Mode", {
              description:
                "Backend connection unavailable. Using sample data for demonstration.",
              duration: 5000,
            });
          } else {
            toast.warning("System Status", {
              description:
                "Some services may be limited. Check system health for details.",
              duration: 5000,
            });
          }
        }

        setSystemInitialized(true);
      } catch (error) {
        console.error("❌ System initialization error:", error);

        // Still allow app to continue in demo mode
        setSystemStatus({
          overall: "degraded",
          services: [],
          timestamp: new Date().toISOString(),
          mode: "demo",
        });

        toast.error(
          "System initialization failed - running in limited mode",
          {
            duration: 5000,
          },
        );

        setSystemInitialized(true);
      }
    };

    initializeSystem();
  }, [initializeTheme]);

  // Handle authentication state changes
  useEffect(() => {
    if (user && systemInitialized) {
      console.log(
        "👤 User authenticated, setting up app state...",
      );
      setAppState("app");

      // Load data regardless of system status to ensure app works
      loadInitialData().catch((error) => {
        console.warn(
          "⚠️ Initial data load failed (non-critical):",
          error.message,
        );
        // Don't show error toasts for expected failures in demo mode
        if (
          !error.message?.includes("offline mode") &&
          !error.message?.includes("demo mode")
        ) {
          toast.warning("Some data may not be available", {
            duration: 3000,
          });
        }
      });

      // Initialize subscriptions (will handle offline mode gracefully)
      try {
        initializeSubscriptions();
      } catch (error) {
        console.warn(
          "⚠️ Subscription initialization failed (non-critical):",
          error,
        );
      }
    } else if (!isLoading && systemInitialized) {
      console.log("🔄 No user found, returning to landing...");
      setAppState("landing");
      resetData();
      resetNavigation();
    }
  }, [
    user,
    isLoading,
    systemInitialized,
    loadInitialData,
    initializeSubscriptions,
    resetData,
    resetNavigation,
  ]);

  // Enhanced login handler with error recovery
  const handleLoginWrapper = async (credentials: any) => {
    try {
      console.log("🔐 Processing login...");
      const success = await handleLogin(credentials);
      if (success) {
        console.log(
          "✅ Login successful, transitioning to app...",
        );
        setAppState("app");

        // Show mode-specific welcome message
        if (systemStatus?.mode === "demo") {
          toast.success("Welcome to CareBridge Demo!", {
            description:
              "You're using demo data. Full features require backend connection.",
            duration: 4000,
          });
        } else {
          toast.success("Welcome to CareBridge!");
        }
      } else {
        console.log("⚠️ Login failed");
      }
    } catch (error) {
      console.error("Login wrapper error:", error);
      toast.error("Login failed. Please try again.");
    }
  };

  // Enhanced logout handler with cleanup
  const handleLogoutWrapper = async () => {
    try {
      const success = await handleLogout();
      if (success) {
        setAppState("landing");
        resetData();
        resetNavigation();
        // Clear any cached data
        setSelectedPatient(null);
        setSearchQuery("");
        setShowNotifications(false);
        setShowUserProfile(false);
      }
    } catch (error) {
      console.error("Logout wrapper error:", error);
      toast.error("Logout failed. Please refresh the page.");
    }
  };

  // Navigation handlers with error handling
  const handleNavigateToView = (viewId: string, data?: any) => {
    try {
      navigateToView(viewId, data);
      if (data && typeof data === "object" && "id" in data) {
        setSelectedPatient(data);
      }
    } catch (error) {
      console.error("Navigation error:", error);
      toast.error("Navigation failed. Please try again.");
    }
  };

  const handleNavigateBack = (
    targetView: string = "dashboard",
  ) => {
    try {
      navigateBack(targetView);
      if (targetView === "patients") {
        setSelectedPatient(null);
      }
    } catch (error) {
      console.error("Navigate back error:", error);
      toast.error("Navigation failed. Please try again.");
    }
  };

  const unreadNotificationCount = notifications.filter(
    (n) => !n.read,
  ).length;

  // System not initialized yet
  if (!systemInitialized) {
    return (
      <LoadingScreen
        message="Initializing CareBridge system..."
        showProgress={true}
      />
    );
  }

  // Critical system failure
  if (error && systemStatus?.overall === "down") {
    return (
      <ErrorBoundary
        error={error}
        systemStatus={systemStatus}
        onRetry={() => window.location.reload()}
      />
    );
  }

  // Loading state
  if (isLoading) {
    return <LoadingScreen />;
  }

  // Landing Page
  if (appState === "landing") {
    return (
      <>
        <AnimatePresence mode="wait">
          <motion.div
            key="landing"
            initial="initial"
            animate="in"
            exit="out"
            variants={pageVariants}
            transition={pageTransition}
          >
            <LandingPage
              onLogin={() => setAppState("auth")}
              onRequestDemo={() => setAppState("auth")}
              systemStatus={systemStatus}
            />
          </motion.div>
        </AnimatePresence>
        <Toaster position="top-right" richColors />
      </>
    );
  }

  // Authentication
  if (appState === "auth" || !user) {
    return (
      <>
        <AnimatePresence mode="wait">
          <motion.div
            key="auth"
            initial="initial"
            animate="in"
            exit="out"
            variants={pageVariants}
            transition={pageTransition}
          >
            <AuthSystem
              onLogin={handleLoginWrapper}
              onForgotPassword={() => {
                if (systemStatus?.mode === "demo") {
                  toast.info(
                    "Password reset not available in demo mode",
                  );
                } else {
                  console.log("Forgot password");
                }
              }}
              onBackToLanding={() => setAppState("landing")}
              systemStatus={systemStatus}
            />
          </motion.div>
        </AnimatePresence>
        <Toaster position="top-right" richColors />
      </>
    );
  }

  // Safety check for user role before getting navigation items
  let navigationItems = [];
  try {
    const userRole =
      user?.role?.id || user?.user_metadata?.role || "doctor";
    navigationItems = getNavigationItems(userRole);
  } catch (error) {
    console.error("Error getting navigation items:", error);
    // Fallback navigation items
    navigationItems = [
      { id: "dashboard", label: "Dashboard", icon: () => null },
      { id: "patients", label: "Patients", icon: () => null },
    ];
  }

  return (
    <TooltipProvider>
      <div className="flex h-screen bg-background overflow-hidden">
        {/* System Status Banner */}
        {systemStatus &&
          !isSystemHealthy(systemStatus) &&
          systemStatus.mode !== "demo" && (
            <div className="fixed top-0 left-0 right-0 z-50 bg-warning text-warning-foreground px-4 py-2 text-sm text-center">
              ⚠️ {formatHealthStatus(systemStatus)} - Some
              features may be limited
            </div>
          )}

        {/* Sidebar */}
        <Sidebar
          user={user}
          sidebarOpen={sidebarOpen}
          navigationItems={navigationItems}
          currentView={currentView}
          onNavigateToView={handleNavigateToView}
          onShowUserProfile={() => setShowUserProfile(true)}
          systemStatus={systemStatus}
        />

        {/* Main Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Top Bar */}
          <TopBar
            darkMode={darkMode}
            searchQuery={searchQuery}
            unreadNotificationCount={unreadNotificationCount}
            onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
            onToggleTheme={toggleTheme}
            onSearchChange={setSearchQuery}
            onShowNotifications={() =>
              setShowNotifications(!showNotifications)
            }
            onNavigateToSettings={() =>
              handleNavigateToView("settings")
            }
            onLogout={handleLogoutWrapper}
            systemStatus={systemStatus}
          />

          {/* Page Content */}
          <div className="flex-1 overflow-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentView}
                initial="initial"
                animate="in"
                exit="out"
                variants={pageVariants}
                transition={pageTransition}
                className="h-full"
              >
                <ErrorBoundary
                  systemStatus={systemStatus}
                  onRetry={() => window.location.reload()}
                >
                  <ViewRouter
                    user={
                      user || {
                        id: "demo-user",
                        email: "demo@carebridge.com",
                        role: {
                          id: "doctor",
                          name: "Doctor",
                          description: "Medical Professional",
                          permissions: {},
                        },
                        first_name: "Demo",
                        last_name: "User",
                        status: "active",
                        preferences: {},
                      }
                    }
                    currentView={currentView || "dashboard"}
                    patients={patients}
                    selectedPatient={selectedPatient}
                    onNavigate={handleNavigateToView}
                    onBack={handleNavigateBack}
                    onPatientSelect={setSelectedPatient}
                    systemStatus={systemStatus}
                  />
                </ErrorBoundary>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Notification Center */}
        <AnimatePresence>
          {showNotifications && (
            <NotificationCenter
              notifications={notifications}
              onClose={() => setShowNotifications(false)}
              onMarkAsRead={markNotificationAsRead}
              onClearAll={clearAllNotifications}
            />
          )}
        </AnimatePresence>

        {/* User Profile Modal */}
        <AnimatePresence>
          {showUserProfile && (
            <UserProfileModal
              user={user}
              onClose={() => setShowUserProfile(false)}
              onSave={(updatedUser) => {
                setShowUserProfile(false);
                toast.success("Profile updated successfully");
              }}
              systemStatus={systemStatus}
            />
          )}
        </AnimatePresence>
      </div>
      <Toaster position="top-right" richColors />
    </TooltipProvider>
  );
}