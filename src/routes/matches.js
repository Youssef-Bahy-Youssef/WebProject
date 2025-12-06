const express = require("express");
const router = express.Router();
const Match = require("../models/Match");
const Stadium = require("../models/Stadium");
const Reservation = require("../models/Reservation");
const { protect, authorize, optionalAuth } = require("../middleware/auth");

// @route   POST /api/matches
// @desc    Create a new match (F3)
// @access  Private/Manager
router.post("/", protect, authorize("manager", "admin"), async (req, res) => {
  try {
    const {
      homeTeam,
      awayTeam,
      stadium,
      dateTime,
      mainReferee,
      linesman1,
      linesman2,
    } = req.body;

    // Validate teams are different
    if (homeTeam === awayTeam) {
      return res.status(400).json({
        success: false,
        message: "Home team and away team cannot be the same",
      });
    }

    // Verify stadium exists
    const stadiumExists = await Stadium.findById(stadium);
    if (!stadiumExists) {
      return res.status(404).json({
        success: false,
        message: "Stadium not found",
      });
    }

    // Check for scheduling conflicts at the same stadium
    const conflictingMatch = await Match.findOne({
      stadium,
      dateTime: {
        $gte: new Date(new Date(dateTime).getTime() - 3 * 60 * 60 * 1000), // 3 hours before
        $lte: new Date(new Date(dateTime).getTime() + 3 * 60 * 60 * 1000), // 3 hours after
      },
      status: { $ne: "cancelled" },
    });

    if (conflictingMatch) {
      return res.status(400).json({
        success: false,
        message: "Stadium is already booked for another match at this time",
      });
    }

    const match = await Match.create({
      homeTeam,
      awayTeam,
      stadium,
      dateTime,
      mainReferee,
      linesman1,
      linesman2,
      createdBy: req.user._id,
    });

    const populatedMatch = await Match.findById(match._id)
      .populate("stadium")
      .populate("createdBy", "firstName lastName");

    res.status(201).json({
      success: true,
      message: "Match created successfully",
      data: {
        match: populatedMatch,
      },
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// @route   GET /api/matches
// @desc    Get all matches (F6, F9, F14)
// @access  Public
router.get("/", optionalAuth, async (req, res) => {
  try {
    const { status, upcoming, team } = req.query;

    let query = {};

    // Filter by status
    if (status) {
      query.status = status;
    }

    // Filter upcoming matches
    if (upcoming === "true") {
      query.dateTime = { $gte: new Date() };
    }

    // Filter by team
    if (team) {
      query.$or = [
        { homeTeam: { $regex: team, $options: "i" } },
        { awayTeam: { $regex: team, $options: "i" } },
      ];
    }

    const matches = await Match.find(query)
      .populate("stadium")
      .populate("createdBy", "firstName lastName")
      .sort({ dateTime: 1 });

    res.json({
      success: true,
      count: matches.length,
      data: {
        matches,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// @route   GET /api/matches/:id
// @desc    Get single match with seat availability
// @access  Public
router.get("/:id", optionalAuth, async (req, res) => {
  try {
    const match = await Match.findById(req.params.id)
      .populate("stadium")
      .populate("createdBy", "firstName lastName");

    if (!match) {
      return res.status(404).json({
        success: false,
        message: "Match not found",
      });
    }

    res.json({
      success: true,
      data: {
        match,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// @route   GET /api/matches/:id/seats
// @desc    Get seat availability for a match (F7)
// @access  Public
router.get("/:id/seats", optionalAuth, async (req, res) => {
  try {
    const match = await Match.findById(req.params.id).populate("stadium");

    if (!match) {
      return res.status(404).json({
        success: false,
        message: "Match not found",
      });
    }

    // Get all confirmed reservations for this match
    const reservations = await Reservation.find({
      match: match._id,
      status: "confirmed",
    });

    // Create seat map
    const reservedSeats = new Set();
    reservations.forEach((reservation) => {
      reservation.seats.forEach((seat) => {
        reservedSeats.add(`${seat.row}-${seat.seatNumber}`);
      });
    });

    // Generate seat availability
    const seatMap = [];
    for (let row = 1; row <= match.stadium.rows; row++) {
      const rowSeats = [];
      for (let seat = 1; seat <= match.stadium.seatsPerRow; seat++) {
        const seatKey = `${row}-${seat}`;
        rowSeats.push({
          row,
          seatNumber: seat,
          status: reservedSeats.has(seatKey) ? "reserved" : "vacant",
        });
      }
      seatMap.push(rowSeats);
    }

    const totalSeats = match.stadium.rows * match.stadium.seatsPerRow;
    const reservedCount = reservedSeats.size;
    const vacantCount = totalSeats - reservedCount;

    res.json({
      success: true,
      data: {
        match,
        seatMap,
        statistics: {
          totalSeats,
          reservedSeats: reservedCount,
          vacantSeats: vacantCount,
          occupancyRate: ((reservedCount / totalSeats) * 100).toFixed(2),
        },
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// @route   PUT /api/matches/:id
// @desc    Update match details (F4)
// @access  Private/Manager
router.put("/:id", protect, authorize("manager", "admin"), async (req, res) => {
  try {
    const {
      homeTeam,
      awayTeam,
      stadium,
      dateTime,
      mainReferee,
      linesman1,
      linesman2,
      status,
    } = req.body;

    let match = await Match.findById(req.params.id);

    if (!match) {
      return res.status(404).json({
        success: false,
        message: "Match not found",
      });
    }

    // Validate teams are different
    const newHomeTeam = homeTeam || match.homeTeam;
    const newAwayTeam = awayTeam || match.awayTeam;

    if (newHomeTeam === newAwayTeam) {
      return res.status(400).json({
        success: false,
        message: "Home team and away team cannot be the same",
      });
    }

    // If stadium is being changed, verify it exists
    if (stadium && stadium !== match.stadium.toString()) {
      const stadiumExists = await Stadium.findById(stadium);
      if (!stadiumExists) {
        return res.status(404).json({
          success: false,
          message: "Stadium not found",
        });
      }
    }

    match = await Match.findByIdAndUpdate(
      req.params.id,
      {
        homeTeam: newHomeTeam,
        awayTeam: newAwayTeam,
        stadium: stadium || match.stadium,
        dateTime: dateTime || match.dateTime,
        mainReferee: mainReferee || match.mainReferee,
        linesman1: linesman1 || match.linesman1,
        linesman2: linesman2 || match.linesman2,
        status: status || match.status,
      },
      { new: true, runValidators: true }
    )
      .populate("stadium")
      .populate("createdBy", "firstName lastName");

    res.json({
      success: true,
      message: "Match updated successfully",
      data: {
        match,
      },
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// @route   DELETE /api/matches/:id
// @desc    Delete match
// @access  Private/Admin
router.delete("/:id", protect, authorize("admin"), async (req, res) => {
  try {
    const match = await Match.findById(req.params.id);

    if (!match) {
      return res.status(404).json({
        success: false,
        message: "Match not found",
      });
    }

    // Check if there are any reservations
    const reservationCount = await Reservation.countDocuments({
      match: match._id,
      status: "confirmed",
    });

    if (reservationCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete match with ${reservationCount} active reservations. Cancel match instead.`,
      });
    }

    await match.deleteOne();

    res.json({
      success: true,
      message: "Match deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

module.exports = router;
