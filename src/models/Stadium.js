const mongoose = require("mongoose");

const stadiumSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Stadium name is required"],
      unique: true,
      trim: true,
    },
    city: {
      type: String,
      required: [true, "City is required"],
      trim: true,
    },
    rows: {
      type: Number,
      required: [true, "Number of rows is required"],
      min: [1, "Rows must be at least 1"],
      max: [50, "Rows cannot exceed 50"],
    },
    seatsPerRow: {
      type: Number,
      required: [true, "Seats per row is required"],
      min: [1, "Seats per row must be at least 1"],
      max: [100, "Seats per row cannot exceed 100"],
    },
    totalSeats: {
      type: Number,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Calculate total seats before saving
stadiumSchema.pre("save", function (next) {
  this.totalSeats = this.rows * this.seatsPerRow;
  next();
});

// Virtual property for capacity
stadiumSchema.virtual("capacity").get(function () {
  return this.rows * this.seatsPerRow;
});

module.exports = mongoose.model("Stadium", stadiumSchema);
