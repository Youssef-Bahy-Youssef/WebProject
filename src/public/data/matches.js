// Match Data Management
const MatchData = {
    getMatches() {
        return JSON.parse(localStorage.getItem('matches')) || [];
    },

    saveMatches(matches) {
        localStorage.setItem('matches', JSON.stringify(matches));
    },

    createMatch(matchData) {
        const matches = this.getMatches();
        const newMatch = {
            id: matches.length + 1,
            ...matchData,
            status: 'upcoming',
            createdAt: new Date().toISOString()
        };
        
        matches.push(newMatch);
        this.saveMatches(matches);
        return newMatch;
    },

    updateMatch(id, updates) {
        const matches = this.getMatches();
        const index = matches.findIndex(match => match.id === id);
        
        if (index !== -1) {
            matches[index] = { ...matches[index], ...updates };
            this.saveMatches(matches);
            return true;
        }
        return false;
    },

    deleteMatch(id) {
        const matches = this.getMatches();
        const filteredMatches = matches.filter(match => match.id !== id);
        this.saveMatches(filteredMatches);
        return true;
    },

    getMatchById(id) {
        const matches = this.getMatches();
        return matches.find(match => match.id === id);
    },

    getUpcomingMatches() {
        const matches = this.getMatches();
        const now = new Date();
        return matches.filter(match => 
            new Date(match.dateTime) > now && 
            match.status === 'upcoming'
        );
    },

    getPastMatches() {
        const matches = this.getMatches();
        const now = new Date();
        return matches.filter(match => new Date(match.dateTime) <= now);
    },

    getTeams() {
        return JSON.parse(localStorage.getItem('teams')) || [];
    }
};