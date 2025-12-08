// Reservation Data Management - API Integration
const ReservationData = {
  async createReservation(reservationData) {
    try {
      const response = await ApiService.createReservation({
        matchId: reservationData.matchId,
        seats: reservationData.seats,
        creditCardNumber:
          reservationData.cardNumber || reservationData.creditCardNumber,
        creditCardPin:
          reservationData.pin || reservationData.creditCardPin || "1234",
      });

      const reservation = response.data.reservation;
      return this.normalizeReservation(reservation);
    } catch (error) {
      console.error("Failed to create reservation:", error);
      throw error;
    }
  },

  async cancelReservation(reservationId) {
    try {
      await ApiService.cancelReservation(reservationId);
      return true;
    } catch (error) {
      console.error("Failed to cancel reservation:", error);
      return false;
    }
  },

  async getUserReservations(userId) {
    try {
      const response = await ApiService.getMyReservations();
      return (response.data.reservations || []).map((r) =>
        this.normalizeReservation(r)
      );
    } catch (error) {
      console.error("Failed to fetch user reservations:", error);
      return [];
    }
  },

  async getMatchReservations(matchId) {
    try {
      const response = await ApiService.getMatchReservations(matchId);
      return (response.data.reservations || []).map((r) =>
        this.normalizeReservation(r)
      );
    } catch (error) {
      console.error("Failed to fetch match reservations:", error);
      return [];
    }
  },

  async getReservations() {
    try {
      const response = await ApiService.getMyReservations();
      return (response.data.reservations || []).map((r) =>
        this.normalizeReservation(r)
      );
    } catch (error) {
      console.error("Failed to fetch reservations:", error);
      return [];
    }
  },

  async getReservationById(reservationId) {
    try {
      const response = await ApiService.getReservation(reservationId);
      return this.normalizeReservation(response.data.reservation);
    } catch (error) {
      console.error("Failed to fetch reservation:", error);
      return null;
    }
  },

  // Normalize reservation data from backend to frontend format
  normalizeReservation(reservation) {
    if (!reservation) return null;

    return {
      ...reservation,
      // Core fields
      id: reservation.ticketNumber || reservation._id || reservation.id,
      ticketNumber: reservation.ticketNumber,

      // User information
      userId: reservation.user?._id || reservation.user,
      userName:
        reservation.user?.firstName && reservation.user?.lastName
          ? `${reservation.user.firstName} ${reservation.user.lastName}`
          : "",
      userEmail: reservation.user?.email || "",

      // Match information
      matchId: reservation.match?._id || reservation.match,
      matchDateTime: reservation.match?.dateTime,
      matchTitle:
        reservation.match?.homeTeam && reservation.match?.awayTeam
          ? `${reservation.match.homeTeam} vs ${reservation.match.awayTeam}`
          : "",
      homeTeam: reservation.match?.homeTeam || "",
      awayTeam: reservation.match?.awayTeam || "",

      // Stadium information
      stadiumName: reservation.match?.stadium?.name || "",
      stadiumCity: reservation.match?.stadium?.city || "",

      // Seats information
      seats: reservation.seats || [],
      seatCount: reservation.seats?.length || 0,

      // Financial information
      totalAmount: reservation.totalPrice,
      totalPrice: reservation.totalPrice,

      // Card information (last 4 digits only)
      creditCardLastFour: reservation.creditCardNumber,

      // Status information
      status: reservation.status,
      createdAt: reservation.createdAt,
      cancelledAt: reservation.cancelledAt,

      // Timestamps
      updatedAt: reservation.updatedAt,
    };
  },

  // Check if a reservation can be cancelled (3 days before match)
  canBeCancelled(reservation) {
    if (!reservation) return false;

    // Can only cancel if status is confirmed
    if (reservation.status !== "confirmed") {
      return false;
    }

    // Must have match date
    if (!reservation.matchDateTime && !reservation.match?.dateTime) {
      return false;
    }

    const matchDate = new Date(
      reservation.matchDateTime || reservation.match.dateTime
    );
    const now = new Date();
    const threeDaysInMs = 3 * 24 * 60 * 60 * 1000;

    // Check if match is more than 3 days away
    return matchDate - now > threeDaysInMs;
  },

  // Calculate days until match
  getDaysUntilMatch(reservation) {
    if (!reservation || !reservation.matchDateTime) return null;

    const matchDate = new Date(reservation.matchDateTime);
    const now = new Date();
    const diffTime = matchDate - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    return diffDays;
  },

  // Format seat list for display
  formatSeats(seats) {
    if (!seats || !Array.isArray(seats) || seats.length === 0) {
      return "No seats";
    }

    return seats
      .map((seat) => `Row ${seat.row}, Seat ${seat.seatNumber}`)
      .join(", ");
  },

  // Format seat list for compact display
  formatSeatsCompact(seats) {
    if (!seats || !Array.isArray(seats) || seats.length === 0) {
      return "No seats";
    }

    if (seats.length === 1) {
      return `R${seats[0].row}S${seats[0].seatNumber}`;
    }

    return `${seats.length} seats`;
  },

  // Validate reservation data before submission
  validateReservationData(reservationData) {
    const errors = [];

    if (!reservationData.matchId) {
      errors.push("Match ID is required");
    }

    if (
      !reservationData.seats ||
      !Array.isArray(reservationData.seats) ||
      reservationData.seats.length === 0
    ) {
      errors.push("At least one seat must be selected");
    }

    if (reservationData.seats) {
      reservationData.seats.forEach((seat, index) => {
        if (!seat.row || seat.row < 1) {
          errors.push(`Invalid row number for seat ${index + 1}`);
        }
        if (!seat.seatNumber || seat.seatNumber < 1) {
          errors.push(`Invalid seat number for seat ${index + 1}`);
        }
      });
    }

    if (!reservationData.cardNumber && !reservationData.creditCardNumber) {
      errors.push("Credit card number is required");
    }

    if (!reservationData.pin && !reservationData.creditCardPin) {
      errors.push("Credit card PIN is required");
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  },

  // Get reservation status display text
  getStatusDisplay(status) {
    const statusMap = {
      confirmed: "Confirmed",
      cancelled: "Cancelled",
    };
    return statusMap[status] || status;
  },

  // Get reservation status color
  getStatusColor(status) {
    const colorMap = {
      confirmed: "success",
      cancelled: "danger",
    };
    return colorMap[status] || "secondary";
  },

  // Format price for display
  formatPrice(price) {
    if (!price && price !== 0) return "N/A";
    return `${price.toLocaleString()} EGP`;
  },

  // Format date for display
  formatDate(dateString) {
    if (!dateString) return "N/A";

    const date = new Date(dateString);
    return date.toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  },

  // Format ticket number for display
  formatTicketNumber(ticketNumber) {
    if (!ticketNumber) return "N/A";
    return ticketNumber;
  },

  // Check if match has already occurred
  isMatchPast(reservation) {
    if (!reservation || !reservation.matchDateTime) return false;

    const matchDate = new Date(reservation.matchDateTime);
    const now = new Date();

    return matchDate < now;
  },

  // Get cancellation deadline
  getCancellationDeadline(reservation) {
    if (!reservation || !reservation.matchDateTime) return null;

    const matchDate = new Date(reservation.matchDateTime);
    const deadline = new Date(matchDate.getTime() - 3 * 24 * 60 * 60 * 1000);

    return deadline;
  },

  // Format cancellation deadline
  formatCancellationDeadline(reservation) {
    const deadline = this.getCancellationDeadline(reservation);
    if (!deadline) return "N/A";

    return this.formatDate(deadline);
  },
};
