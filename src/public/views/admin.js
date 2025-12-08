// Admin View Component - API Integration
const AdminView = {
  renderDashboard() {
    return `
        <div class="card">
          <div class="card-header">
            <h2 class="card-title">
              <i class="fas fa-user-shield"></i> Administrator Dashboard
            </h2>
          </div>
          
          <div class="row">
            <div class="col">
              <div class="card">
                <h3><i class="fas fa-users"></i> User Management</h3>
                <p>Approve new users and manage existing accounts.</p>
                <button class="btn btn-primary" onclick="AdminView.loadPendingUsers()">
                  Manage Users
                </button>
              </div>
            </div>
            
            <div class="col">
              <div class="card">
                <h3><i class="fas fa-chart-bar"></i> System Statistics</h3>
                <div id="adminStats">
                  <div class="spinner"></div>
                </div>
              </div>
            </div>
          </div>
          
          <div id="adminContent">
            <!-- Content will be loaded here -->
          </div>
        </div>
      `;
  },

  async loadPendingUsers() {
    document.getElementById("adminContent").innerHTML =
      '<div class="spinner"></div>';

    try {
      const pendingUsers = await UserData.getPendingUsers();
      const activeUsers = await UserData.getActiveUsers();

      let html = `
          <div class="card">
            <div class="card-header">
              <h3>Pending User Approvals</h3>
            </div>
            
            <div class="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Username</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Registration Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
        `;

      if (pendingUsers.length === 0) {
        html += `
            <tr>
              <td colspan="6" style="text-align: center;">
                No pending users for approval.
              </td>
            </tr>
          `;
      } else {
        pendingUsers.forEach((user) => {
          html += `
              <tr>
                <td>${user.username}</td>
                <td>${user.firstName} ${user.lastName}</td>
                <td>${user.email}</td>
                <td><span class="badge">${user.role}</span></td>
                <td>${new Date(
                  user.createdAt || Date.now()
                ).toLocaleDateString()}</td>
                <td>
                  <button class="btn btn-success btn-sm" onclick="AdminView.approveUser('${
                    user._id || user.id
                  }')">
                    <i class="fas fa-check"></i> Approve
                  </button>
                  <button class="btn btn-danger btn-sm" onclick="AdminView.rejectUser('${
                    user._id || user.id
                  }')">
                    <i class="fas fa-times"></i> Reject
                  </button>
                </td>
              </tr>
            `;
        });
      }

      html += `
                </tbody>
              </table>
            </div>
          </div>
          
          <div class="card">
            <div class="card-header">
              <h3>Active Users</h3>
            </div>
            
            <div class="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Username</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
        `;

      activeUsers.forEach((user) => {
        html += `
            <tr>
              <td>${user.username}</td>
              <td>${user.firstName} ${user.lastName}</td>
              <td>${user.email}</td>
              <td><span class="badge">${user.role}</span></td>
              <td><span class="badge badge-success">Active</span></td>
              <td>
                <button class="btn btn-danger btn-sm" onclick="AdminView.removeUser('${
                  user._id || user.id
                }')">
                  <i class="fas fa-trash"></i> Remove
                </button>
              </td>
            </tr>
          `;
      });

      html += `
                </tbody>
              </table>
            </div>
          </div>
        `;

      document.getElementById("adminContent").innerHTML = html;
    } catch (error) {
      document.getElementById("adminContent").innerHTML = `
          <div class="card">
            <div class="alert alert-danger">
              Failed to load users: ${error.message}
            </div>
          </div>
        `;
    }
  },

  async approveUser(userId) {
    try {
      if (await UserData.approveUser(userId)) {
        app.showAlert("User approved successfully!", "success");
        await this.loadPendingUsers();
      } else {
        app.showAlert("Failed to approve user", "danger");
      }
    } catch (error) {
      app.showAlert(error.message || "Failed to approve user", "danger");
    }
  },

  async rejectUser(userId) {
    if (confirm("Are you sure you want to reject this user?")) {
      try {
        await UserData.deleteUser(userId);
        app.showAlert("User rejected successfully", "info");
        await this.loadPendingUsers();
      } catch (error) {
        app.showAlert(error.message || "Failed to reject user", "danger");
      }
    }
  },

  async removeUser(userId) {
    if (confirm("Are you sure you want to remove this user?")) {
      try {
        await UserData.deleteUser(userId);
        app.showAlert("User removed successfully", "info");
        await this.loadPendingUsers();
      } catch (error) {
        app.showAlert(error.message || "Failed to remove user", "danger");
      }
    }
  },
};
