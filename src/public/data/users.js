// User Data Management
const UserData = {
    getUsers() {
        return JSON.parse(localStorage.getItem('users')) || [];
    },

    saveUsers(users) {
        localStorage.setItem('users', JSON.stringify(users));
    },

    getUserById(id) {
        const users = this.getUsers();
        return users.find(user => user.id === id);
    },

    updateUser(id, updates) {
        const users = this.getUsers();
        const index = users.findIndex(user => user.id === id);
        
        if (index !== -1) {
            // Don't allow updating username and email
            delete updates.username;
            delete updates.email;
            
            users[index] = { ...users[index], ...updates };
            this.saveUsers(users);
            
            // Update current user if it's the same user
            const currentUser = JSON.parse(localStorage.getItem('currentUser'));
            if (currentUser && currentUser.id === id) {
                localStorage.setItem('currentUser', JSON.stringify(users[index]));
            }
            
            return true;
        }
        return false;
    },

    deleteUser(id) {
        const users = this.getUsers();
        const filteredUsers = users.filter(user => user.id !== id);
        this.saveUsers(filteredUsers);
        
        // Logout if deleted user is current user
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        if (currentUser && currentUser.id === id) {
            localStorage.removeItem('currentUser');
            app.currentUser = null;
        }
        
        return true;
    },

    approveUser(id) {
        const users = this.getUsers();
        const user = users.find(u => u.id === id);
        
        if (user) {
            user.status = 'active';
            this.saveUsers(users);
            return true;
        }
        return false;
    },

    getPendingUsers() {
        const users = this.getUsers();
        return users.filter(user => user.status === 'pending');
    },

    getActiveUsers() {
        const users = this.getUsers();
        return users.filter(user => user.status === 'active');
    }
};