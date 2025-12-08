// Frontend API Service - Complete Implementation
// This file MUST be loaded before all other scripts

const API_BASE_URL = "http://localhost:3000/api";

class ApiService {
  // Token Management
  static getToken() {
    return localStorage.getItem("token");
  }

  static setToken(token) {
    localStorage.setItem("token", token);
  }

  static removeToken() {
    localStorage.removeItem("token");
  }

  // Generic Request Handler
  static async request(endpoint, options = {}) {
    const token = this.getToken();
    const headers = {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    };

    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers: { ...headers, ...options.headers },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || `HTTP error! status: ${response.status}`
        );
      }

      return data;
    } catch (error) {
      console.error("API Error:", error);
      throw error;
    }
  }

  // ==================== AUTHENTICATION APIs ====================

  /**
   * Login user
   * @param {string} username - Username
   * @param {string} password - Password
   * @returns {Promise<Object>} Response with user data and token
   */
  static async login(username, password) {
    const data = await this.request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    });

    if (data.success && data.data.token) {
      this.setToken(data.data.token);
    }

    return data;
  }

  /**
   * Register new user
   * @param {Object} userData - User registration data
   * @returns {Promise<Object>} Response with success message
   */
  static async register(userData) {
    return await this.request("/auth/register", {
      method: "POST",
      body: JSON.stringify(userData),
    });
  }

  /**
   * Get current authenticated user
   * @returns {Promise<Object>} Current user data
   */
  static async getCurrentUser() {
    return await this.request("/auth/me");
  }

  // ==================== USER MANAGEMENT APIs ====================

  /**
   * Get all users (Admin only)
   * @returns {Promise<Object>} List of all users
   */
  static async getUsers() {
    return await this.request("/users");
  }

  /**
   * Get pending users awaiting approval (Admin only)
   * @returns {Promise<Object>} List of pending users
   */
  static async getPendingUsers() {
    return await this.request("/users/pending");
  }

  /**
   * Approve a pending user (Admin only)
   * @param {string} userId - User ID to approve
   * @returns {Promise<Object>} Updated user data
   */
  static async approveUser(userId) {
    return await this.request(`/users/${userId}/approve`, {
      method: "PUT",
    });
  }

  /**
   * Delete a user (Admin only)
   * @param {string} userId - User ID to delete
   * @returns {Promise<Object>} Deletion confirmation
   */
  static async deleteUser(userId) {
    return await this.request(`/users/${userId}`, {
      method: "DELETE",
    });
  }

  /**
   * Update user profile
   * @param {Object} updates - Profile updates
   * @returns {Promise<Object>} Updated user data
   */
  static async updateProfile(updates) {
    return await this.request("/users/profile", {
      method: "PUT",
      body: JSON.stringify(updates),
    });
  }

  // ==================== STADIUM APIs ====================

  /**
   * Get all stadiums
   * @returns {Promise<Object>} List of all stadiums
   */
  static async getStadiums() {
    return await this.request("/stadiums");
  }

  /**
   * Create new stadium (Manager/Admin only)
   * @param {Object} stadiumData - Stadium data
   * @returns {Promise<Object>} Created stadium
   */
  static async createStadium(stadiumData) {
    return await this.request("/stadiums", {
      method: "POST",
      body: JSON.stringify(stadiumData),
    });
  }

  /**
   * Get single stadium by ID
   * @param {string} stadiumId - Stadium ID
   * @returns {Promise<Object>} Stadium data
   */
  static async getStadium(stadiumId) {
    return await this.request(`/stadiums/${stadiumId}`);
  }

  /**
   * Update stadium (Manager/Admin only)
   * @param {string} stadiumId - Stadium ID
   * @param {Object} updates - Stadium updates
   * @returns {Promise<Object>} Updated stadium
   */
  static async updateStadium(stadiumId, updates) {
    return await this.request(`/stadiums/${stadiumId}`, {
      method: "PUT",
      body: JSON.stringify(updates),
    });
  }

  /**
   * Delete stadium (Admin only)
   * @param {string} stadiumId - Stadium ID
   * @returns {Promise<Object>} Deletion confirmation
   */
  static async deleteStadium(stadiumId) {
    return await this.request(`/stadiums/${stadiumId}`, {
      method: "DELETE",
    });
  }

  // ==================== MATCH APIs ====================

  /**
   * Get all matches with optional filters
   * @param {Object} filters - Query filters (upcoming, status, team)
   * @returns {Promise<Object>} List of matches
   */
  static async getMatches(filters = {}) {
    const query = new URLSearchParams(filters).toString();
    return await this.request(`/matches${query ? "?" + query : ""}`);
  }

  /**
   * Get single match by ID
   * @param {string} matchId - Match ID
   * @returns {Promise<Object>} Match data
   */
  static async getMatch(matchId) {
    return await this.request(`/matches/${matchId}`);
  }

  /**
   * Get seat availability for a match
   * @param {string} matchId - Match ID
   * @returns {Promise<Object>} Seat map and statistics
   */
  static async getMatchSeats(matchId) {
    return await this.request(`/matches/${matchId}/seats`);
  }

  /**
   * Create new match (Manager/Admin only)
   * @param {Object} matchData - Match data
   * @returns {Promise<Object>} Created match
   */
  static async createMatch(matchData) {
    return await this.request("/matches", {
      method: "POST",
      body: JSON.stringify(matchData),
    });
  }

  /**
   * Update match (Manager/Admin only)
   * @param {string} matchId - Match ID
   * @param {Object} updates - Match updates
   * @returns {Promise<Object>} Updated match
   */
  static async updateMatch(matchId, updates) {
    return await this.request(`/matches/${matchId}`, {
      method: "PUT",
      body: JSON.stringify(updates),
    });
  }

  /**
   * Delete match (Admin only)
   * @param {string} matchId - Match ID
   * @returns {Promise<Object>} Deletion confirmation
   */
  static async deleteMatch(matchId) {
    return await this.request(`/matches/${matchId}`, {
      method: "DELETE",
    });
  }

  // ==================== RESERVATION APIs ====================

  /**
   * Create new reservation (Fan only)
   * @param {Object} reservationData - Reservation data
   * @returns {Promise<Object>} Created reservation with ticket number
   */
  static async createReservation(reservationData) {
    return await this.request("/reservations", {
      method: "POST",
      body: JSON.stringify(reservationData),
    });
  }

  /**
   * Get current user's reservations
   * @returns {Promise<Object>} List of user reservations
   */
  static async getMyReservations() {
    return await this.request("/reservations");
  }

  /**
   * Get single reservation by ID
   * @param {string} reservationId - Reservation ID
   * @returns {Promise<Object>} Reservation data
   */
  static async getReservation(reservationId) {
    return await this.request(`/reservations/${reservationId}`);
  }

  /**
   * Cancel reservation (Fan only, 3+ days before match)
   * @param {string} reservationId - Reservation ID
   * @returns {Promise<Object>} Cancellation confirmation
   */
  static async cancelReservation(reservationId) {
    return await this.request(`/reservations/${reservationId}`, {
      method: "DELETE",
    });
  }

  /**
   * Get all reservations for a match (Manager/Admin only)
   * @param {string} matchId - Match ID
   * @returns {Promise<Object>} List of reservations
   */
  static async getMatchReservations(matchId) {
    return await this.request(`/reservations/match/${matchId}`);
  }

  // ==================== UTILITY METHODS ====================

  /**
   * Check if user is authenticated
   * @returns {boolean} Authentication status
   */
  static isAuthenticated() {
    return !!this.getToken();
  }

  /**
   * Get API base URL
   * @returns {string} Base URL
   */
  static getBaseUrl() {
    return API_BASE_URL;
  }

  /**
   * Handle API errors consistently
   * @param {Error} error - Error object
   * @returns {string} User-friendly error message
   */
  static handleError(error) {
    console.error("API Error:", error);

    if (error.message.includes("Failed to fetch")) {
      return "Unable to connect to server. Please check your connection.";
    }

    if (error.message.includes("401")) {
      return "Session expired. Please login again.";
    }

    if (error.message.includes("403")) {
      return "You do not have permission to perform this action.";
    }

    if (error.message.includes("404")) {
      return "Resource not found.";
    }

    return error.message || "An unexpected error occurred.";
  }
}

// Make ApiService available globally
window.ApiService = ApiService;

// Log that API Service is loaded
console.log("✅ API Service loaded successfully");
console.log("📡 API Base URL:", API_BASE_URL);

// Export for module systems (if needed)
if (typeof module !== "undefined" && module.exports) {
  module.exports = ApiService;
}
