// Stadium Data Management - API Integration
const StadiumData = {
  async getStadiums() {
    try {
      const response = await ApiService.getStadiums();
      return (response.data.stadiums || []).map((stadium) =>
        this.normalizeStadium(stadium)
      );
    } catch (error) {
      console.error("Failed to fetch stadiums:", error);
      return [];
    }
  },

  async createStadium(stadiumData) {
    try {
      const response = await ApiService.createStadium({
        name: stadiumData.name,
        city: stadiumData.city,
        rows: stadiumData.rows,
        seatsPerRow: stadiumData.seatsPerRow,
      });
      return this.normalizeStadium(response.data.stadium);
    } catch (error) {
      console.error("Failed to create stadium:", error);
      throw error;
    }
  },

  async updateStadium(id, updates) {
    try {
      const updateData = {
        name: updates.name,
        city: updates.city,
        rows: updates.rows,
        seatsPerRow: updates.seatsPerRow,
      };

      // Remove undefined values
      Object.keys(updateData).forEach(
        (key) => updateData[key] === undefined && delete updateData[key]
      );

      const response = await ApiService.updateStadium(id, updateData);
      return this.normalizeStadium(response.data.stadium);
    } catch (error) {
      console.error("Failed to update stadium:", error);
      throw error;
    }
  },

  async deleteStadium(id) {
    try {
      await ApiService.deleteStadium(id);
      return true;
    } catch (error) {
      console.error("Failed to delete stadium:", error);
      return false;
    }
  },

  async getStadiumById(id) {
    try {
      const response = await ApiService.getStadium(id);
      return this.normalizeStadium(response.data.stadium);
    } catch (error) {
      console.error("Failed to fetch stadium:", error);
      return null;
    }
  },

  // Normalize stadium data from backend to frontend format
  normalizeStadium(stadium) {
    if (!stadium) return null;

    return {
      ...stadium,
      id: stadium._id || stadium.id,
      totalSeats: stadium.totalSeats || stadium.rows * stadium.seatsPerRow,
      capacity: stadium.capacity || stadium.rows * stadium.seatsPerRow,
      createdById: stadium.createdBy?._id || stadium.createdBy,
      createdByName:
        stadium.createdBy?.firstName && stadium.createdBy?.lastName
          ? `${stadium.createdBy.firstName} ${stadium.createdBy.lastName}`
          : "",
    };
  },

  // Generate seat layout for visualization (client-side only)
  generateSeatLayout(rows, seatsPerRow) {
    const layout = [];
    for (let row = 1; row <= rows; row++) {
      const rowSeats = [];
      for (let seat = 1; seat <= seatsPerRow; seat++) {
        rowSeats.push({
          row: row,
          seat: seat,
          seatNumber: seat,
          status: "vacant",
          reservedBy: null,
        });
      }
      layout.push(rowSeats);
    }
    return layout;
  },

  // Get seat status for a match (uses API)
  async getSeatStatus(matchId, stadiumId) {
    try {
      const response = await ApiService.getMatchSeats(matchId);
      if (response && response.data && response.data.seatMap) {
        return response.data.seatMap;
      }

      // Fallback: generate empty seat layout if API doesn't return seat map
      const stadium = await this.getStadiumById(stadiumId);
      if (stadium) {
        return this.generateSeatLayout(stadium.rows, stadium.seatsPerRow);
      }
      return null;
    } catch (error) {
      console.error("Failed to get seat status:", error);
      // Fallback: try to generate layout from stadium data
      try {
        const stadium = await this.getStadiumById(stadiumId);
        if (stadium) {
          return this.generateSeatLayout(stadium.rows, stadium.seatsPerRow);
        }
      } catch (err) {
        console.error("Failed to generate seat layout:", err);
      }
      return null;
    }
  },

  // Get match seat statistics
  async getMatchSeatStatistics(matchId) {
    try {
      const response = await ApiService.getMatchSeats(matchId);
      if (response && response.data && response.data.statistics) {
        return response.data.statistics;
      }
      return {
        totalSeats: 0,
        reservedSeats: 0,
        vacantSeats: 0,
        occupancyRate: "0.00",
      };
    } catch (error) {
      console.error("Failed to get match statistics:", error);
      return null;
    }
  },

  // Helper: Check if a specific seat is available
  isSeatAvailable(seatMap, row, seatNumber) {
    if (!seatMap || !Array.isArray(seatMap)) return false;
    if (!seatMap[row - 1]) return false;

    const seat = seatMap[row - 1].find((s) => s.seatNumber === seatNumber);
    return seat && seat.status === "vacant";
  },

  // Helper: Get available seats count
  getAvailableSeatsCount(seatMap) {
    if (!seatMap || !Array.isArray(seatMap)) return 0;

    let count = 0;
    seatMap.forEach((row) => {
      if (Array.isArray(row)) {
        count += row.filter((seat) => seat.status === "vacant").length;
      }
    });
    return count;
  },

  // Helper: Get reserved seats count
  getReservedSeatsCount(seatMap) {
    if (!seatMap || !Array.isArray(seatMap)) return 0;

    let count = 0;
    seatMap.forEach((row) => {
      if (Array.isArray(row)) {
        count += row.filter((seat) => seat.status === "reserved").length;
      }
    });
    return count;
  },

  // Helper: Validate stadium data
  validateStadiumData(stadiumData) {
    const errors = [];

    if (!stadiumData.name || stadiumData.name.trim() === "") {
      errors.push("Stadium name is required");
    }

    if (!stadiumData.city || stadiumData.city.trim() === "") {
      errors.push("City is required");
    }

    if (!stadiumData.rows || stadiumData.rows < 1) {
      errors.push("Number of rows must be at least 1");
    }

    if (stadiumData.rows > 50) {
      errors.push("Number of rows cannot exceed 50");
    }

    if (!stadiumData.seatsPerRow || stadiumData.seatsPerRow < 1) {
      errors.push("Seats per row must be at least 1");
    }

    if (stadiumData.seatsPerRow > 100) {
      errors.push("Seats per row cannot exceed 100");
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  },

  // Helper: Get popular Egyptian cities for dropdown
  getEgyptianCities() {
    return [
      "Cairo",
      "Alexandria",
      "Giza",
      "Shubra El Kheima",
      "Port Said",
      "Suez",
      "Luxor",
      "Mansoura",
      "El Mahalla El Kubra",
      "Tanta",
      "Asyut",
      "Ismailia",
      "Faiyum",
      "Zagazig",
      "Aswan",
      "Damietta",
      "Damanhur",
      "Minya",
      "Beni Suef",
      "Qena",
      "Sohag",
      "Hurghada",
      "6th of October City",
      "Shibin El Kom",
      "Banha",
      "Kafr El Sheikh",
      "Arish",
      "Mallawi",
    ].sort();
  },

  // Helper: Format stadium info for display
  formatStadiumInfo(stadium) {
    if (!stadium) return "";

    const capacity =
      stadium.totalSeats ||
      stadium.capacity ||
      stadium.rows * stadium.seatsPerRow;
    return `${stadium.name} (${
      stadium.city
    }) - Capacity: ${capacity.toLocaleString()} seats`;
  },

  // Helper: Calculate total capacity
  calculateCapacity(rows, seatsPerRow) {
    return rows * seatsPerRow;
  },
};
