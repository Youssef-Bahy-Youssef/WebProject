// Fan View Component - Complete API Integration
const FanView = {
  renderDashboard() {
    const user = app.currentUser;

    return `
        <div class="card">
          <div class="card-header">
            <h2 class="card-title">
              <i class="fas fa-user"></i> Welcome, ${user.firstName}!
            </h2>
            <button class="btn btn-primary" onclick="FanView.showEditProfileForm()">
              <i class="fas fa-edit"></i> Edit Profile
            </button>
          </div>
          
          <div class="row">
            <div class="col">
              <div class="card">
                <h3><i class="fas fa-futbol"></i> Upcoming Matches</h3>
                <p>Browse and reserve seats for upcoming matches.</p>
                <button class="btn btn-primary" onclick="FanView.loadMatches()">
                  View Matches
                </button>
              </div>
            </div>
            
            <div class="col">
              <div class="card">
                <h3><i class="fas fa-ticket-alt"></i> My Reservations</h3>
                <p>View and manage your reservations.</p>
                <button class="btn btn-primary" onclick="FanView.loadMyReservations()">
                  View Reservations
                </button>
              </div>
            </div>
          </div>
          
          <div id="fanContent">
            <!-- Content will be loaded here -->
          </div>
        </div>
      `;
  },

  async loadMatches() {
    document.getElementById("fanContent").innerHTML =
      '<div class="spinner"></div>';

    try {
      const matches = await MatchData.getUpcomingMatches();
      const stadiums = await StadiumData.getStadiums();

      // Calculate available seats for each match
      for (let match of matches) {
        const stadium = stadiums.find((s) => s.name === match.stadiumName);
        if (stadium) {
          try {
            const seats = await StadiumData.getSeatStatus(
              match.id,
              stadium._id
            );
            match.availableSeats = seats
              .flat()
              .filter((s) => s.status === "vacant").length;
          } catch (error) {
            match.availableSeats = 0;
          }
        } else {
          match.availableSeats = 0;
        }
      }

      let html = `
          <div class="card">
            <div class="card-header">
              <h3>Upcoming Matches</h3>
            </div>
            
            <div class="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Home Team</th>
                    <th>Away Team</th>
                    <th>Venue</th>
                    <th>Date & Time</th>
                    <th>Available Seats</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
        `;

      if (matches.length === 0) {
        html += `
            <tr>
              <td colspan="6" style="text-align: center;">
                No upcoming matches available.
              </td>
            </tr>
          `;
      } else {
        matches.forEach((match) => {
          const matchDate = new Date(match.dateTime);

          html += `
              <tr>
                <td>${match.homeTeam}</td>
                <td>${match.awayTeam}</td>
                <td>${match.stadiumName}</td>
                <td>${matchDate.toLocaleString()}</td>
                <td>${match.availableSeats}</td>
                <td>
                  <button class="btn btn-sm btn-info" onclick="FanView.viewMatchDetails('${
                    match.id
                  }')">
                    <i class="fas fa-eye"></i> View Details
                  </button>
                  ${
                    match.availableSeats > 0
                      ? `
                    <button class="btn btn-sm btn-primary" onclick="FanView.viewMatchDetails('${match.id}')">
                      <i class="fas fa-ticket-alt"></i> Reserve Seats
                    </button>
                  `
                      : ""
                  }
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

      document.getElementById("fanContent").innerHTML = html;
    } catch (error) {
      document.getElementById("fanContent").innerHTML = `
          <div class="card">
            <div class="alert alert-danger">
              Failed to load matches: ${error.message}
            </div>
          </div>
        `;
    }
  },

  async viewMatchDetails(matchId) {
    document.getElementById("fanContent").innerHTML =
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
              <button class="btn btn-secondary" onclick="FanView.loadMatches()">
                <i class="fas fa-arrow-left"></i> Back to Matches
              </button>
            </div>
            
            <div class="row">
              <div class="col">
                <div class="card">
                  <h4>Match Information</h4>
                  <p><strong>Home Team:</strong> ${match.homeTeam}</p>
                  <p><strong>Away Team:</strong> ${match.awayTeam}</p>
                  <p><strong>Venue:</strong> ${match.stadiumName}</p>
                  <p><strong>Date & Time:</strong> ${matchDate.toLocaleString()}</p>
                  <p><strong>Main Referee:</strong> ${match.mainReferee}</p>
                </div>
              </div>
            </div>
        `;

      if (stadium && matchDate > new Date()) {
        html += `
            <div class="card">
              <div class="card-header">
                <h4>Available Seats</h4>
              </div>
              <div class="stadium-container">
                <div class="stadium-info">
                  <h5>${match.stadiumName} - VIP Lounge</h5>
                  <p>Select available seats for reservation</p>
                </div>
                <div id="seatSelectionArea">
                  <div class="spinner"></div>
                </div>
              </div>
            </div>
          `;

        document.getElementById("fanContent").innerHTML = html + "</div>";

        // Load seats asynchronously
        await this.renderSeatSelection(matchId, stadium._id);
      } else {
        html += "</div>";
        document.getElementById("fanContent").innerHTML = html;
      }
    } catch (error) {
      document.getElementById("fanContent").innerHTML = `
          <div class="card">
            <div class="alert alert-danger">
              Failed to load match details: ${error.message}
            </div>
          </div>
        `;
    }
  },

  async renderSeatSelection(matchId, stadiumId) {
    try {
      const seats = await StadiumData.getSeatStatus(matchId, stadiumId);
      if (!seats) {
        document.getElementById("seatSelectionArea").innerHTML =
          "<p>No seat information available</p>";
        return;
      }

      let html = '<div class="seats-grid">';

      seats.forEach((row, rowIndex) => {
        html += '<div class="seat-row">';
        row.forEach((seat, seatIndex) => {
          const seatClass = seat.status === "reserved" ? "reserved" : "vacant";
          const canSelect = seat.status === "vacant";

          html += `
              <div class="seat ${seatClass} ${canSelect ? "selectable" : ""}" 
                   data-row="${rowIndex + 1}" 
                   data-seat="${seatIndex + 1}"
                   onclick="${
                     canSelect
                       ? `FanView.selectSeat('${matchId}', '${stadiumId}', ${
                           rowIndex + 1
                         }, ${seatIndex + 1}, this)`
                       : ""
                   }"
                   title="Row ${rowIndex + 1}, Seat ${seatIndex + 1}">
                ${seatIndex + 1}
              </div>
            `;
        });
        html += "</div>";
      });

      html += "</div>";
      html += `
          <div class="seat-legend">
            <p>
              <span class="seat vacant" style="display: inline-block; width: 20px; height: 20px;"></span>
              Available
            </p>
            <p>
              <span class="seat reserved" style="display: inline-block; width: 20px; height: 20px;"></span>
              Reserved
            </p>
            <p>
              <span class="seat selected" style="display: inline-block; width: 20px; height: 20px;"></span>
              Selected
            </p>
          </div>
          <div id="selectedSeatsInfo" style="margin-top: 20px; display: none;">
            <h5>Selected Seats:</h5>
            <div id="selectedSeatsList"></div>
            <button class="btn btn-primary" onclick="FanView.confirmReservation('${matchId}', '${stadiumId}')">
              Confirm Reservation
            </button>
          </div>
        `;

      document.getElementById("seatSelectionArea").innerHTML = html;
    } catch (error) {
      document.getElementById("seatSelectionArea").innerHTML = `
          <div class="alert alert-danger">
            Failed to load seats: ${error.message}
          </div>
        `;
    }
  },

  selectSeat(matchId, stadiumId, row, seat, element) {
    const selectedSeats =
      JSON.parse(sessionStorage.getItem(`selectedSeats_${matchId}`)) || [];

    const index = selectedSeats.findIndex(
      (s) => s.row === row && s.seatNumber === seat
    );

    if (index === -1) {
      // Select seat
      selectedSeats.push({ row, seatNumber: seat });
      element.classList.add("selected");
    } else {
      // Deselect seat
      selectedSeats.splice(index, 1);
      element.classList.remove("selected");
    }

    sessionStorage.setItem(
      `selectedSeats_${matchId}`,
      JSON.stringify(selectedSeats)
    );

    // Update selected seats display
    const selectedSeatsInfo = document.getElementById("selectedSeatsInfo");
    const selectedSeatsList = document.getElementById("selectedSeatsList");

    if (selectedSeats.length > 0) {
      selectedSeatsInfo.style.display = "block";
      selectedSeatsList.innerHTML = selectedSeats
        .map(
          (s) =>
            `<span class="badge" style="margin: 5px;">Row ${s.row}, Seat ${s.seatNumber}</span>`
        )
        .join("");
    } else {
      selectedSeatsInfo.style.display = "none";
    }
  },

  confirmReservation(matchId, stadiumId) {
    const selectedSeats =
      JSON.parse(sessionStorage.getItem(`selectedSeats_${matchId}`)) || [];

    if (selectedSeats.length === 0) {
      app.showAlert("Please select at least one seat", "warning");
      return;
    }

    // Show payment form
    const html = `
        <div class="card">
          <div class="card-header">
            <h3>Complete Reservation</h3>
          </div>
          
          <div class="card">
            <h4>Selected Seats:</h4>
            <div>
              ${selectedSeats
                .map(
                  (s) =>
                    `<span class="badge" style="margin: 5px;">Row ${s.row}, Seat ${s.seatNumber}</span>`
                )
                .join("")}
            </div>
            <p><strong>Total Seats:</strong> ${selectedSeats.length}</p>
            <p><strong>Total Amount:</strong> $${selectedSeats.length * 50}</p>
          </div>
          
          <form id="paymentForm" onsubmit="return FanView.processPayment('${matchId}', '${stadiumId}', event)">
            <div class="row">
              <div class="col">
                <div class="form-group">
                  <label for="cardNumber">Credit Card Number *</label>
                  <input type="text" 
                         class="form-control" 
                         id="cardNumber" 
                         placeholder="1234 5678 9012 3456"
                         pattern="[0-9]{16}"
                         maxlength="16"
                         required>
                </div>
              </div>
              
              <div class="col">
                <div class="form-group">
                  <label for="pin">PIN Number *</label>
                  <input type="password" 
                         class="form-control" 
                         id="pin" 
                         placeholder="1234"
                         pattern="[0-9]{4}"
                         maxlength="4"
                         required>
                </div>
              </div>
            </div>
            
            <div class="form-group">
              <button type="submit" class="btn btn-primary">
                <i class="fas fa-lock"></i> Confirm Payment & Reserve
              </button>
              <button type="button" class="btn btn-secondary" onclick="FanView.viewMatchDetails('${matchId}')">
                Cancel
              </button>
            </div>
          </form>
        </div>
      `;

    document.getElementById("fanContent").innerHTML = html;
  },

  async processPayment(matchId, stadiumId, event) {
    event.preventDefault();

    const cardNumber = document.getElementById("cardNumber").value;
    const pin = document.getElementById("pin").value;
    const selectedSeats =
      JSON.parse(sessionStorage.getItem(`selectedSeats_${matchId}`)) || [];

    if (!cardNumber || !pin) {
      app.showAlert("Please enter payment details", "danger");
      return false;
    }

    try {
      // Create reservation via API
      const reservation = await ReservationData.createReservation({
        matchId: matchId,
        seats: selectedSeats,
        cardNumber: cardNumber,
        pin: pin,
      });

      // Clear selected seats
      sessionStorage.removeItem(`selectedSeats_${matchId}`);

      // Show success message
      app.showAlert(
        `Reservation confirmed! Your ticket number: ${reservation.id}`,
        "success"
      );

      // Load reservations view
      await this.loadMyReservations();
    } catch (error) {
      app.showAlert(
        error.message || "Failed to create reservation. Please try again.",
        "danger"
      );
    }

    return false;
  },

  async loadMyReservations() {
    document.getElementById("fanContent").innerHTML =
      '<div class="spinner"></div>';

    try {
      const user = app.currentUser;
      const reservations = await ReservationData.getUserReservations(user._id);

      let html = `
          <div class="card">
            <div class="card-header">
              <h3>My Reservations</h3>
              <button class="btn btn-secondary" onclick="FanView.loadMatches()">
                <i class="fas fa-arrow-left"></i> Back to Matches
              </button>
            </div>
            
            <div class="table-container">
        `;

      if (reservations.length === 0) {
        html += `
            <div class="card">
              <p>You have no reservations yet.</p>
              <button class="btn btn-primary" onclick="FanView.loadMatches()">
                Browse Matches
              </button>
            </div>
          `;
      } else {
        html += `
            <table>
              <thead>
                <tr>
                  <th>Ticket Number</th>
                  <th>Match</th>
                  <th>Venue</th>
                  <th>Date & Time</th>
                  <th>Seats</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
          `;

        for (const reservation of reservations) {
          // Get match details
          let matchInfo = "Loading...";
          let venue = "N/A";
          let matchDate = new Date();

          if (reservation.match) {
            const match =
              typeof reservation.match === "object"
                ? reservation.match
                : await MatchData.getMatchById(reservation.match);

            if (match) {
              matchInfo = `${match.homeTeam} vs ${match.awayTeam}`;
              venue = match.stadiumName;
              matchDate = new Date(match.dateTime);
            }
          }

          const now = new Date();
          const threeDaysBefore = new Date(
            matchDate.getTime() - 3 * 24 * 60 * 60 * 1000
          );
          const canCancel =
            now <= threeDaysBefore && reservation.status === "confirmed";

          html += `
              <tr>
                <td>${reservation.id}</td>
                <td>${matchInfo}</td>
                <td>${venue}</td>
                <td>${matchDate.toLocaleString()}</td>
                <td>
                  ${reservation.seats
                    .map(
                      (s) =>
                        `<span class="badge" style="margin: 2px;">R${s.row}S${s.seatNumber}</span>`
                    )
                    .join("")}
                </td>
                <td>$${reservation.totalAmount}</td>
                <td>
                  <span class="badge badge-${
                    reservation.status === "confirmed" ? "success" : "danger"
                  }">
                    ${reservation.status}
                  </span>
                </td>
                <td>
                  ${
                    canCancel
                      ? `
                    <button class="btn btn-sm btn-danger" onclick="FanView.cancelReservation('${reservation.id}')">
                      <i class="fas fa-times"></i> Cancel
                    </button>
                  `
                      : "<em>Cancellation not available</em>"
                  }
                </td>
              </tr>
            `;
        }

        html += `
              </tbody>
            </table>
          `;
      }

      html += `</div></div>`;

      document.getElementById("fanContent").innerHTML = html;
    } catch (error) {
      document.getElementById("fanContent").innerHTML = `
          <div class="card">
            <div class="alert alert-danger">
              Failed to load reservations: ${error.message}
            </div>
          </div>
        `;
    }
  },

  async cancelReservation(reservationId) {
    if (
      confirm(
        "Are you sure you want to cancel this reservation? This action cannot be undone."
      )
    ) {
      try {
        await ReservationData.cancelReservation(reservationId);
        app.showAlert("Reservation cancelled successfully", "success");
        await this.loadMyReservations();
      } catch (error) {
        app.showAlert(
          error.message || "Failed to cancel reservation",
          "danger"
        );
      }
    }
  },

  showEditProfileForm() {
    const user = app.currentUser;

    const html = `
        <div class="card">
          <div class="card-header">
            <h3>Edit Profile</h3>
            <button class="btn btn-secondary" onclick="app.loadView('dashboard')">
              <i class="fas fa-arrow-left"></i> Back to Dashboard
            </button>
          </div>
          
          <form id="editProfileForm" onsubmit="return FanView.updateProfile(event)">
            <div class="row">
              <div class="col">
                <div class="form-group">
                  <label for="firstName">First Name *</label>
                  <input type="text" 
                         class="form-control" 
                         id="firstName" 
                         value="${user.firstName}"
                         required>
                </div>
              </div>
              
              <div class="col">
                <div class="form-group">
                  <label for="lastName">Last Name *</label>
                  <input type="text" 
                         class="form-control" 
                         id="lastName" 
                         value="${user.lastName}"
                         required>
                </div>
              </div>
            </div>
            
            <div class="row">
              <div class="col">
                <div class="form-group">
                  <label for="birthDate">Birth Date *</label>
                  <input type="date" 
                         class="form-control" 
                         id="birthDate" 
                         value="${
                           user.birthDate ? user.birthDate.split("T")[0] : ""
                         }"
                         required>
                </div>
              </div>
              
              <div class="col">
                <div class="form-group">
                  <label for="gender">Gender *</label>
                  <select class="form-control" id="gender" required>
                    <option value="male" ${
                      user.gender === "male" ? "selected" : ""
                    }>Male</option>
                    <option value="female" ${
                      user.gender === "female" ? "selected" : ""
                    }>Female</option>
                    <option value="other" ${
                      user.gender === "other" ? "selected" : ""
                    }>Other</option>
                  </select>
                </div>
              </div>
            </div>
            
            <div class="row">
              <div class="col">
                <div class="form-group">
                  <label for="city">City *</label>
                  <input type="text" 
                         class="form-control" 
                         id="city" 
                         value="${user.city}"
                         required>
                </div>
              </div>
              
              <div class="col">
                <div class="form-group">
                  <label for="address">Address</label>
                  <input type="text" 
                         class="form-control" 
                         id="address" 
                         value="${user.address || ""}">
                </div>
              </div>
            </div>
            
            <div class="card">
              <h4>Account Information (Cannot be changed)</h4>
              <p><strong>Username:</strong> ${user.username}</p>
              <p><strong>Email:</strong> ${user.email}</p>
            </div>
            
            <div class="form-group">
              <button type="submit" class="btn btn-primary">
                <i class="fas fa-save"></i> Save Changes
              </button>
              <button type="button" class="btn btn-secondary" onclick="app.loadView('dashboard')">
                Cancel
              </button>
            </div>
          </form>
        </div>
      `;

    document.getElementById("fanContent").innerHTML = html;
  },

  async updateProfile(event) {
    event.preventDefault();

    try {
      const updates = {
        firstName: document.getElementById("firstName").value,
        lastName: document.getElementById("lastName").value,
        birthDate: document.getElementById("birthDate").value,
        gender: document.getElementById("gender").value,
        city: document.getElementById("city").value,
        address: document.getElementById("address").value,
      };

      await UserData.updateUser(app.currentUser._id, updates);

      // Refresh user data
      const response = await ApiService.getCurrentUser();
      app.currentUser = response.data.user;
      localStorage.setItem("currentUser", JSON.stringify(response.data.user));

      app.showAlert("Profile updated successfully!", "success");
      app.loadView("dashboard");
    } catch (error) {
      app.showAlert(error.message || "Failed to update profile", "danger");
    }

    return false;
  },
};
