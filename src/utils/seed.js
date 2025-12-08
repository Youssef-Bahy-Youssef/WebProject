const mongoose = require("mongoose");
const dotenv = require("dotenv");
const User = require("../models/User");
const Stadium = require("../models/Stadium");
const Match = require("../models/Match");
const Reservation = require("../models/Reservation");

dotenv.config();

const teams = [
  "Al Ahly",
  "Zamalek",
  "Pyramids",
  "Al Masry",
  "Smouha",
  "Ismaily",
  "Al Mokawloon",
  "ENPPI",
  "Ceramica Cleopatra",
  "National Bank",
  "Pharco",
  "Ghazl El Mahalla",
  "Aswan",
  "Haras El Hodoud",
  "El Gouna",
  "Wadi Degla",
  "Talaea El Gaish",
  "El Entag El Harby",
];

const referees = [
  "Ahmed El-Ghandour",
  "Mohamed Maarouf",
  "Mahmoud El-Banna",
  "Amin Omar",
  "Ibrahim Nour El-Din",
  "Gehad Grisha",
  "Mohamed Adel",
  "Mahmoud Bassiouny",
];

const seedDatabase = async () => {
  try {
    await mongoose.connect(
      process.env.MONGODB_URI ||
        "mongodb+srv://youssefbahy2022:OsBa!19496@cluster0.dukhj6g.mongodb.net/egyptian_premier_league?appName=Cluster0"
    );

    console.log("Connected to MongoDB");

    // Clear existing data
    await User.deleteMany({});
    await Stadium.deleteMany({});
    await Match.deleteMany({});

    console.log("Cleared existing data");

    // Create Admin User
    const admin = await User.create({
      username: "admin",
      password: "admin123",
      firstName: "System",
      lastName: "Administrator",
      birthDate: "1980-01-01",
      gender: "male",
      city: "Cairo",
      email: "admin@epl.com",
      role: "admin",
      status: "active",
    });

    console.log("Created admin user");

    // Create Manager User
    const manager = await User.create({
      username: "manager1",
      password: "manager123",
      firstName: "Ahmed",
      lastName: "Hassan",
      birthDate: "1985-05-15",
      gender: "male",
      city: "Cairo",
      email: "manager@epl.com",
      role: "manager",
      status: "active",
    });

    console.log("Created manager user");

    // Create Fan Users
    const fan1 = await User.create({
      username: "fan1",
      password: "fan123",
      firstName: "Mohamed",
      lastName: "Ali",
      birthDate: "1995-03-20",
      gender: "male",
      city: "Cairo",
      address: "123 Main Street",
      email: "fan1@example.com",
      role: "fan",
      status: "active",
    });

    const fan2 = await User.create({
      username: "fan2",
      password: "fan123",
      firstName: "Sara",
      lastName: "Ahmed",
      birthDate: "1998-07-10",
      gender: "female",
      city: "Alexandria",
      email: "fan2@example.com",
      role: "fan",
      status: "active",
    });

    console.log("Created fan users");

    // Create Stadiums
    const stadium1 = await Stadium.create({
      name: "Cairo International Stadium",
      city: "Cairo",
      rows: 10,
      seatsPerRow: 20,
      createdBy: manager._id,
    });

    const stadium2 = await Stadium.create({
      name: "Borg El Arab Stadium",
      city: "Alexandria",
      rows: 12,
      seatsPerRow: 25,
      createdBy: manager._id,
    });

    const stadium3 = await Stadium.create({
      name: "Arab Contractors Stadium",
      city: "Cairo",
      rows: 8,
      seatsPerRow: 15,
      createdBy: manager._id,
    });

    console.log("Created stadiums");

    // Create Future Matches
    const now = new Date();

    const matches = [
      {
        homeTeam: teams[0],
        awayTeam: teams[1],
        stadium: stadium1._id,
        dateTime: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
        mainReferee: referees[0],
        linesman1: referees[1],
        linesman2: referees[2],
        createdBy: manager._id,
      },
      {
        homeTeam: teams[2],
        awayTeam: teams[3],
        stadium: stadium2._id,
        dateTime: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        mainReferee: referees[3],
        linesman1: referees[4],
        linesman2: referees[5],
        createdBy: manager._id,
      },
      {
        homeTeam: teams[4],
        awayTeam: teams[5],
        stadium: stadium3._id,
        dateTime: new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000), // 10 days from now
        mainReferee: referees[6],
        linesman1: referees[7],
        linesman2: referees[0],
        createdBy: manager._id,
      },
      {
        homeTeam: teams[1],
        awayTeam: teams[2],
        stadium: stadium1._id,
        dateTime: new Date(now.getTime() + 12 * 24 * 60 * 60 * 1000), // 12 days from now
        mainReferee: referees[1],
        linesman1: referees[2],
        linesman2: referees[3],
        createdBy: manager._id,
      },
      {
        homeTeam: teams[6],
        awayTeam: teams[7],
        stadium: stadium2._id,
        dateTime: new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
        mainReferee: referees[4],
        linesman1: referees[5],
        linesman2: referees[6],
        createdBy: manager._id,
      },
    ];

    await Match.insertMany(matches);

    console.log("Created matches");

    // Create Reservations (Example)
    const reservations = [
      {
        user: fan1._id,
        match: matches[0]._id, // First match
        seats: [
          { row: 1, seatNumber: 5 },
          { row: 1, seatNumber: 6 },
        ],
        creditCardNumber: "1234567890123456",
        creditCardPin: "1234",
        totalPrice: 200, // Example price
      },
      {
        user: fan2._id,
        match: matches[1]._id, // Second match
        seats: [{ row: 3, seatNumber: 10 }],
        creditCardNumber: "9876543210987654",
        creditCardPin: "5678",
        totalPrice: 100,
      },
    ];

    await Reservation.insertMany(reservations);

    console.log("Created reservations");

    console.log("\n=== Seed Data Summary ===");
    console.log("Admin User:");
    console.log("  Username: admin");
    console.log("  Password: admin123");
    console.log("\nManager User:");
    console.log("  Username: manager1");
    console.log("  Password: manager123");
    console.log("\nFan Users:");
    console.log("  Username: fan1, Password: fan123");
    console.log("  Username: fan2, Password: fan123");
    console.log(`\nStadiums: ${3}`);
    console.log(`Matches: ${matches.length}`);
    console.log("========================\n");

    process.exit(0);
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  }
};

seedDatabase();
