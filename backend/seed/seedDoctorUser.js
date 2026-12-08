const path = require("path");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

const connectDB = require("../config/db");
const User = require("../models/User");

async function seedDoctorUser() {
  try {
    await connectDB();

    const email = "doctor@test.com";
    const existing = await User.findOne({ email });

    if (existing) {
      console.log(`Doctor user already exists (${email}). Skipping creation.`);
      return;
    }

    const hashedPassword = await bcrypt.hash("Doctor123", 10);

    await User.create({
      name: "Test Doctor",
      email,
      password: hashedPassword,
      phone: "9876543211",
      role: "doctor",
    });

    console.log(`Test doctor user created successfully (${email}).`);
  } catch (error) {
    console.error(`Failed to seed doctor user: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
    console.log("Database connection closed.");
  }
}

seedDoctorUser();
