const mongoose = require("mongoose");

const cached =
  global.mongooseCache ||
  (global.mongooseCache = { connection: null, promise: null });

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    cached.connection = mongoose;
    return cached.connection;
  }

  if (cached.promise) {
    return cached.promise;
  }

  cached.connection = null;
  const connectionPromise = Promise.resolve()
    .then(() => {
      if (!process.env.MONGO_URI) {
        throw new Error("MONGO_URI is not configured");
      }

      return mongoose.connect(process.env.MONGO_URI);
    })
    .then((connection) => {
      cached.connection = connection;
      console.log("✅ MongoDB Connected");
      return connection;
    })
    .catch((error) => {
      cached.connection = null;
      console.error("❌ DB Connection Failed:", error.message);
      throw error;
    })
    .finally(() => {
      if (cached.promise === connectionPromise) {
        cached.promise = null;
      }
    });

  cached.promise = connectionPromise;
  return connectionPromise;
};

module.exports = connectDB;