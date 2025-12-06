const express = require("express");
const router = express.Router();
const Reservation = require("../models/Reservation");
const Match = require("../models/Match");
const { protect, authorize } = require("../middleware/auth");

// @route   POST /api/reservations
// @desc    Create a new reservation (F10)
// @access  Private/Fan
router.post("/", protect, authorize("fan"), async (req, res) => {
  try {
    const { matchId, seats, creditCardNumber, creditCardPin } = req.body;

    // Validate input
    if (!matchId || !seats || !Array.isArray(seats) || seats.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Match ID and seats are required",
      });
    }

    if (!creditCardNumber || !creditCardPin) {
      return res.status(400).json({
        success: false,
        message: "Credit card information is required",
      });
    }

    // Find match and populate stadium
    const match = await Match.findById(matchId).populate("stadium");

    if (!match) {
      return res.status(404).json({
        success: false,
        message: "Match not found",
      });
    }

    // Check if match is in the future
    if (new Date(match.dateTime) <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "Cannot reserve seats for past matches",
      });
    }

    // Check if match is cancelled
    if (match.status === "cancelled") {
      return res.status(400).json({
        success: false,
        message: "Cannot reserve seats for cancelled matches",
      });
    }

    // Check for reservation conflicts with this user for overlapping matches
    const userReservations = await Reservation.find({
      user: req.user._id,
      status: "confirmed",
    }).populate("match");

    for (const reservation of userReservations) {
      const reservedMatchTime = new Date(reservation.match.dateTime);
      const newMatchTime = new Date(match.dateTime);
      const timeDiff = Math.abs(reservedMatchTime - newMatchTime);
      const hoursDiff = timeDiff / (1000 * 60 * 60);

      // Check if matches clash (within 3 hours of each other)
      if (hoursDiff < 3) {
        return res.status(400).json({
          success: false,
          message: `You already have a reservation for ${
            reservation.match.homeTeam
          } vs ${
            reservation.match.awayTeam
          } at ${reservedMatchTime.toLocaleString()}, which conflicts with this match`,
        });
      }
    }

    // Validate seat positions
    for (const seat of seats) {
      if (seat.row < 1 || seat.row > match.stadium.rows) {
        return res.status(400).json({
          success: false,
          message: `Invalid row number: ${seat.row}`,
        });
      }
      if (seat.seatNumber < 1 || seat.seatNumber > match.stadium.seatsPerRow) {
        return res.status(400).json({
          success: false,
          message: `Invalid seat number: ${seat.seatNumber}`,
        });
      }
    }

    // Check if seats are available (using transaction-like approach)
    const existingReservations = await Reservation.find({
      match: matchId,
      status: "confirmed",
    });

    const reservedSeats = new Set();
    existingReservations.forEach((reservation) => {
      reservation.seats.forEach((seat) => {
        reservedSeats.add(`${seat.row}-${seat.seatNumber}`);
      });
    });

    // Check if any requested seat is already reserved
    for (const seat of seats) {
      const seatKey = `${seat.row}-${seat.seatNumber}`;
      if (reservedSeats.has(seatKey)) {
        return res.status(400).json({
          success: false,
          message: `Seat at row ${seat.row}, seat ${seat.seatNumber} is already reserved`,
        });
      }
    }

    // Calculate total price (simplified - could be more complex)
    const pricePerSeat = 100; // EGP
    const totalPrice = seats.length * pricePerSeat;

    // Create reservation
    const reservation = await Reservation.create({
      user: req.user._id,
      match: matchId,
      seats,
      creditCardNumber: creditCardNumber.slice(-4), // Store only last 4 digits
      creditCardPin: "****", // Don't store actual PIN
      totalPrice,
      status: "confirmed",
    });

    const populatedReservation = await Reservation.findById(reservation._id)
      .populate("user", "firstName lastName email")
      .populate({
        path: "match",
        populate: { path: "stadium" },
      });

    res.status(201).json({
      success: true,
      message: "Reservation created successfully",
      data: {
        reservation: populatedReservation,
      },
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// @route   GET /api/reservations
// @desc    Get user's reservations
// @access  Private/Fan
router.get("/", protect, async (req, res) => {
  try {
    const { status } = req.query;

    let query = { user: req.user._id };

    if (status) {
      query.status = status;
    }

    const reservations = await Reservation.find(query)
      .populate({
        path: "match",
        populate: { path: "stadium" },
      })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: reservations.length,
      data: {
        reservations,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// @route   GET /api/reservations/:id
// @desc    Get single reservation
// @access  Private
router.get("/:id", protect, async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id)
      .populate("user", "firstName lastName email")
      .populate({
        path: "match",
        populate: { path: "stadium" },
      });

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: "Reservation not found",
      });
    }

    // Check authorization
    if (
      reservation.user._id.toString() !== req.user._id.toString() &&
      req.user.role !== "admin" &&
      req.user.role !== "manager"
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to access this reservation",
      });
    }

    res.json({
      success: true,
      data: {
        reservation,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// @route   DELETE /api/reservations/:id
// @desc    Cancel a reservation (F11)
// @access  Private/Fan
router.delete("/:id", protect, authorize("fan"), async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id).populate(
      "match"
    );

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: "Reservation not found",
      });
    }

    // Check if user owns this reservation
    if (reservation.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to cancel this reservation",
      });
    }

    // Check if reservation is already cancelled
    if (reservation.status === "cancelled") {
      return res.status(400).json({
        success: false,
        message: "Reservation is already cancelled",
      });
    }

    // Check if cancellation is allowed (3 days before match)
    if (!reservation.canBeCancelled()) {
      return res.status(400).json({
        success: false,
        message:
          "Reservations can only be cancelled at least 3 days before the match",
      });
    }

    reservation.status = "cancelled";
    reservation.cancelledAt = new Date();
    await reservation.save();

    res.json({
      success: true,
      message: "Reservation cancelled successfully",
      data: {
        reservation,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// @route   GET /api/reservations/match/:matchId
// @desc    Get all reservations for a match (Manager/Admin only)
// @access  Private/Manager/Admin
router.get(
  "/match/:matchId",
  protect,
  authorize("manager", "admin"),
  async (req, res) => {
    try {
      const reservations = await Reservation.find({
        match: req.params.matchId,
        status: "confirmed",
      })
        .populate("user", "firstName lastName email")
        .sort({ createdAt: -1 });

      res.json({
        success: true,
        count: reservations.length,
        data: {
          reservations,
        },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
);

module.exports = router;
