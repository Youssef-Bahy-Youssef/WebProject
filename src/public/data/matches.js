// Match Data Management - API Integration
const MatchData = {
  async getMatches(filters = {}) {
    try {
      const response = await ApiService.getMatches(filters);
      return (response.data.matches || []).map((match) =>
        this.normalizeMatch(match)
      );
    } catch (error) {
      console.error("Failed to fetch matches:", error);
      return [];
    }
  },

  async createMatch(matchData) {
    try {
      const response = await ApiService.createMatch({
        homeTeam: matchData.homeTeam,
        awayTeam: matchData.awayTeam,
        stadium: matchData.stadium || matchData.stadiumId,
        dateTime: matchData.dateTime,
        mainReferee: matchData.mainReferee,
        linesman1: matchData.linesman1,
        linesman2: matchData.linesman2,
      });
      return this.normalizeMatch(response.data.match);
    } catch (error) {
      console.error("Failed to create match:", error);
      throw error;
    }
  },

  async updateMatch(id, updates) {
    try {
      const updateData = {
        homeTeam: updates.homeTeam,
        awayTeam: updates.awayTeam,
        stadium: updates.stadium || updates.stadiumId,
        dateTime: updates.dateTime,
        mainReferee: updates.mainReferee,
        linesman1: updates.linesman1,
        linesman2: updates.linesman2,
        status: updates.status,
      };

      // Remove undefined values
      Object.keys(updateData).forEach(
        (key) => updateData[key] === undefined && delete updateData[key]
      );

      await ApiService.updateMatch(id, updateData);
      return true;
    } catch (error) {
      console.error("Failed to update match:", error);
      return false;
    }
  },

  async deleteMatch(id) {
    try {
      await ApiService.deleteMatch(id);
      return true;
    } catch (error) {
      console.error("Failed to delete match:", error);
      return false;
    }
  },

  async getMatchById(id) {
    try {
      const response = await ApiService.getMatch(id);
      return this.normalizeMatch(response.data.match);
    } catch (error) {
      console.error("Failed to fetch match:", error);
      return null;
    }
  },

  async getUpcomingMatches() {
    try {
      const response = await ApiService.getMatches({ upcoming: "true" });
      return (response.data.matches || []).map((match) =>
        this.normalizeMatch(match)
      );
    } catch (error) {
      console.error("Failed to fetch upcoming matches:", error);
      return [];
    }
  },

  async getPastMatches() {
    try {
      const matches = await this.getMatches();
      const now = new Date();
      return matches.filter((match) => new Date(match.dateTime) <= now);
    } catch (error) {
      console.error("Failed to fetch past matches:", error);
      return [];
    }
  },

  async getMatchSeats(matchId) {
    try {
      const response = await ApiService.getMatchSeats(matchId);
      return response.data;
    } catch (error) {
      console.error("Failed to fetch match seats:", error);
      return null;
    }
  },

  // Normalize match data from backend to frontend format
  normalizeMatch(match) {
    if (!match) return null;

    return {
      ...match,
      id: match._id || match.id,
      stadiumId: match.stadium?._id || match.stadium,
      stadiumName: match.stadium?.name || "",
      stadiumCity: match.stadium?.city || "",
      stadiumRows: match.stadium?.rows || 0,
      stadiumSeatsPerRow: match.stadium?.seatsPerRow || 0,
      createdById: match.createdBy?._id || match.createdBy,
      createdByName:
        match.createdBy?.firstName && match.createdBy?.lastName
          ? `${match.createdBy.firstName} ${match.createdBy.lastName}`
          : "",
    };
  },

  // Helper method to get teams (for UI dropdowns)
  getTeams() {
    return [
      "Al Ahly",
      "Zamalek",
      "Pyramids FC",
      "Al Masry",
      "Ismaily",
      "Al Ittihad Alexandria",
      "ENPPI",
      "Ceramica Cleopatra",
      "Smouha",
      "Future FC",
      "El Gouna",
      "Pharco FC",
      "National Bank of Egypt SC",
      "ZED FC",
      "Modern Future",
      "Al Mokawloon",
      "Ghazl El Mahalla",
      "Tala'ea El Gaish",
    ];
  },

  // Helper method to get referees (for UI dropdowns)
  getReferees() {
    return [
      "Mohamed Maarouf",
      "Amin Omar",
      "Ibrahim Nour El Din",
      "Mahmoud El Banna",
      "Mohamed Adel",
      "Mahmoud Ashour",
      "Ahmed El Ghandour",
      "Mohamed Farouk",
    ];
  },

  // Helper method to get match status display text
  getStatusDisplay(status) {
    const statusMap = {
      scheduled: "Scheduled",
      ongoing: "Ongoing",
      completed: "Completed",
      cancelled: "Cancelled",
      upcoming: "Upcoming",
    };
    return statusMap[status] || status;
  },

  // Helper to format match title
  getMatchTitle(match) {
    if (!match) return "";
    return `${match.homeTeam} vs ${match.awayTeam}`;
  },

  // Helper to format date/time
  formatDateTime(dateTime) {
    if (!dateTime) return "";
    const date = new Date(dateTime);
    return date.toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  },
};
