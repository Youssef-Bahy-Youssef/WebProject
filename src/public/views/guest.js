// Guest View Component
const GuestView = {
    renderHome() {
        const matches = MatchData.getUpcomingMatches().slice(0, 5); // Show only 5 upcoming matches
        
        let matchesHtml = '';
        if (matches.length > 0) {
            matches.forEach(match => {
                const matchDate = new Date(match.dateTime);
                matchesHtml += `
                    <div class="card">
                        <h4>${match.homeTeam} vs ${match.awayTeam}</h4>
                        <p><strong>Venue:</strong> ${match.venue}</p>
                        <p><strong>Date & Time:</strong> ${matchDate.toLocaleString()}</p>
                        <p><strong>Referee:</strong> ${match.mainReferee}</p>
                    </div>
                `;
            });
        } else {
            matchesHtml = '<p>No upcoming matches scheduled yet.</p>';
        }
        
        return `
            <div class="card">
                <div class="card-header">
                    <h2 class="card-title">
                        <i class="fas fa-futbol"></i> Egyptian Premier League Match Reservation System
                    </h2>
                </div>
                
                <div class="row">
                    <div class="col">
                        <div class="card">
                            <h3>Welcome to EPL Reservation System</h3>
                            <p>Reserve your seats for upcoming Egyptian Premier League matches.</p>
                            <p>This system allows you to:</p>
                            <ul>
                                <li>Browse upcoming matches</li>
                                <li>View available seats</li>
                                <li>Reserve seats with secure payment</li>
                                <li>Manage your reservations</li>
                            </ul>
                            <div class="row">
                                <div class="col">
                                    <button class="btn btn-primary" data-view="register">
                                        <i class="fas fa-user-plus"></i> Register Now
                                    </button>
                                </div>
                                <div class="col">
                                    <button class="btn btn-secondary" data-view="login">
                                        <i class="fas fa-sign-in-alt"></i> Login
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="col">
                        <div class="card">
                            <h3>Upcoming Matches</h3>
                            ${matchesHtml}
                            <button class="btn btn-primary" onclick="GuestView.viewAllMatches()">
                                View All Matches
                            </button>
                        </div>
                    </div>
                </div>
                
                <div class="card">
                    <h3>How It Works</h3>
                    <div class="row">
                        <div class="col">
                            <div class="card">
                                <h4><i class="fas fa-user-plus"></i> 1. Register</h4>
                                <p>Create your account as a fan or manager.</p>
                            </div>
                        </div>
                        <div class="col">
                            <div class="card">
                                <h4><i class="fas fa-search"></i> 2. Browse</h4>
                                <p>View upcoming matches and available seats.</p>
                            </div>
                        </div>
                        <div class="col">
                            <div class="card">
                                <h4><i class="fas fa-ticket-alt"></i> 3. Reserve</h4>
                                <p>Select seats and complete payment.</p>
                            </div>
                        </div>
                        <div class="col">
                            <div class="card">
                                <h4><i class="fas fa-qrcode"></i> 4. Enjoy</h4>
                                <p>Receive your ticket and enjoy the match!</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    renderLogin() {
        return `
            <div class="card">
                <div class="card-header">
                    <h2 class="card-title">Login to Your Account</h2>
                </div>
                
                <div class="row">
                    <div class="col">
                        <form id="loginForm">
                            <div class="form-group">
                                <label for="loginUsername">Username *</label>
                                <input type="text" 
                                       class="form-control" 
                                       id="loginUsername" 
                                       placeholder="Enter your username"
                                       required>
                            </div>
                            
                            <div class="form-group">
                                <label for="loginPassword">Password *</label>
                                <input type="password" 
                                       class="form-control" 
                                       id="loginPassword" 
                                       placeholder="Enter your password"
                                       required>
                            </div>
                            
                            <div class="form-group">
                                <button type="submit" class="btn btn-primary btn-block">
                                    <i class="fas fa-sign-in-alt"></i> Login
                                </button>
                            </div>
                            
                            <div class="text-center">
                                <p>Don't have an account? 
                                    <a href="#" data-view="register">Register here</a>
                                </p>
                            </div>
                        </form>
                    </div>
                    
                    <div class="col">
                        <div class="card">
                            <h3>Login Instructions</h3>
                            <ul>
                                <li>Use your username and password to login</li>
                                <li>If you're a new user, your account needs admin approval</li>
                                <li>Forgot password? Contact system administrator</li>
                                <li>Demo accounts:
                                    <ul>
                                        <li>Admin: admin / admin123</li>
                                        <li>Manager: manager1 / manager123</li>
                                    </ul>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    attachLoginEvents() {
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const username = document.getElementById('loginUsername').value;
                const password = document.getElementById('loginPassword').value;
                app.login(username, password);
            });
        }
    },

    renderRegister() {
        return `
            <div class="card">
                <div class="card-header">
                    <h2 class="card-title">Register New Account</h2>
                </div>
                
                <div class="row">
                    <div class="col">
                        <form id="registerForm">
                            <div class="row">
                                <div class="col">
                                    <div class="form-group">
                                        <label for="regUsername">Username *</label>
                                        <input type="text" 
                                               class="form-control" 
                                               id="regUsername" 
                                               placeholder="Choose a username"
                                               required>
                                        <small class="form-text">Must be unique</small>
                                    </div>
                                </div>
                                
                                <div class="col">
                                    <div class="form-group">
                                        <label for="regPassword">Password *</label>
                                        <input type="password" 
                                               class="form-control" 
                                               id="regPassword" 
                                               placeholder="Choose a password"
                                               required>
                                    </div>
                                </div>
                            </div>
                            
                            <div class="row">
                                <div class="col">
                                    <div class="form-group">
                                        <label for="regFirstName">First Name *</label>
                                        <input type="text" 
                                               class="form-control" 
                                               id="regFirstName" 
                                               placeholder="Enter your first name"
                                               required>
                                    </div>
                                </div>
                                
                                <div class="col">
                                    <div class="form-group">
                                        <label for="regLastName">Last Name *</label>
                                        <input type="text" 
                                               class="form-control" 
                                               id="regLastName" 
                                               placeholder="Enter your last name"
                                               required>
                                    </div>
                                </div>
                            </div>
                            
                            <div class="row">
                                <div class="col">
                                    <div class="form-group">
                                        <label for="regEmail">Email Address *</label>
                                        <input type="email" 
                                               class="form-control" 
                                               id="regEmail" 
                                               placeholder="Enter your email"
                                               required>
                                    </div>
                                </div>
                                
                                <div class="col">
                                    <div class="form-group">
                                        <label for="regBirthDate">Birth Date *</label>
                                        <input type="date" 
                                               class="form-control" 
                                               id="regBirthDate" 
                                               required>
                                    </div>
                                </div>
                            </div>
                            
                            <div class="row">
                                <div class="col">
                                    <div class="form-group">
                                        <label for="regGender">Gender *</label>
                                        <select class="form-control" id="regGender" required>
                                            <option value="">Select Gender</option>
                                            <option value="male">Male</option>
                                            <option value="female">Female</option>
                                            <option value="other">Other</option>
                                        </select>
                                    </div>
                                </div>
                                
                                <div class="col">
                                    <div class="form-group">
                                        <label for="regCity">City *</label>
                                        <input type="text" 
                                               class="form-control" 
                                               id="regCity" 
                                               placeholder="Enter your city"
                                               required>
                                    </div>
                                </div>
                            </div>
                            
                            <div class="form-group">
                                <label for="regAddress">Address</label>
                                <input type="text" 
                                       class="form-control" 
                                       id="regAddress" 
                                       placeholder="Enter your address (optional)">
                            </div>
                            
                            <div class="form-group">
                                <label for="regRole">Register as *</label>
                                <select class="form-control" id="regRole" required>
                                    <option value="">Select Role</option>
                                    <option value="fan">Fan / Customer</option>
                                    <option value="manager">EFA Manager</option>
                                </select>
                            </div>
                            
                            <div class="form-group">
                                <button type="submit" class="btn btn-primary btn-block">
                                    <i class="fas fa-user-plus"></i> Register
                                </button>
                            </div>
                            
                            <div class="text-center">
                                <p>Already have an account? 
                                    <a href="#" data-view="login">Login here</a>
                                </p>
                            </div>
                        </form>
                    </div>
                    
                    <div class="col">
                        <div class="card">
                            <h3>Registration Notes</h3>
                            <ul>
                                <li>All fields marked with * are required</li>
                                <li>Username must be unique</li>
                                <li>Email will be used for notifications</li>
                                <li>Manager accounts require additional verification</li>
                                <li>Your account will be pending until approved by admin</li>
                                <li>You cannot change username or email after registration</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    attachRegisterEvents() {
        const registerForm = document.getElementById('registerForm');
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => {
                e.preventDefault();
                
                const userData = {
                    username: document.getElementById('regUsername').value,
                    password: document.getElementById('regPassword').value,
                    firstName: document.getElementById('regFirstName').value,
                    lastName: document.getElementById('regLastName').value,
                    email: document.getElementById('regEmail').value,
                    birthDate: document.getElementById('regBirthDate').value,
                    gender: document.getElementById('regGender').value,
                    city: document.getElementById('regCity').value,
                    address: document.getElementById('regAddress').value || '',
                    role: document.getElementById('regRole').value
                };
                
                if (app.register(userData)) {
                    document.getElementById('registerForm').reset();
                    setTimeout(() => {
                        app.loadView('login');
                    }, 2000);
                }
            });
        }
    },

    viewAllMatches() {
        const matches = MatchData.getUpcomingMatches();
        
        let html = `
            <div class="card">
                <div class="card-header">
                    <h3>All Upcoming Matches</h3>
                    <button class="btn btn-secondary" onclick="app.loadView('home')">
                        <i class="fas fa-arrow-left"></i> Back to Home
                    </button>
                </div>
                
                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Home Team</th>
                                <th>Away Team</th>
                                <th>Venue</th>
                                <th>Date & Time</th>
                                <th>Main Referee</th>
                            </tr>
                        </thead>
                        <tbody>
        `;
        
        if (matches.length === 0) {
            html += `
                <tr>
                    <td colspan="5" style="text-align: center;">
                        No upcoming matches available.
                    </td>
                </tr>
            `;
        } else {
            matches.forEach(match => {
                const matchDate = new Date(match.dateTime);
                html += `
                    <tr>
                        <td>${match.homeTeam}</td>
                        <td>${match.awayTeam}</td>
                        <td>${match.venue}</td>
                        <td>${matchDate.toLocaleString()}</td>
                        <td>${match.mainReferee}</td>
                    </tr>
                `;
            });
        }
        
        html += `
                        </tbody>
                    </table>
                </div>
                
                <div class="text-center" style="margin-top: 20px;">
                    <p>To reserve seats, please 
                        <a href="#" data-view="register">register</a> or 
                        <a href="#" data-view="login">login</a>
                    </p>
                </div>
            </div>
        `;
        
        document.getElementById('mainContent').innerHTML = html;
    }
};