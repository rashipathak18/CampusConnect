
import mongoose from "mongoose";

// Monitor MongoDB connection
mongoose.connection.on("connected", () => {
  console.log("MongoDB connection established.");
});

mongoose.connection.on("disconnected", () => {
  console.error("MongoDB disconnected!");
});

mongoose.connection.on("reconnected", () => {
  console.log("MongoDB reconnected successfully.");
});

mongoose.connection.on("error", (error) => {
  console.error(
    "MongoDB runtime connection error:",
    error.message
  );

  // Show individual server errors without exposing credentials
  const servers = error.reason?.servers;

  if (servers) {
    for (const [address, server] of servers) {
      console.error(
        `MongoDB server ${address}:`,
        server.error?.message || server.type
      );
    }
  }
});

// Connect to MongoDB
const connectDB = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing from server/.env");
    }

    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 15000,
      maxPoolSize: 10
    });

    // Verify database operation
    await mongoose.connection.db.admin().ping();

    console.log("MongoDB Connected Successfully!");
    console.log("MongoDB Ping Successful!");

  } catch (error) {
    console.error(
      "MongoDB Connection Failed:",
      error.message
    );

    process.exit(1);
  }
};

export default connectDB;
