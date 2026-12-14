import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import embeddedDb from './embeddedDb.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_FILE = path.resolve(__dirname, '../../data/db.json');

let isMongooseConnected = false;
let activeEngine = 'embedded'; // 'mongoose' | 'embedded'
const registeredSchemas = [];

const cloneDefault = (val) => {
  if (val === null || val === undefined) return val;
  if (typeof val === 'object') return JSON.parse(JSON.stringify(val));
  return val;
};

/**
 * Ensures Mongoose models behave identically to EmbeddedDB:
 * - String _id compatible with existing 24-hex and custom IDs (no CastError)
 * - Default schema fields automatically populated on creation
 * - findByIdAndUpdate / findOneAndUpdate return the updated document by default
 */
const buildMongooseModel = (name, collectionName, defaultData = {}) => {
  if (mongoose.models[name]) {
    return mongoose.models[name];
  }

  const definition = {
    _id: {
      type: String,
      default: () => crypto.randomBytes(12).toString('hex')
    },
    createdAt: {
      type: String,
      default: () => new Date().toISOString()
    },
    updatedAt: {
      type: String,
      default: () => new Date().toISOString()
    }
  };

  for (const [key, val] of Object.entries(defaultData)) {
    if (key === '_id' || key === 'createdAt' || key === 'updatedAt') continue;
    definition[key] = {
      type: mongoose.Schema.Types.Mixed,
      default: () => cloneDefault(val)
    };
  }

  const schema = new mongoose.Schema(definition, {
    strict: false,
    versionKey: false,
    minimize: false,
    collection: collectionName
  });

  schema.pre('save', function (next) {
    this.updatedAt = new Date().toISOString();
    if (!this.createdAt) {
      this.createdAt = this.updatedAt;
    }
    next();
  });

  const model = mongoose.model(name, schema, collectionName);
  return wrapMongooseModel(model);
};

const wrapMongooseModel = (model) => {
  return new Proxy(model, {
    get(target, prop) {
      if (prop === 'findByIdAndUpdate') {
        return (id, update = {}, options = {}) => {
          const cleanUpdate = { ...update };
          if (!cleanUpdate.$set) {
            cleanUpdate.updatedAt = new Date().toISOString();
          } else {
            cleanUpdate.$set = { ...cleanUpdate.$set, updatedAt: new Date().toISOString() };
          }
          return target.findByIdAndUpdate(String(id), cleanUpdate, { new: true, ...options });
        };
      }
      if (prop === 'findOneAndUpdate') {
        return (query = {}, update = {}, options = {}) => {
          const cleanUpdate = { ...update };
          if (!cleanUpdate.$set) {
            cleanUpdate.updatedAt = new Date().toISOString();
          } else {
            cleanUpdate.$set = { ...cleanUpdate.$set, updatedAt: new Date().toISOString() };
          }
          return target.findOneAndUpdate(query, cleanUpdate, { new: true, ...options });
        };
      }
      if (prop === 'findById') {
        return (id, ...rest) => {
          if (id === undefined || id === null) return Promise.resolve(null);
          return target.findById(String(id), ...rest);
        };
      }
      if (prop === 'findByIdAndDelete') {
        return (id, ...rest) => {
          if (id === undefined || id === null) return Promise.resolve(null);
          return target.findByIdAndDelete(String(id), ...rest);
        };
      }
      const val = target[prop];
      return typeof val === 'function' ? val.bind(target) : val;
    }
  });
};

/**
 * Hydrates MongoDB collections from local db.json once when MongoDB starts empty
 */
const hydrateMongoFromEmbeddedIfEmpty = async () => {
  try {
    if (!fs.existsSync(DB_FILE)) return;

    const usersCol = mongoose.connection.db.collection('users');
    const existingCount = await usersCol.countDocuments();
    if (existingCount > 0) return;

    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw);

    let totalInserted = 0;
    for (const [colName, docs] of Object.entries(parsed)) {
      if (!Array.isArray(docs) || docs.length === 0) continue;
      const sanitized = docs.map(d => ({
        ...d,
        _id: d._id ? String(d._id) : crypto.randomBytes(12).toString('hex')
      }));
      try {
        await mongoose.connection.db.collection(colName).insertMany(sanitized, { ordered: false });
        totalInserted += sanitized.length;
      } catch (insertErr) {
        // Ignore duplicate key errors during partial hydration
        if (insertErr.code !== 11000) {
          console.warn(`[Database] Partial hydration notice for ${colName}:`, insertErr.message);
        }
      }
    }

    if (totalInserted > 0) {
      console.log(`[Database] Hydrated ${totalInserted} records into MongoDB (${mongoose.connection.name}).`);
    }
  } catch (err) {
    console.warn('[Database] MongoDB hydration skipped:', err.message);
  }
};

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/school_erp_db';

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 4000,
      connectTimeoutMS: 4000
    });
    isMongooseConnected = true;
    activeEngine = 'mongoose';
    console.log(`[Database] MongoDB connected successfully to ${uri}`);

    // Ensure all already-registered schemas have Mongoose models compiled
    for (const item of registeredSchemas) {
      if (!item.mongooseWrapper) {
        item.mongooseWrapper = buildMongooseModel(item.name, item.collectionName, item.defaultData);
      }
    }

    await hydrateMongoFromEmbeddedIfEmpty();
  } catch (error) {
    console.warn(`[Database] MongoDB connection failed (${error.message}). Activating Persistent Embedded Document Storage (db.json).`);
    isMongooseConnected = false;
    activeEngine = 'embedded';
  }

  return { activeEngine, isMongooseConnected };
};

export const getActiveEngine = () => activeEngine;

export const isDbConnected = () => isMongooseConnected;

/**
 * Helper to obtain a model. Uses real MongoDB Mongoose model when connected,
 * or falls back cleanly to persistent embedded JSON storage.
 */
export const registerModel = (name, mongooseSchema, defaultData = {}) => {
  const collectionName = name.toLowerCase() + 's';
  const embeddedModel = embeddedDb.createModel(collectionName, defaultData);

  const entry = {
    name,
    collectionName,
    defaultData,
    mongooseWrapper: isMongooseConnected ? buildMongooseModel(name, collectionName, defaultData) : null
  };
  registeredSchemas.push(entry);

  return new Proxy(embeddedModel, {
    get(target, prop) {
      if (activeEngine === 'mongoose') {
        if (!entry.mongooseWrapper) {
          entry.mongooseWrapper = buildMongooseModel(name, collectionName, defaultData);
        }
        return entry.mongooseWrapper[prop];
      }
      return target[prop];
    }
  });
};

export default {
  connectDB,
  getActiveEngine,
  isDbConnected,
  registerModel
};
