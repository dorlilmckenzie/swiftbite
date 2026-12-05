const express = require("express");
const cors = require("cors");
const createOrderRouter = require("./routes/orders");

function createApp(pool) {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());

  // Order routes
  app.use("/api/orders", createOrderRouter(pool));

  // Welcome route
  app.get("/", (req, res) => {
    res.json({
      message: "Welcome to SwiftBite API",
      description: "Food ordering application backend",
    });
  });

  // Health check route
  app.get("/api/health", (req, res) => {
    res.status(200).json({
      status: "healthy",
      service: "swiftbite-api",
      timestamp: new Date().toISOString(),
    });
  });

  // Database health check
  app.get("/api/health/database", async (req, res) => {
    try {
      await pool.query("SELECT 1");

      res.status(200).json({
        status: "healthy",
        database: "connected",
      });
    } catch (error) {
      console.error("Database connection failed:", error.message);

      res.status(500).json({
        status: "unhealthy",
        database: "disconnected",
      });
    }
  });

  return app;
}

module.exports = createApp;
