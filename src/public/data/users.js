// User Data Management - API Integration
const UserData = {
  async getUsers() {
    try {
      const response = await ApiService.getUsers();
      return response.data.users;
    } catch (error) {
      console.error("Failed to fetch users:", error);
      return [];
    }
  },

  async getPendingUsers() {
    try {
      const response = await ApiService.getPendingUsers();
      return response.data.users;
    } catch (error) {
      console.error("Failed to fetch pending users:", error);
      return [];
    }
  },

  async getActiveUsers() {
    try {
      const users = await this.getUsers();
      return users.filter((u) => u.status === "active");
    } catch (error) {
      console.error("Failed to fetch active users:", error);
      return [];
    }
  },

  async approveUser(id) {
    try {
      await ApiService.approveUser(id);
      return true;
    } catch (error) {
      console.error("Failed to approve user:", error);
      return false;
    }
  },

  async deleteUser(id) {
    try {
      await ApiService.deleteUser(id);
      return true;
    } catch (error) {
      console.error("Failed to delete user:", error);
      return false;
    }
  },

  async updateUser(id, updates) {
    try {
      await ApiService.updateProfile(updates);
      return true;
    } catch (error) {
      console.error("Failed to update user:", error);
      return false;
    }
  },

  async getUserById(id) {
    try {
      const users = await this.getUsers();
      return users.find((u) => u._id === id || u.id === id);
    } catch (error) {
      console.error("Failed to get user by ID:", error);
      return null;
    }
  },
};
