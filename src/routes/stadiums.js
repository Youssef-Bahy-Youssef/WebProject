const express = require("express");
const router = express.Router();
const Stadium = require("../models/Stadium");
const { protect, authorize, optionalAuth } = require("../middleware/auth");

// @route   POST /api/stadiums
// @desc    Create a new stadium (F5)
// @access  Private/Manager
router.post("/", protect, authorize("manager", "admin"), async (req, res) => {
  try {
    const { name, city, rows, seatsPerRow } = req.body;

    // Check if stadium exists
    const stadiumExists = await Stadium.findOne({ name });

    if (stadiumExists) {
      return res.status(400).json({
        success: false,
        message: "Stadium with this name already exists",
      });
    }

    const stadium = await Stadium.create({
      name,
      city,
      rows,
      seatsPerRow,
      createdBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Stadium created successfully",
      data: {
        stadium,
      },
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// @route   GET /api/stadiums
// @desc    Get all stadiums
// @access  Public
router.get("/", optionalAuth, async (req, res) => {
  try {
    const stadiums = await Stadium.find()
      .populate("createdBy", "firstName lastName")
      .sort({ name: 1 });

    res.json({
      success: true,
      count: stadiums.length,
      data: {
        stadiums,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// @route   GET /api/stadiums/:id
// @desc    Get single stadium
// @access  Public
router.get("/:id", optionalAuth, async (req, res) => {
  try {
    const stadium = await Stadium.findById(req.params.id).populate(
      "createdBy",
      "firstName lastName"
    );

    if (!stadium) {
      return res.status(404).json({
        success: false,
        message: "Stadium not found",
      });
    }

    res.json({
      success: true,
      data: {
        stadium,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// @route   PUT /api/stadiums/:id
// @desc    Update stadium
// @access  Private/Manager
router.put("/:id", protect, authorize("manager", "admin"), async (req, res) => {
  try {
    const { name, city, rows, seatsPerRow } = req.body;

    let stadium = await Stadium.findById(req.params.id);

    if (!stadium) {
      return res.status(404).json({
        success: false,
        message: "Stadium not found",
      });
    }

    // Check if new name conflicts with existing stadium
    if (name && name !== stadium.name) {
      const nameExists = await Stadium.findOne({ name });
      if (nameExists) {
        return res.status(400).json({
          success: false,
          message: "Stadium with this name already exists",
        });
      }
    }

    stadium = await Stadium.findByIdAndUpdate(
      req.params.id,
      { name, city, rows, seatsPerRow },
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: "Stadium updated successfully",
      data: {
        stadium,
      },
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// @route   DELETE /api/stadiums/:id
// @desc    Delete stadium
// @access  Private/Admin
router.delete("/:id", protect, authorize("admin"), async (req, res) => {
  try {
    const stadium = await Stadium.findById(req.params.id);

    if (!stadium) {
      return res.status(404).json({
        success: false,
        message: "Stadium not found",
      });
    }

    await stadium.deleteOne();

    res.json({
      success: true,
      message: "Stadium deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

module.exports = router;
