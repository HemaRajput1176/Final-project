import mongoose from "mongoose";
import { MONGO_URI } from "./env";

export async function connectDB(): Promise<void> {
  if (!MONGO_URI) {
    console.warn("⚠️  MONGO_URI not set. Database connection skipped.");
    return;
  }

  try {
    mongoose.set("strictQuery", true);

    await mongoose.connect(MONGO_URI, {
      autoIndex: true,
    });

    console.log("✅ MongoDB connected successfully");

    mongoose.connection.on("error", (err) => {
      console.error("❌ MongoDB runtime error:", err);
    });

    mongoose.connection.on("disconnected", () => {
      console.warn("⚠️ MongoDB disconnected");
    });

  } catch (error) {
    console.error('❌ MongoDB initial connection failed:', error);
    console.warn('Continuing without database connection (development mode).');
    // don't exit the process - allow server to start for local development
    return;
  }
}
