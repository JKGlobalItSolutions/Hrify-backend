const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const mongoose = require("mongoose");
const nodemailer = require("nodemailer");
const Job = require("./models/Job");
const authRoutes = require("./Login/Login");
require("dotenv").config();

const app = express();
app.use(cors());

const port = process.env.PORT || 5000;

// Middleware
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI || "mongodb+srv://<jkglobalitsolution_db_user>:<AX4IS0mssqVBGdqD>@cluster0.ynmwhsj.mongodb.net/?appName=Cluster0", {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => {
  console.log("MongoDB connection successful!");
}).catch((err) => {
  console.error("MongoDB connection error:", err);
});

// Routes
app.use("/api/auth", authRoutes);

// Route → JSON for frontend
app.get("/api/jobs", async (req, res) => {
  try {
    const { search, location, category } = req.query;
    let query = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }

    // For category, assuming it's workMode or something, but since not specified, skip for now

    const jobs = await Job.find(query);
    res.json(jobs);
  } catch (err) {
    console.error("Error fetching jobs:", err);
    res.status(500).json({ error: "Database query failed" });
  }
});

// Add Job
app.post("/api/jobs", async (req, res) => {
  try {
    const job = new Job(req.body);
    await job.save();
    res.json({ success: true, message: "Job added successfully", id: job._id });
  } catch (err) {
    console.error("Insert error:", err);
    res.status(500).json({ error: "Database insert failed" });
  }
});

// Delete Job
app.delete("/api/jobs/:id", async (req, res) => {
  try {
    const job = await Job.findByIdAndDelete(req.params.id);
    if (!job) {
      return res.status(404).json({ error: "Job not found" });
    }
    res.json({ success: true, message: "Job deleted successfully" });
  } catch (err) {
    console.error("Delete error:", err);
    res.status(500).json({ error: "Failed to delete job" });
  }
});

// Email route
app.post("/apply", (req, res) => {
  const {
    firstName,
    middleName,
    lastName,
    mobile,
    workAuth,
    jobTitle,
    email,
    country,
    address,
    state,
    city,
    zipcode
  } = req.body;

  // transporter setup
  const transporter = nodemailer.createTransport({
    service: "gmail", // or SMTP
    auth: {
      user: process.env.EMAIL_USER,   // 🔑 .env la set pannanum
      pass: process.env.EMAIL_PASS,
    },
  });

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: process.env.TO_EMAIL, // un mail ku varanum
    subject: `New Job Application from ${firstName} ${lastName}`,
    html: `
      <h2>Job Application</h2>
      <p><b>Name:</b> ${firstName} ${middleName} ${lastName}</p>
      <p><b>Email:</b> ${email}</p>
      <p><b>Mobile:</b> ${mobile}</p>
      <p><b>Job Title:</b> ${jobTitle}</p>
      <p><b>Work Authorization:</b> ${workAuth}</p>
      <p><b>Address:</b> ${address}, ${city}, ${state}, ${zipcode}, ${country}</p>
    `
  };

  transporter.sendMail(mailOptions, (err, info) => {
    if (err) {
      console.error("❌ Mail error:", err);
      return res.status(500).json({ error: "Failed to send email" });
    }
    res.json({ success: true, message: "Application sent successfully!" });
  });
});

// Listen on port
app.listen(port, () => {
  console.log("Listening on port: " + port);
});
