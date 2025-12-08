// Manager View Component - Complete API Integration
const ManagerView = {
  renderDashboard() {
    return `
        <div class="card">
          <div class="card-header">
            <h2 class="card-title">
              <i class="fas fa-tasks"></i> EFA Manager Dashboard
            </h2>
            <button class="btn btn-primary" onclick="ManagerView.showCreateMatchForm()">
              <i class="fas fa-plus"></i> Create New Match
            </button>
          </div>
          
          <div class="row">
            <div class="col">
              <div class="card">
                <h3><i class="fas fa-futbol"></i> Match Management</h3>
                <p>Create and manage upcoming matches.</p>
                <button class="btn btn-primary" onclick="ManagerView.loadMatches()">
                  View Matches
                </button>
              </div>
            </div>
            
            <div class="col">
              <div class="card">
                <h3><i class="fas fa-archway"></i> Stadium Management</h3>
                <p>Add and manage stadiums.</p>
                <button class="btn btn-primary" onclick="ManagerView.showCreateStadiumForm()">
                  Add Stadium
                </button>
              </div>
            </div>
          </div>
          
          <div id="managerContent">
            <!-- Content will be loaded here -->
          </div>
        </div>
      `;
  },

  async loadMatches() {
    document.getElementById("managerContent").innerHTML =
      '<div class="spinner"></div>';

    try {
      const matches = await MatchData.getMatches();
      const teams = MatchData.getTeams();

      let html = `
          <div class="card">
            <div class="card-header">
              <h3>All Matches</h3>
              <button class="btn btn-primary" onclick="ManagerView.showCreateMatchForm()">
                <i class="fas fa-plus"></i> Add Match
              </button>
            </div>
            
            <div class="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Match ID</th>
                    <th>Home Team</th>
                    <th>Away Team</th>
                    <th>Venue</th>
                    <th>Date & Time</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
        `;

      if (matches.length === 0) {
        html += `
            <tr>
              <td colspan="7" style="text-align: center;">
                No matches found. Create your first match!
              </td>
            </tr>
          `;
      } else {
        matches.forEach((match) => {
          const matchDate = new Date(match.dateTime);
          const now = new Date();
          const status = matchDate > now ? "upcoming" : "completed";
          // console.log("match", match);
          html += `
              <tr>
                <td>#${match.id.substring(0, 8)}</td>
                <td>${match.homeTeam}</td>
                <td>${match.awayTeam}</td>
                <td>${match.stadiumName}</td>
                <td>${matchDate.toLocaleString()}</td>
                <td>
                  <span class="badge badge-${
                    status === "upcoming" ? "warning" : "success"
                  }">
                    ${status}
                  </span>
                </td>
                <td>
                  <button class="btn btn-sm btn-info" onclick="ManagerView.viewMatchDetails('${
                    match.id
                  }')">
                    <i class="fas fa-eye"></i> View
                  </button>
                  <button class="btn btn-sm btn-warning" onclick="ManagerView.editMatch('${
                    match.id
                  }')">
                    <i class="fas fa-edit"></i> Edit
                  </button>
                  <button class="btn btn-sm btn-danger" onclick="ManagerView.deleteMatch('${
                    match.id
                  }')">
                    <i class="fas fa-trash"></i> Delete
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
        `;

      document.getElementById("managerContent").innerHTML = html;
    } catch (error) {
      document.getElementById("managerContent").innerHTML = `
          <div class="card">
            <div class="alert alert-danger">
              Failed to load matches: ${error.message}
            </div>
          </div>
        `;
    }
  },

  async showCreateMatchForm() {
    const teams = MatchData.getTeams();

    try {
      const stadiums = await StadiumData.getStadiums();

      let teamsOptions = "";
      teams.forEach((team) => {
        teamsOptions += `<option value="${team}">${team}</option>`;
      });

      let stadiumsOptions = "";
      stadiums.forEach((stadium) => {
        stadiumsOptions += `<option value="${stadium.name}">${stadium.name} (${stadium.city})</option>`;
      });

      const html = `
          <div class="card">
            <div class="card-header">
              <h3>Create New Match</h3>
            </div>
            
            <form id="createMatchForm" onsubmit="return ManagerView.handleCreateMatch(event)">
              <div class="row">
                <div class="col">
                  <div class="form-group">
                    <label for="homeTeam">Home Team *</label>
                    <select class="form-control" id="homeTeam" required>
                      <option value="">Select Home Team</option>
                      ${teamsOptions}
                    </select>
                  </div>
                </div>
                
                <div class="col">
                  <div class="form-group">
                    <label for="awayTeam">Away Team *</label>
                    <select class="form-control" id="awayTeam" required>
                      <option value="">Select Away Team</option>
                      ${teamsOptions}
                    </select>
                  </div>
                </div>
              </div>
              
              <div class="row">
                <div class="col">
                  <div class="form-group">
                    <label for="venue">Venue *</label>
                    <select class="form-control" id="venue" required>
                      <option value="">Select Stadium</option>
                      ${stadiumsOptions}
                    </select>
                  </div>
                </div>
                
                <div class="col">
                  <div class="form-group">
                    <label for="matchDateTime">Date & Time *</label>
                    <input type="datetime-local" 
                           class="form-control" 
                           id="matchDateTime" 
                           required>
                  </div>
                </div>
              </div>
              
              <div class="row">
                <div class="col">
                  <div class="form-group">
                    <label for="mainReferee">Main Referee *</label>
                    <input type="text" 
                           class="form-control" 
                           id="mainReferee" 
                           placeholder="Enter referee name"
                           required>
                  </div>
                </div>
                
                <div class="col">
                  <div class="form-group">
                    <label for="linesman1">Linesman 1 *</label>
                    <input type="text" 
                           class="form-control" 
                           id="linesman1" 
                           placeholder="Enter linesman name"
                           required>
                  </div>
                </div>
                
                <div class="col">
                  <div class="form-group">
                    <label for="linesman2">Linesman 2 *</label>
                    <input type="text" 
                           class="form-control" 
                           id="linesman2" 
                           placeholder="Enter linesman name"
                           required>
                  </div>
                </div>
              </div>
              
              <div class="form-group">
                <button type="submit" class="btn btn-primary">
                  <i class="fas fa-save"></i> Create Match
                </button>
                <button type="button" class="btn btn-secondary" onclick="ManagerView.loadMatches()">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        `;

      document.getElementById("managerContent").innerHTML = html;
    } catch (error) {
      app.showAlert("Failed to load stadiums: " + error.message, "danger");
    }
  },

  async handleCreateMatch(event) {
    event.preventDefault();

    const homeTeam = document.getElementById("homeTeam").value;
    const awayTeam = document.getElementById("awayTeam").value;

    if (homeTeam === awayTeam) {
      app.showAlert("Home team and away team cannot be the same!", "danger");
      return false;
    }

    const matchData = {
      homeTeam: homeTeam,
      awayTeam: awayTeam,
      venue: document.getElementById("venue").value,
      dateTime: document.getElementById("matchDateTime").value,
      mainReferee: document.getElementById("mainReferee").value,
      linesman1: document.getElementById("linesman1").value,
      linesman2: document.getElementById("linesman2").value,
    };

    try {
      await MatchData.createMatch(matchData);
      app.showAlert("Match created successfully!", "success");
      await this.loadMatches();
    } catch (error) {
      app.showAlert(error.message || "Failed to create match", "danger");
    }

    return false;
  },

  async viewMatchDetails(matchId) {
    document.getElementById("managerContent").innerHTML =
      '<div class="spinner"></div>';

    try {
      const match = await MatchData.getMatchById(matchId);
      if (!match) {
        app.showAlert("Match not found", "danger");
        return;
      }

      const matchDate = new Date(match.dateTime);
      const stadiums = await StadiumData.getStadiums();
      const stadium = stadiums.find((s) => s.name === match.stadiumName);

      let html = `
          <div class="card">
            <div class="card-header">
              <h3>Match Details</h3>
              <button class="btn btn-secondary" onclick="ManagerView.loadMatches()">
                <i class="fas fa-arrow-left"></i> Back
              </button>
            </div>
            
            <div class="row">
              <div class="col">
                <div class="card">
                  <h4>Match Information</h4>
                  <p><strong>Match ID:</strong> #${match.id.substring(0, 8)}</p>
                  <p><strong>Home Team:</strong> ${match.homeTeam}</p>
                  <p><strong>Away Team:</strong> ${match.awayTeam}</p>
                  <p><strong>Venue:</strong> ${match.stadiumName}</p>
                  <p><strong>Date & Time:</strong> ${matchDate.toLocaleString()}</p>
                  <p><strong>Status:</strong> ${
                    matchDate > new Date() ? "Upcoming" : "Completed"
                  }</p>
                </div>
              </div>
              
              <div class="col">
                <div class="card">
                  <h4>Officials</h4>
                  <p><strong>Main Referee:</strong> ${match.mainReferee}</p>
                  <p><strong>Linesman 1:</strong> ${match.linesman1}</p>
                  <p><strong>Linesman 2:</strong> ${match.linesman2}</p>
                </div>
              </div>
            </div>
        `;

      if (stadium && matchDate > new Date()) {
        html += `
            <div class="card">
              <div class="card-header">
                <h4>Seat Status for this Match</h4>
              </div>
              <div class="stadium-container">
                <div class="stadium-info">
                  <h5>${match.stadiumName} - VIP Lounge</h5>
                  <p>Rows: ${stadium.rows}, Seats per Row: ${stadium.seatsPerRow}</p>
                </div>
                <div id="seatLayoutArea">
                  <div class="spinner"></div>
                </div>
              </div>
            </div>
          `;

        document.getElementById("managerContent").innerHTML = html + "</div>";

        // Load seat layout asynchronously
        this.renderSeatLayout(matchId, stadium._id);
      } else {
        html += "</div>";
        document.getElementById("managerContent").innerHTML = html;
      }
    } catch (error) {
      document.getElementById("managerContent").innerHTML = `
          <div class="card">
            <div class="alert alert-danger">
              Failed to load match details: ${error.message}
            </div>
          </div>
        `;
    }
  },

  async renderSeatLayout(matchId, stadiumId) {
    try {
      const seats = await StadiumData.getSeatStatus(matchId, stadiumId);
      if (!seats) {
        document.getElementById("seatLayoutArea").innerHTML =
          "<p>No seat information available</p>";
        return;
      }

      let html = '<div class="seats-grid">';
      let reservedCount = 0;
      let vacantCount = 0;

      seats.forEach((row, rowIndex) => {
        html += '<div class="seat-row">';
        row.forEach((seat, seatIndex) => {
          const seatClass = seat.status === "reserved" ? "reserved" : "vacant";
          html += `<div class="seat ${seatClass}" title="Row ${
            rowIndex + 1
          }, Seat ${seatIndex + 1}">
              ${seatIndex + 1}
            </div>`;

          if (seat.status === "reserved") reservedCount++;
          else vacantCount++;
        });
        html += "</div>";
      });

      html += "</div>";
      html += `
          <div class="seat-legend">
            <p>
              <span class="seat vacant" style="display: inline-block; width: 20px; height: 20px;"></span>
              Vacant: ${vacantCount} seats
            </p>
            <p>
              <span class="seat reserved" style="display: inline-block; width: 20px; height: 20px;"></span>
              Reserved: ${reservedCount} seats
            </p>
          </div>
        `;

      document.getElementById("seatLayoutArea").innerHTML = html;
    } catch (error) {
      document.getElementById("seatLayoutArea").innerHTML = `
          <div class="alert alert-danger">
            Failed to load seat layout: ${error.message}
          </div>
        `;
    }
  },

  async editMatch(matchId) {
    app.showAlert("Edit functionality coming soon!", "info");
    // TODO: Implement edit match functionality
  },

  async deleteMatch(matchId) {
    if (confirm("Are you sure you want to delete this match?")) {
      try {
        await MatchData.deleteMatch(matchId);
        app.showAlert("Match deleted successfully", "success");
        await this.loadMatches();
      } catch (error) {
        app.showAlert(error.message || "Failed to delete match", "danger");
      }
    }
  },

  async showCreateStadiumForm() {
    const html = `
        <div class="card">
          <div class="card-header">
            <h3>Add New Stadium</h3>
          </div>
          
          <form id="createStadiumForm" onsubmit="return ManagerView.handleCreateStadium(event)">
            <div class="row">
              <div class="col">
                <div class="form-group">
                  <label for="stadiumName">Stadium Name *</label>
                  <input type="text" 
                         class="form-control" 
                         id="stadiumName" 
                         placeholder="Enter stadium name"
                         required>
                </div>
              </div>
              
              <div class="col">
                <div class="form-group">
                  <label for="stadiumCity">City *</label>
                  <input type="text" 
                         class="form-control" 
                         id="stadiumCity" 
                         placeholder="Enter city"
                         required>
                </div>
              </div>
            </div>
            
            <div class="row">
              <div class="col">
                <div class="form-group">
                  <label for="stadiumRows">Number of Rows *</label>
                  <input type="number" 
                         class="form-control" 
                         id="stadiumRows" 
                         min="1" 
                         max="50" 
                         value="10"
                         required>
                  <small class="form-text">Maximum 50 rows</small>
                </div>
              </div>
              
              <div class="col">
                <div class="form-group">
                  <label for="seatsPerRow">Seats per Row *</label>
                  <input type="number" 
                         class="form-control" 
                         id="seatsPerRow" 
                         min="1" 
                         max="100" 
                         value="20"
                         required>
                  <small class="form-text">Maximum 100 seats per row</small>
                </div>
              </div>
            </div>
            
            <div class="form-group">
              <p><strong>Total Capacity:</strong> <span id="totalCapacity">200</span> seats</p>
            </div>
            
            <div class="form-group">
              <button type="submit" class="btn btn-primary">
                <i class="fas fa-save"></i> Add Stadium
              </button>
              <button type="button" class="btn btn-secondary" onclick="ManagerView.loadMatches()">
                Cancel
              </button>
            </div>
          </form>
        </div>
      `;

    document.getElementById("managerContent").innerHTML = html;

    // Add event listeners for capacity calculation
    const rowsInput = document.getElementById("stadiumRows");
    const seatsInput = document.getElementById("seatsPerRow");
    const capacitySpan = document.getElementById("totalCapacity");

    const updateCapacity = () => {
      const rows = parseInt(rowsInput.value) || 0;
      const seats = parseInt(seatsInput.value) || 0;
      capacitySpan.textContent = rows * seats;
    };

    rowsInput.addEventListener("input", updateCapacity);
    seatsInput.addEventListener("input", updateCapacity);
  },

  async handleCreateStadium(event) {
    event.preventDefault();

    const stadiumData = {
      name: document.getElementById("stadiumName").value,
      city: document.getElementById("stadiumCity").value,
      rows: parseInt(document.getElementById("stadiumRows").value),
      seatsPerRow: parseInt(document.getElementById("seatsPerRow").value),
    };

    try {
      await StadiumData.createStadium(stadiumData);
      app.showAlert("Stadium added successfully!", "success");
      await this.loadMatches();
    } catch (error) {
      app.showAlert(error.message || "Failed to add stadium", "danger");
    }

    return false;
  },
};
