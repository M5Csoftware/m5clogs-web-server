import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI?.trim() || '';

export function isDbConnected(): boolean {
  return mongoose.connection.readyState === 1;
}

export async function connectDB(): Promise<void> {
  if (!MONGODB_URI) {
    console.log('[Database] ℹ️ MONGODB_URI is empty. Server starting in standalone mode (no database connected).');
    console.log('[Database] ℹ️ When ready, add your MongoDB connection string to .env and restart.');
    return;
  }

  try {
    const maskedUri = MONGODB_URI.replace(/:([^:@]+)@/, ':****@');
    console.log(`[Database] Connecting to MongoDB (${maskedUri})...`);

    mongoose.set('strictQuery', false);
    mongoose.set('bufferCommands', false);

    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 8000,
      connectTimeoutMS: 10000,
    });

    console.log(`[Database] ✅ Successfully connected to MongoDB database: "${mongoose.connection.name}"`);
  } catch (error: any) {
    console.error(`[Database] ❌ MongoDB Connection Error: ${error.message}`);
  }
}

export async function closeDB(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    console.log('[Database] Disconnected from MongoDB.');
  }
}
