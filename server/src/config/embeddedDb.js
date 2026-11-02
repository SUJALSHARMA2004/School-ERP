import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '../../data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// In-memory collection store
let store = {};

// Load existing database if available
const loadStore = () => {
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      store = JSON.parse(raw);
    } else {
      store = {};
      saveStore();
    }
  } catch (err) {
    console.warn('[EmbeddedDB] Warning reading db.json, initializing empty store:', err.message);
    store = {};
  }
};

// Synchronous atomic save to disk
export const saveStore = () => {
  try {
    const tempPath = `${DB_FILE}.tmp.${Date.now()}`;
    fs.writeFileSync(tempPath, JSON.stringify(store, null, 2), 'utf-8');
    fs.renameSync(tempPath, DB_FILE);
  } catch (err) {
    console.error('[EmbeddedDB] Error writing to db.json:', err.message);
  }
};

// Immediately load
loadStore();

export const resetStore = () => {
  store = {};
  saveStore();
};

export const getStore = () => store;

const matchesQuery = (item, query = {}) => {
  if (!query || Object.keys(query).length === 0) return true;

  for (const [key, expected] of Object.entries(query)) {
    if (key === '$or' && Array.isArray(expected)) {
      const orMatched = expected.some(subQuery => matchesQuery(item, subQuery));
      if (!orMatched) return false;
      continue;
    }
    if (key === '$and' && Array.isArray(expected)) {
      const andMatched = expected.every(subQuery => matchesQuery(item, subQuery));
      if (!andMatched) return false;
      continue;
    }

    const actual = item[key];

    if (expected !== null && typeof expected === 'object' && !(expected instanceof RegExp)) {
      // Check query operators
      if ('$in' in expected && Array.isArray(expected.$in)) {
        if (!expected.$in.some(val => String(val) === String(actual))) return false;
      }
      if ('$nin' in expected && Array.isArray(expected.$nin)) {
        if (expected.$nin.some(val => String(val) === String(actual))) return false;
      }
      if ('$ne' in expected) {
        if (String(actual) === String(expected.$ne)) return false;
      }
      if ('$gt' in expected) {
        if (!(actual > expected.$gt)) return false;
      }
      if ('$gte' in expected) {
        if (!(actual >= expected.$gte)) return false;
      }
      if ('$lt' in expected) {
        if (!(actual < expected.$lt)) return false;
      }
      if ('$lte' in expected) {
        if (!(actual <= expected.$lte)) return false;
      }
      if ('$regex' in expected) {
        const flags = expected.$options || 'i';
        const regex = new RegExp(expected.$regex, flags);
        if (!regex.test(String(actual || ''))) return false;
      }
      if ('$exists' in expected) {
        const exists = actual !== undefined && actual !== null;
        if (exists !== Boolean(expected.$exists)) return false;
      }
    } else if (expected instanceof RegExp) {
      if (!expected.test(String(actual || ''))) return false;
    } else {
      if (String(actual) !== String(expected)) {
        return false;
      }
    }
  }

  return true;
};

// Document wrapper that supports `.save()`, `.toJSON()`, `.toObject()`
class DocumentWrapper {
  constructor(collectionName, data) {
    this._collectionName = collectionName;
    Object.assign(this, JSON.parse(JSON.stringify(data)));
  }

  async save() {
    this.updatedAt = new Date().toISOString();
    const collection = store[this._collectionName] || [];
    const idx = collection.findIndex(item => String(item._id) === String(this._id));
    const plainData = this.toObject();
    delete plainData._collectionName;

    if (idx !== -1) {
      collection[idx] = plainData;
    } else {
      collection.push(plainData);
    }
    store[this._collectionName] = collection;
    saveStore();
    return this;
  }

  toObject() {
    const copy = { ...this };
    delete copy._collectionName;
    return copy;
  }

  toJSON() {
    return this.toObject();
  }
}

// Query builder chain
class QueryBuilder {
  constructor(collectionName, query) {
    this.collectionName = collectionName;
    this.query = query;
    this._sort = null;
    this._limit = null;
    this._skip = null;
    this._select = null;
    this._populate = [];
  }

  sort(sortObj) {
    this._sort = sortObj;
    return this;
  }

  limit(n) {
    this._limit = Number(n);
    return this;
  }

  skip(n) {
    this._skip = Number(n);
    return this;
  }

  select(fields) {
    this._select = fields;
    return this;
  }

