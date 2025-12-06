// Main Application State
class AppState {
  constructor() {
    this.currentUser = null;
    this.currentView = "home";
    this.init();
  }

  init() {
    // Check if user is logged in
    const savedUser = localStorage.getItem("currentUser");
    if (savedUser) {
      this.currentUser = JSON.parse(savedUser);
    }

    // Initialize data
    this.initData();

    // Setup event listeners
    this.setupEventListeners();

    // Load initial view
    this.loadView(this.currentUser ? "dashboard" : "home");
  }

  initData() {
    // Initialize default data if not exists
    if (!localStorage.getItem("users")) {
      const defaultUsers = [
        {
          id: 1,
          username: "admin",
          password: "admin123",
          firstName: "System",
          lastName: "Administrator",
          birthDate: "1980-01-01",
          gender: "male",
          city: "Cairo",
          email: "admin@efalegue.com",
          role: "admin",
          status: "active",
        },
        {
          id: 2,
          username: "manager1",
          password: "manager123",
          firstName: "Ahmed",
          lastName: "Mohamed",
          birthDate: "1985-05-15",
          gender: "male",
          city: "Cairo",
          email: "manager@efalegue.com",
          role: "manager",
          status: "active",
        },
      ];
      localStorage.setItem("users", JSON.stringify(defaultUsers));
    }

    if (!localStorage.getItem("teams")) {
      const teams = [
        "Al Ahly",
        "Zamalek",
        "Pyramids",
        "Al Masry",
        "Smouha",
        "Ismaily",
        "Al Mokawloon",
        "ENPPI",
        "Ceramica Cleopatra",
        "National Bank",
        "Pharco",
        "Ghazl El Mahalla",
        "Aswan",
        "Haras El Hodoud",
        "El Gouna",
        "Wadi Degla",
        "Tala'ea El Gaish",
        "El Entag El Harby",
      ];
      localStorage.setItem("teams", JSON.stringify(teams));
    }

    if (!localStorage.getItem("stadiums")) {
      const stadiums = [
        {
          id: 1,
          name: "Cairo International Stadium",
          rows: 10,
          seatsPerRow: 20,
          city: "Cairo",
        },
        {
          id: 2,
          name: "Borg El Arab Stadium",
          rows: 15,
          seatsPerRow: 25,
          city: "Alexandria",
        },
      ];
      localStorage.setItem("stadiums", JSON.stringify(stadiums));
    }
  }

  setupEventListeners() {
    document.addEventListener("DOMContentLoaded", () => {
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
    });
  }

  loadView(view) {
    this.currentView = view;
    const mainContent = document.getElementById("mainContent");

    switch (view) {
      case "home":
        mainContent.innerHTML = GuestView.renderHome();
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

    // Clear existing navigation
    navLinks.innerHTML = "";
    userInfo.innerHTML = "";

    if (this.currentUser) {
      // User is logged in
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
      // Guest user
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

      userInfo.innerHTML = `
                <span>Guest User</span>
            `;
    }
  }

  login(username, password) {
    const users = JSON.parse(localStorage.getItem("users")) || [];
    const user = users.find(
      (u) =>
        u.username === username &&
        u.password === password &&
        u.status === "active"
    );

    if (user) {
      this.currentUser = user;
      localStorage.setItem("currentUser", JSON.stringify(user));
      this.loadView("dashboard");
      this.showAlert("Login successful!", "success");
      return true;
    } else {
      this.showAlert("Invalid username or password", "danger");
      return false;
    }
  }

  logout() {
    this.currentUser = null;
    localStorage.removeItem("currentUser");
    this.loadView("home");
    this.showAlert("Logged out successfully", "info");
  }

  register(userData) {
    const users = JSON.parse(localStorage.getItem("users")) || [];

    // Check if username exists
    if (users.some((u) => u.username === userData.username)) {
      this.showAlert("Username already exists", "danger");
      return false;
    }

    // Check if email exists
    if (users.some((u) => u.email === userData.email)) {
      this.showAlert("Email already registered", "danger");
      return false;
    }

    // Create new user
    const newUser = {
      id: users.length + 1,
      ...userData,
      status: "pending", // Needs admin approval
    };

    users.push(newUser);
    localStorage.setItem("users", JSON.stringify(users));

    this.showAlert(
      "Registration successful! Your account is pending admin approval.",
      "success"
    );
    return true;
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

// Initialize the application
const app = new AppState();

// Global helper functions
window.app = app;
