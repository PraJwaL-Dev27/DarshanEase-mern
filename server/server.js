require("dotenv").config({ path: "./.env" });

const dns = require('dns').promises;   // or just require('dns') in older Node
if (process.env.USE_CUSTOM_DNS === "true") {
  dns.setServers(['8.8.8.8', '1.1.1.1']);   // to fix DNS refused block error
}

const express = require("express");
const cors = require("cors");
const morgan = require("morgan");

const connectDB = require("./config/db");

const app = express();

const ensureDatabaseConnection = async (req, res, next) => {
  try {
    await connectDB();
  } catch {
    return res.status(503).json({ message: "Database connection unavailable" });
  }

  return next();
};

// Middlewares
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));
const authRoutes = require("./routes/authRoutes");

app.use("/api/auth", ensureDatabaseConnection, authRoutes);

const templeRoutes = require("./routes/templeRoutes");

app.use("/api/temples", ensureDatabaseConnection, templeRoutes);

const slotRoutes = require("./routes/slotRoutes");

app.use("/api/slots", ensureDatabaseConnection, slotRoutes);

const bookingRoutes = require("./routes/bookingRoutes");

app.use("/api/bookings", ensureDatabaseConnection, bookingRoutes);

const adminRoutes = require("./routes/adminRoutes");
app.use("/api/admin", ensureDatabaseConnection, adminRoutes);

const donationRoutes = require("./routes/donationRoutes");
app.use("/api/donations", ensureDatabaseConnection, donationRoutes);

const feedbackRoutes = require("./routes/feedbackRoutes");
app.use("/api/feedback", ensureDatabaseConnection, feedbackRoutes);

// Test Route
app.get("/", (req, res) => {
  res.send("DarshanEase API is running...");
});

const { protect, authorizeRoles } = require("./middleware/authMiddleware");

app.get("/api/test", ensureDatabaseConnection, protect, (req, res) => {
  res.json({
    message: "Protected route accessed",
    user: req.user,
  });
});

// Start Server
const PORT = process.env.PORT || 5000;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
  });
}

module.exports = app;