  populate(path, select) {
    this._populate.push({ path, select });
    return this;
  }

  async exec() {
    const rawItems = store[this.collectionName] || [];
    let results = rawItems.filter(item => matchesQuery(item, this.query));

    // Sort
    if (this._sort) {
      const keys = Object.keys(this._sort);
      results.sort((a, b) => {
        for (const key of keys) {
          const dir = this._sort[key] === -1 || this._sort[key] === 'desc' ? -1 : 1;
          if (a[key] < b[key]) return -1 * dir;
          if (a[key] > b[key]) return 1 * dir;
        }
        return 0;
      });
    }

    // Skip & Limit
    if (this._skip) {
      results = results.slice(this._skip);
    }
    if (this._limit) {
      results = results.slice(0, this._limit);
    }

    return results.map(item => new DocumentWrapper(this.collectionName, item));
  }

  then(resolve, reject) {
    return this.exec().then(resolve, reject);
  }

  catch(reject) {
    return this.exec().catch(reject);
  }
}

/**
 * Creates a Model interface compatible with Mongoose
 */
export const createModel = (collectionName, defaultSchema = {}) => {
  if (!store[collectionName]) {
    store[collectionName] = [];
    saveStore();
  }

  return {
    collectionName,
    find(query = {}) {
      return new QueryBuilder(collectionName, query);
    },

    async findOne(query = {}) {
      const items = store[collectionName] || [];
      const found = items.find(item => matchesQuery(item, query));
      return found ? new DocumentWrapper(collectionName, found) : null;
    },

    async findById(id) {
      const items = store[collectionName] || [];
      const found = items.find(item => String(item._id) === String(id));
      return found ? new DocumentWrapper(collectionName, found) : null;
    },

    async create(data) {
      const items = Array.isArray(data) ? data : [data];
      const createdDocs = [];

      for (const item of items) {
        const id = item._id || crypto.randomBytes(12).toString('hex');
        const now = new Date().toISOString();
        const docData = {
          ...defaultSchema,
          ...item,
          _id: id,
          createdAt: item.createdAt || now,
          updatedAt: item.updatedAt || now
        };
        store[collectionName].push(docData);
        createdDocs.push(new DocumentWrapper(collectionName, docData));
      }

      saveStore();
      return Array.isArray(data) ? createdDocs : createdDocs[0];
    },

    async insertMany(array) {
      return this.create(array);
    },

    async findByIdAndUpdate(id, update, options = { new: true }) {
      const items = store[collectionName] || [];
      const idx = items.findIndex(item => String(item._id) === String(id));
      if (idx === -1) return null;

      const current = items[idx];
      const updateData = update.$set ? { ...update.$set } : { ...update };
      delete updateData._id;

      const updated = {
        ...current,
        ...updateData,
        updatedAt: new Date().toISOString()
      };

      items[idx] = updated;
      store[collectionName] = items;
      saveStore();

      return new DocumentWrapper(collectionName, updated);
    },

    async findOneAndUpdate(query, update, options = { new: true }) {
      const items = store[collectionName] || [];
      const idx = items.findIndex(item => matchesQuery(item, query));
      if (idx === -1) return null;

      const current = items[idx];
      const updateData = update.$set ? { ...update.$set } : { ...update };
      delete updateData._id;

      const updated = {
        ...current,
        ...updateData,
        updatedAt: new Date().toISOString()
      };

      items[idx] = updated;
      store[collectionName] = items;
      saveStore();

      return new DocumentWrapper(collectionName, updated);
    },

    async findByIdAndDelete(id) {
      const items = store[collectionName] || [];
      const idx = items.findIndex(item => String(item._id) === String(id));
      if (idx === -1) return null;

      const deleted = items.splice(idx, 1)[0];
      store[collectionName] = items;
      saveStore();

      return new DocumentWrapper(collectionName, deleted);
    },

    async deleteMany(query = {}) {
      const items = store[collectionName] || [];
      const remaining = items.filter(item => !matchesQuery(item, query));
      const deletedCount = items.length - remaining.length;
      store[collectionName] = remaining;
      saveStore();
      return { acknowledged: true, deletedCount };
    },

    async countDocuments(query = {}) {
      const items = store[collectionName] || [];
      return items.filter(item => matchesQuery(item, query)).length;
    }
  };
};

export default {
  createModel,
  resetStore,
  getStore,
  saveStore
};
