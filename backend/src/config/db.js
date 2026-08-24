import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_DIR = path.resolve(__dirname, '../../data');
const DB_PATH = path.join(DB_DIR, 'database.json');

class JSONDatabase {
  constructor() {
    this.data = {
      users: [],
      products: [],
      orders: [],
      order_items: [],
      recommendations: [],
      customer_analytics: []
    };
    this.init();
  }

  init() {
    if (!fs.existsSync(DB_DIR)) {
      fs.mkdirSync(DB_DIR, { recursive: true });
    }

    if (fs.existsSync(DB_PATH)) {
      try {
        const raw = fs.readFileSync(DB_PATH, 'utf-8');
        const parsed = JSON.parse(raw);
        this.data = { ...this.data, ...parsed };
      } catch (err) {
        console.error('Error reading database file, re-initializing:', err);
        this.persist();
      }
    } else {
      this.persist();
    }
  }

  persist() {
    try {
      fs.writeFileSync(DB_PATH, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (err) {
      console.error('Failed to persist database:', err);
    }
  }

  // Table accessors
  table(tableName) {
    if (!this.data[tableName]) {
      this.data[tableName] = [];
    }

    const self = this;
    const records = self.data[tableName];

    return {
      find(predicate = () => true) {
        return records.filter(predicate);
      },
      findOne(predicate) {
        return records.find(predicate) || null;
      },
      findById(id) {
        return records.find(r => String(r.id) === String(id)) || null;
      },
      insert(doc) {
        const newDoc = {
          id: doc.id || `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          created_at: doc.created_at || new Date().toISOString(),
          ...doc
        };
        records.push(newDoc);
        self.persist();
        return newDoc;
      },
      insertMany(docs) {
        const newDocs = docs.map(doc => ({
          id: doc.id || `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          created_at: doc.created_at || new Date().toISOString(),
          ...doc
        }));
        records.push(...newDocs);
        self.persist();
        return newDocs;
      },
      update(predicate, updates) {
        let updatedCount = 0;
        records.forEach((r, idx) => {
          if (predicate(r)) {
            records[idx] = { ...r, ...updates, updated_at: new Date().toISOString() };
            updatedCount++;
          }
        });
        if (updatedCount > 0) self.persist();
        return updatedCount;
      },
      updateById(id, updates) {
        const idx = records.findIndex(r => String(r.id) === String(id));
        if (idx !== -1) {
          records[idx] = { ...records[idx], ...updates, updated_at: new Date().toISOString() };
          self.persist();
          return records[idx];
        }
        return null;
      },
      delete(predicate) {
        const initialLen = records.length;
        self.data[tableName] = records.filter(r => !predicate(r));
        if (self.data[tableName].length !== initialLen) {
          self.persist();
        }
        return initialLen - self.data[tableName].length;
      },
      deleteById(id) {
        const idx = records.findIndex(r => String(r.id) === String(id));
        if (idx !== -1) {
          const removed = records.splice(idx, 1)[0];
          self.persist();
          return removed;
        }
        return null;
      },
      count(predicate = () => true) {
        return records.filter(predicate).length;
      },
      clear() {
        self.data[tableName] = [];
        self.persist();
      }
    };
  }
}

export const db = new JSONDatabase();
export default db;
