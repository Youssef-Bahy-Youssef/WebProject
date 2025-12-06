const mongoose = require("mongoose");

const matchSchema = new mongoose.Schema(
  {
    homeTeam: {
      type: String,
      required: [true, "Home team is required"],
      trim: true,
    },
    awayTeam: {
      type: String,
      required: [true, "Away team is required"],
      trim: true,
    },
    stadium: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Stadium",
      required: [true, "Stadium is required"],
    },
    dateTime: {
      type: Date,
      required: [true, "Match date and time is required"],
    },
    mainReferee: {
      type: String,
      required: [true, "Main referee is required"],
      trim: true,
    },
    linesman1: {
      type: String,
      required: [true, "First linesman is required"],
      trim: true,
    },
    linesman2: {
      type: String,
      required: [true, "Second linesman is required"],
      trim: true,
    },
    status: {
      type: String,
      enum: ["scheduled", "ongoing", "completed", "cancelled"],
      default: "scheduled",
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

// Validation: Home team and away team cannot be the same
matchSchema.pre("save", function (next) {
  if (this.homeTeam === this.awayTeam) {
    next(new Error("Home team and away team cannot be the same"));
  } else {
    next();
  }
});

// Index for efficient queries
matchSchema.index({ dateTime: 1, stadium: 1 });
matchSchema.index({ homeTeam: 1, awayTeam: 1 });

// Virtual for match title
matchSchema.virtual("matchTitle").get(function () {
  return `${this.homeTeam} vs ${this.awayTeam}`;
});

module.exports = mongoose.model("Match", matchSchema);
