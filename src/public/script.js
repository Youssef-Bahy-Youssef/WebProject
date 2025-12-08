// Main Application State
class AppState {
  constructor() {
    this.currentUser = null;
    this.currentView = "home";
    this.init();
  }

  async init() {
    // Check if user is logged in via token
    const token = ApiService.getToken();
    if (token) {
      try {
        const response = await ApiService.getCurrentUser();
        if (response.success) {
          this.currentUser = response.data.user;
          localStorage.setItem(
            "currentUser",
            JSON.stringify(response.data.user)
          );
        }
      } catch (error) {
        // Token invalid or expired, clear it
        ApiService.removeToken();
        localStorage.removeItem("currentUser");
      }
    }

    // Setup event listeners
    this.setupEventListeners();

    // Load initial view
    this.loadView(this.currentUser ? "dashboard" : "home");
  }

  setupEventListeners() {
    // Navigation click handler
    document.addEventListener("click", (e) => {
      if (e.target.matches("[data-view]")) {
        e.preventDefault();
        const view = e.target.getAttribute("data-view");
        this.loadView(view);
      }

      if (e.target.matches('[data-action="logout"]')) {
        this.logout();
      }
    });
  }

  loadView(view) {
    this.currentView = view;
    const mainContent = document.getElementById("mainContent");

    switch (view) {
      case "home":
        mainContent.innerHTML = GuestView.renderHome();
        GuestView.loadHomeData();
        break;
      case "login":
        mainContent.innerHTML = GuestView.renderLogin();
        GuestView.attachLoginEvents();
        break;
      case "register":
        mainContent.innerHTML = GuestView.renderRegister();
        GuestView.attachRegisterEvents();
        break;
      case "dashboard":
        this.loadDashboard();
        break;
      case "admin":
        if (this.currentUser?.role === "admin") {
          mainContent.innerHTML = AdminView.renderDashboard();
          AdminView.loadPendingUsers();
        } else {
          this.loadView("home");
        }
        break;
      case "manager":
        if (this.currentUser?.role === "manager") {
          mainContent.innerHTML = ManagerView.renderDashboard();
          ManagerView.loadMatches();
        } else {
          this.loadView("home");
        }
        break;
      case "fan":
        if (this.currentUser?.role === "fan") {
          mainContent.innerHTML = FanView.renderDashboard();
          FanView.loadMatches();
        } else {
          this.loadView("home");
        }
        break;
      default:
        mainContent.innerHTML = this.renderNotFound();
    }

    this.updateNavigation();
  }

  loadDashboard() {
    if (!this.currentUser) {
      this.loadView("home");
      return;
    }

    const mainContent = document.getElementById("mainContent");

    switch (this.currentUser.role) {
      case "admin":
        this.loadView("admin");
        break;
      case "manager":
        this.loadView("manager");
        break;
      case "fan":
        this.loadView("fan");
        break;
      default:
        mainContent.innerHTML = `
          <div class="card">
            <h2>Welcome, ${this.currentUser.firstName}!</h2>
            <p>Your account is being reviewed by the administrator.</p>
          </div>
        `;
    }
  }

  updateNavigation() {
    const navLinks = document.getElementById("navLinks");
    const userInfo = document.getElementById("userInfo");

    navLinks.innerHTML = "";
    userInfo.innerHTML = "";

    if (this.currentUser) {
      navLinks.innerHTML = `
        <a href="#" data-view="dashboard" class="${
          this.currentView === "dashboard" ? "active" : ""
        }">
          <i class="fas fa-home"></i> Dashboard
        </a>
      `;

      userInfo.innerHTML = `
        <span>Welcome, ${this.currentUser.firstName}!</span>
        <button class="btn btn-secondary" data-action="logout">
          <i class="fas fa-sign-out-alt"></i> Logout
        </button>
      `;
    } else {
      navLinks.innerHTML = `
        <a href="#" data-view="home" class="${
          this.currentView === "home" ? "active" : ""
        }">
          <i class="fas fa-home"></i> Home
        </a>
        <a href="#" data-view="login" class="${
          this.currentView === "login" ? "active" : ""
        }">
          <i class="fas fa-sign-in-alt"></i> Login
        </a>
        <a href="#" data-view="register" class="${
          this.currentView === "register" ? "active" : ""
        }">
          <i class="fas fa-user-plus"></i> Register
        </a>
      `;

      userInfo.innerHTML = `<span>Guest User</span>`;
    }
  }

  async login(username, password) {
    try {
      const response = await ApiService.login(username, password);

      if (response.success) {
        this.currentUser = response.data.user;
        localStorage.setItem("currentUser", JSON.stringify(response.data.user));
        this.loadView("dashboard");
        this.showAlert("Login successful!", "success");
        return true;
      }
    } catch (error) {
      this.showAlert(error.message || "Invalid username or password", "danger");
      return false;
    }
  }

  logout() {
    this.currentUser = null;
    localStorage.removeItem("currentUser");
    ApiService.removeToken();
    this.loadView("home");
    this.showAlert("Logged out successfully", "info");
  }

  async register(userData) {
    try {
      const response = await ApiService.register(userData);

      if (response.success) {
        this.showAlert(
          "Registration successful! Your account is pending admin approval.",
          "success"
        );
        return true;
      }
    } catch (error) {
      this.showAlert(error.message || "Registration failed", "danger");
      return false;
    }
  }

  showAlert(message, type = "info") {
    const alertDiv = document.createElement("div");
    alertDiv.className = `alert alert-${type}`;
    alertDiv.textContent = message;

    const mainContent = document.getElementById("mainContent");
    mainContent.insertBefore(alertDiv, mainContent.firstChild);

    setTimeout(() => {
      alertDiv.remove();
    }, 5000);
  }

  renderNotFound() {
    return `
      <div class="card">
        <h2>404 - Page Not Found</h2>
        <p>The page you're looking for doesn't exist.</p>
        <button class="btn btn-primary" data-view="home">
          Return to Home
        </button>
      </div>
    `;
  }
}

// Initialize the application after DOM is loaded
let app;
document.addEventListener("DOMContentLoaded", () => {
  app = new AppState();
  window.app = app;
});
