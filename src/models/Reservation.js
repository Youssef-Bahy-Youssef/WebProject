const mongoose = require("mongoose");

const reservationSchema = new mongoose.Schema(
  {
    ticketNumber: {
      type: String,
      unique: true,
      // Remove 'required: true' since it will be auto-generated
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User is required"],
    },
    match: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Match",
      required: [true, "Match is required"],
    },
    seats: [
      {
        row: {
          type: Number,
          required: true,
        },
        seatNumber: {
          type: Number,
          required: true,
        },
      },
    ],
    creditCardNumber: {
      type: String,
      required: [true, "Credit card number is required"],
    },
    creditCardPin: {
      type: String,
      required: [true, "Credit card PIN is required"],
    },
    status: {
      type: String,
      enum: ["confirmed", "cancelled"],
      default: "confirmed",
    },
    totalPrice: {
      type: Number,
      required: true,
      default: 0,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    cancelledAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Generate unique ticket number before saving
reservationSchema.pre("save", async function (next) {
  if (!this.ticketNumber) {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    this.ticketNumber = `TKT-${timestamp}-${random}`;
  }
  next();
});

// Index for efficient queries
reservationSchema.index({ user: 1, match: 1 });
reservationSchema.index({ ticketNumber: 1 });
reservationSchema.index({ status: 1 });

// Method to check if reservation can be cancelled
reservationSchema.methods.canBeCancelled = function () {
  // Can only cancel if status is confirmed
  if (this.status !== "confirmed") {
    return false;
  }

  // Must be populated with match data
  if (!this.match || !this.match.dateTime) {
    return false;
  }

  const matchDate = new Date(this.match.dateTime);
  const now = new Date();
  const threeDaysInMs = 3 * 24 * 60 * 60 * 1000;

  // Check if match is more than 3 days away
  return matchDate - now > threeDaysInMs;
};

module.exports = mongoose.model("Reservation", reservationSchema);
