import mongoose from 'mongoose';
import embeddedDb from './embeddedDb.js';

let isMongooseConnected = false;
let activeEngine = 'embedded'; // 'mongoose' | 'embedded'

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/school_erp_db';

  try {
    // Attempt Mongoose connection with 3-second timeout
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 3000,
      connectTimeoutMS: 3000
    });
    isMongooseConnected = true;
    activeEngine = 'mongoose';
    console.log(`[Database] MongoDB connected successfully to ${uri}`);
  } catch (error) {
    console.warn(`[Database] MongoDB connection failed (${error.message}). Activating High-Performance Persistent Embedded Document Storage.`);
    activeEngine = 'embedded';
  }

  return { activeEngine, isMongooseConnected };
};

export const getActiveEngine = () => activeEngine;

/**
 * Helper to obtain a model. If Mongoose is connected, it uses Mongoose's model;
 * otherwise it uses the embedded persistent storage model.
 */
export const registerModel = (name, mongooseSchema, defaultData = {}) => {
  const embeddedModel = embeddedDb.createModel(name.toLowerCase() + 's', defaultData);

  return new Proxy(embeddedModel, {
    get(target, prop) {
      if (activeEngine === 'mongoose' && mongoose.models[name]) {
        return mongoose.models[name][prop];
      }
      return target[prop];
    }
  });
};

export default {
  connectDB,
  getActiveEngine,
  registerModel
};

