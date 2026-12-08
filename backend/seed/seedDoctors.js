const path = require("path");
const mongoose = require("mongoose");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

const connectDB = require("../config/db");
const Doctor = require("../models/Doctor");

const SEED_DOCTORS = [
  {
    name: "Dr. Aarti Patel",
    specialization: "General Medicine",
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: "Dr. Rohan Mehta",
    specialization: "Cardiology",
    consultationFee: 1000,
    isAvailable: true,
  },
  {
    name: "Dr. Neha Shah",
    specialization: "Dermatology",
    consultationFee: 700,
    isAvailable: false,
  },
];

async function seedDoctors() {
  try {
    await connectDB();

    let insertedCount = 0;
    for (const doc of SEED_DOCTORS) {
      const result = await Doctor.updateOne(
        { name: doc.name, specialization: doc.specialization },
        { $setOnInsert: doc },
        { upsert: true }
      );
      if (result.upsertedCount > 0) {
        insertedCount += 1;
      }
    }

    const totalDoctors = await Doctor.countDocuments();
    const unavailableCount = await Doctor.countDocuments({ isAvailable: false });
    console.log(
      `Seeding complete. Newly inserted: ${insertedCount}, Total doctors: ${totalDoctors}, Unavailable doctors: ${unavailableCount}`
    );
  } catch (error) {
    console.error(`Seeding failed: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
    console.log("Database connection closed.");
  }
}

seedDoctors();
