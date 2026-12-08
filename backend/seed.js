require("dotenv").config();

const mongoose = require("mongoose");
const dns = require("dns");

dns.setServers(["8.8.8.8", "8.8.4.4"]);

const Doctor = require("./models/Doctor");

const doctors = [
  {
    name: "Dr. Amit Shah",
    specialization: "Cardiologist",
    consultationFee: 800,
    isAvailable: true,
  },
  {
    name: "Dr. Priya Patel",
    specialization: "Dermatologist",
    consultationFee: 600,
    isAvailable: true,
  },
  {
    name: "Dr. Rahul Mehta",
    specialization: "Neurologist",
    consultationFee: 1000,
    isAvailable: false,
  },
];

async function seedDoctors() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    await Doctor.deleteMany({});
    await Doctor.insertMany(doctors);

    console.log("Doctors seeded successfully!");

    await mongoose.disconnect();
  } catch (error) {
    console.error("Seeding error:", error.message);
    process.exitCode = 1;
    await mongoose.disconnect().catch(() => {});
  }
}

seedDoctors();
