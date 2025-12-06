// Fan View Component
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

    loadMatches() {
        const matches = MatchData.getUpcomingMatches();
        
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
            matches.forEach(match => {
                const matchDate = new Date(match.dateTime);
                const stadiums = StadiumData.getStadiums();
                const stadium = stadiums.find(s => s.name === match.venue);
                let availableSeats = 0;
                
                if (stadium) {
                    const seats = StadiumData.getSeatStatus(match.id, stadium.id);
                    if (seats) {
                        seats.forEach(row => {
                            row.forEach(seat => {
                                if (seat.status === 'vacant') availableSeats++;
                            });
                        });
                    }
                }
                
                html += `
                    <tr>
                        <td>${match.homeTeam}</td>
                        <td>${match.awayTeam}</td>
                        <td>${match.venue}</td>
                        <td>${matchDate.toLocaleString()}</td>
                        <td>${availableSeats}</td>
                        <td>
                            <button class="btn btn-sm btn-info" onclick="FanView.viewMatchDetails(${match.id})">
                                <i class="fas fa-eye"></i> View Details
                            </button>
                            ${availableSeats > 0 ? `
                                <button class="btn btn-sm btn-primary" onclick="FanView.reserveSeats(${match.id})">
                                    <i class="fas fa-ticket-alt"></i> Reserve Seats
                                </button>
                            ` : ''}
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
        
        document.getElementById('fanContent').innerHTML = html;
    },

    viewMatchDetails(matchId) {
        const match = MatchData.getMatchById(matchId);
        if (!match) {
            app.showAlert('Match not found', 'danger');
            return;
        }
        
        const matchDate = new Date(match.dateTime);
        const stadiums = StadiumData.getStadiums();
        const stadium = stadiums.find(s => s.name === match.venue);
        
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
                            <p><strong>Venue:</strong> ${match.venue}</p>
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
                        <button class="btn btn-primary" onclick="FanView.reserveSeats(${match.id})">
                            <i class="fas fa-ticket-alt"></i> Reserve Seats
                        </button>
                    </div>
                    <div class="stadium-container">
                        <div class="stadium-info">
                            <h5>${match.venue} - VIP Lounge</h5>
                            <p>Select available seats for reservation</p>
                        </div>
                        <div id="seatSelectionArea">
                            ${this.renderSeatSelection(matchId, stadium.id)}
                        </div>
                    </div>
                </div>
            `;
        }
        
        html += `</div>`;
        
        document.getElementById('fanContent').innerHTML = html;
    },

    renderSeatSelection(matchId, stadiumId) {
        const seats = StadiumData.getSeatStatus(matchId, stadiumId);
        if (!seats) return '<p>No seat information available</p>';
        
        let html = '<div class="seats-grid">';
        const selectedSeats = [];
        
        seats.forEach((row, rowIndex) => {
            html += '<div class="seat-row">';
            row.forEach((seat, seatIndex) => {
                const seatClass = seat.status === 'reserved' ? 'reserved' : 'vacant';
                const canSelect = seat.status === 'vacant';
                
                html += `
                    <div class="seat ${seatClass} ${canSelect ? 'selectable' : ''}" 
                         data-row="${rowIndex + 1}" 
                         data-seat="${seatIndex + 1}"
                         onclick="${canSelect ? `FanView.selectSeat(${matchId}, ${stadiumId}, ${rowIndex + 1}, ${seatIndex + 1}, this)` : ''}"
                         title="Row ${rowIndex + 1}, Seat ${seatIndex + 1}">
                        ${seatIndex + 1}
                    </div>
                `;
            });
            html += '</div>';
        });
        
        html += '</div>';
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
                <button class="btn btn-primary" onclick="FanView.confirmReservation(${matchId}, ${stadiumId})">
                    Confirm Reservation
                </button>
            </div>
        `;
        
        return html;
    },

    selectSeat(matchId, stadiumId, row, seat, element) {
        const seatKey = `R${row}S${seat}`;
        const selectedSeats = JSON.parse(sessionStorage.getItem(`selectedSeats_${matchId}`)) || [];
        
        const index = selectedSeats.findIndex(s => s.row === row && s.seat === seat);
        
        if (index === -1) {
            // Select seat
            selectedSeats.push({ row, seat });
            element.classList.add('selected');
        } else {
            // Deselect seat
            selectedSeats.splice(index, 1);
            element.classList.remove('selected');
        }
        
        sessionStorage.setItem(`selectedSeats_${matchId}`, JSON.stringify(selectedSeats));
        
        // Update selected seats display
        const selectedSeatsInfo = document.getElementById('selectedSeatsInfo');
        const selectedSeatsList = document.getElementById('selectedSeatsList');
        
        if (selectedSeats.length > 0) {
            selectedSeatsInfo.style.display = 'block';
            selectedSeatsList.innerHTML = selectedSeats.map(s => 
                `<span class="badge" style="margin: 5px;">Row ${s.row}, Seat ${s.seat}</span>`
            ).join('');
        } else {
            selectedSeatsInfo.style.display = 'none';
        }
    },

    confirmReservation(matchId, stadiumId) {
        const selectedSeats = JSON.parse(sessionStorage.getItem(`selectedSeats_${matchId}`)) || [];
        
        if (selectedSeats.length === 0) {
            app.showAlert('Please select at least one seat', 'warning');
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
                        ${selectedSeats.map(s => 
                            `<span class="badge" style="margin: 5px;">Row ${s.row}, Seat ${s.seat}</span>`
                        ).join('')}
                    </div>
                    <p><strong>Total Seats:</strong> ${selectedSeats.length}</p>
                    <p><strong>Total Amount:</strong> $${selectedSeats.length * 50}</p>
                </div>
                
                <form id="paymentForm" onsubmit="return FanView.processPayment(${matchId}, ${stadiumId}, event)">
                    <div class="row">
                        <div class="col">
                            <div class="form-group">
                                <label for="cardNumber">Credit Card Number *</label>
                                <input type="text" 
                                       class="form-control" 
                                       id="cardNumber" 
                                       placeholder="1234 5678 9012 3456"
                                       pattern="[0-9]{16}"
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
                        <button type="button" class="btn btn-secondary" onclick="FanView.viewMatchDetails(${matchId})">
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        `;
        
        document.getElementById('fanContent').innerHTML = html;
    },

    processPayment(matchId, stadiumId, event) {
        event.preventDefault();
        
        const cardNumber = document.getElementById('cardNumber').value;
        const pin = document.getElementById('pin').value;
        const selectedSeats = JSON.parse(sessionStorage.getItem(`selectedSeats_${matchId}`)) || [];
        
        // Validate payment (in real app, this would call a payment gateway)
        if (!cardNumber || !pin) {
            app.showAlert('Please enter payment details', 'danger');
            return false;
        }
        
        // Check if seats are still available
        const seats = StadiumData.getSeatStatus(matchId, stadiumId);
        const unavailableSeats = selectedSeats.filter(seat => {
            const rowSeat = seats[seat.row - 1][seat.seat - 1];
            return rowSeat.status === 'reserved';
        });
        
        if (unavailableSeats.length > 0) {
            app.showAlert(`Some seats are no longer available. Please select different seats.`, 'danger');
            FanView.viewMatchDetails(matchId);
            return false;
        }
        
        // Reserve seats
        let allReserved = true;
        selectedSeats.forEach(seat => {
            const reserved = StadiumData.reserveSeat(
                matchId, 
                stadiumId, 
                seat.row, 
                seat.seat, 
                app.currentUser.id
            );
            if (!reserved) allReserved = false;
        });
        
        if (!allReserved) {
            app.showAlert('Failed to reserve some seats. Please try again.', 'danger');
            return false;
        }
        
        // Create reservation record
        const match = MatchData.getMatchById(matchId);
        const reservationData = {
            userId: app.currentUser.id,
            matchId: matchId,
            stadiumId: stadiumId,
            matchDateTime: match.dateTime,
            seats: selectedSeats,
            cardLastFour: cardNumber.slice(-4),
            totalAmount: selectedSeats.length * 50
        };
        
        const reservation = ReservationData.createReservation(reservationData);
        
        // Clear selected seats
        sessionStorage.removeItem(`selectedSeats_${matchId}`);
        
        // Show success message
        app.showAlert(`Reservation confirmed! Your reservation ID: ${reservation.id}`, 'success');
        
        // Load reservations view
        this.loadMyReservations();
        
        return false;
    },

    loadMyReservations() {
        const user = app.currentUser;
        const reservations = ReservationData.getUserReservations(user.id);
        const matches = MatchData.getMatches();
        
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
                            <th>Reservation ID</th>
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
            
            reservations.forEach(reservation => {
                const match = matches.find(m => m.id === reservation.matchId);
                const matchDate = new Date(reservation.matchDateTime);
                const now = new Date();
                const threeDaysBefore = new Date(matchDate.getTime() - (3 * 24 * 60 * 60 * 1000));
                const canCancel = now <= threeDaysBefore;
                
                html += `
                    <tr>
                        <td>${reservation.id}</td>
                        <td>${match ? `${match.homeTeam} vs ${match.awayTeam}` : 'Match not found'}</td>
                        <td>${match ? match.venue : 'N/A'}</td>
                        <td>${matchDate.toLocaleString()}</td>
                        <td>
                            ${reservation.seats.map(s => 
                                `<span class="badge" style="margin: 2px;">R${s.row}S${s.seat}</span>`
                            ).join('')}
                        </td>
                        <td>$${reservation.totalAmount}</td>
                        <td>
                            <span class="badge badge-success">Confirmed</span>
                        </td>
                        <td>
                            ${canCancel ? `
                                <button class="btn btn-sm btn-danger" onclick="FanView.cancelReservation('${reservation.id}')">
                                    <i class="fas fa-times"></i> Cancel
                                </button>
                            ` : '<em>Cancellation deadline passed</em>'}
                        </td>
                    </tr>
                `;
            });
            
            html += `
                    </tbody>
                </table>
            `;
        }
        
        html += `</div></div>`;
        
        document.getElementById('fanContent').innerHTML = html;
    },

    cancelReservation(reservationId) {
        if (confirm('Are you sure you want to cancel this reservation? This action cannot be undone.')) {
            if (ReservationData.cancelReservation(reservationId)) {
                app.showAlert('Reservation cancelled successfully', 'success');
                this.loadMyReservations();
            } else {
                app.showAlert('Failed to cancel reservation', 'danger');
            }
        }
    },

    showEditProfileForm() {
        const user = app.currentUser;
        
        const html = `
            <div class="card">
                <div class="card-header">
                    <h3>Edit Profile</h3>
                    <button class="btn btn-secondary" onclick="FanView.renderDashboard()">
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
                                       value="${user.birthDate}"
                                       required>
                            </div>
                        </div>
                        
                        <div class="col">
                            <div class="form-group">
                                <label for="gender">Gender *</label>
                                <select class="form-control" id="gender" required>
                                    <option value="male" ${user.gender === 'male' ? 'selected' : ''}>Male</option>
                                    <option value="female" ${user.gender === 'female' ? 'selected' : ''}>Female</option>
                                    <option value="other" ${user.gender === 'other' ? 'selected' : ''}>Other</option>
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
                                       value="${user.address || ''}">
                            </div>
                        </div>
                    </div>
                    
                    <div class="form-group">
                        <label for="currentPassword">Current Password (to confirm changes)</label>
                        <input type="password" 
                               class="form-control" 
                               id="currentPassword" 
                               required>
                    </div>
                    
                    <div class="form-group">
                        <button type="submit" class="btn btn-primary">
                            <i class="fas fa-save"></i> Save Changes
                        </button>
                        <button type="button" class="btn btn-secondary" onclick="FanView.renderDashboard()">
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        `;
        
        document.getElementById('fanContent').innerHTML = html;
    },

    updateProfile(event) {
        event.preventDefault();
        
        const currentPassword = document.getElementById('currentPassword').value;
        
        // Verify password
        if (currentPassword !== app.currentUser.password) {
            app.showAlert('Current password is incorrect', 'danger');
            return false;
        }
        
        const updates = {
            firstName: document.getElementById('firstName').value,
            lastName: document.getElementById('lastName').value,
            birthDate: document.getElementById('birthDate').value,
            gender: document.getElementById('gender').value,
            city: document.getElementById('city').value,
            address: document.getElementById('address').value
        };
        
        if (UserData.updateUser(app.currentUser.id, updates)) {
            // Update current user in app state
            const updatedUser = UserData.getUserById(app.currentUser.id);
            app.currentUser = updatedUser;
            localStorage.setItem('currentUser', JSON.stringify(updatedUser));
            
            app.showAlert('Profile updated successfully!', 'success');
            this.renderDashboard();
        } else {
            app.showAlert('Failed to update profile', 'danger');
        }
        
        return false;
    }
};