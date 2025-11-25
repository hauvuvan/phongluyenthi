import { SEED_EXAMS, DEFAULT_ADMIN } from '../constants';
import { AppUser, Exam, ExamResult } from '../types';

/**
 * INDEXEDDB SERVICE
 * 
 * Provides a robust, transactional database within the browser.
 * Data stored here persists across page reloads, browser restarts, 
 * and code updates.
 */

const DB_NAME = 'PhongLuyenThi_DB';
const DB_VERSION = 1;

// Singleton to hold the DB connection
let dbInstance: IDBDatabase | null = null;

// Initialize Database
const getDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    if (dbInstance) return resolve(dbInstance);

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = (event) => {
      console.error("IndexedDB error:", request.error);
      reject(request.error);
    };

    request.onsuccess = (event) => {
      dbInstance = request.result;
      resolve(request.result);
    };

    request.onupgradeneeded = (event) => {
      const db = request.result;
      
      // Create Object Stores if they don't exist
      if (!db.objectStoreNames.contains('exams')) {
        db.createObjectStore('exams', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('users')) {
        db.createObjectStore('users', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('results')) {
        db.createObjectStore('results', { keyPath: 'id' });
      }
    };
  });
};

// Generic CRUD Helper
const createCollection = <T>(storeName: string) => {
  
  const notifyChange = () => {
    const event = new CustomEvent(`db-change-${DB_NAME.toLowerCase()}_${storeName}`);
    window.dispatchEvent(event);
  };

  return {
    find: async (): Promise<T[]> => {
      const db = await getDB();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(storeName, 'readonly');
        const store = transaction.objectStore(storeName);
        const request = store.getAll();
        request.onsuccess = () => resolve(request.result || []);
        request.onerror = () => reject(request.error);
      });
    },

    findOne: async (id: string): Promise<T | undefined> => {
        const db = await getDB();
        return new Promise((resolve, reject) => {
          const transaction = db.transaction(storeName, 'readonly');
          const store = transaction.objectStore(storeName);
          const request = store.get(id);
          request.onsuccess = () => resolve(request.result);
          request.onerror = () => reject(request.error);
        });
    },

    insertOne: async (item: T): Promise<T> => {
      const db = await getDB();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(storeName, 'readwrite');
        const store = transaction.objectStore(storeName);
        
        // Auto-generate ID if missing (simple timestamp + random)
        // @ts-ignore
        if (!item.id) { 
            // @ts-ignore
            item.id = `${storeName}-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`; 
        }

        const request = store.add(item);
        request.onsuccess = () => {
            notifyChange();
            resolve(item);
        };
        request.onerror = () => reject(request.error);
      });
    },

    updateOne: async (id: string, item: T): Promise<void> => {
      const db = await getDB();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(storeName, 'readwrite');
        const store = transaction.objectStore(storeName);
        const request = store.put(item);
        request.onsuccess = () => {
            notifyChange();
            resolve();
        };
        request.onerror = () => reject(request.error);
      });
    },

    deleteOne: async (id: string): Promise<void> => {
      const db = await getDB();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(storeName, 'readwrite');
        const store = transaction.objectStore(storeName);
        const request = store.delete(id);
        request.onsuccess = () => {
            notifyChange();
            resolve();
        };
        request.onerror = () => reject(request.error);
      });
    },
    
    // Special bulk insert for seeding
    insertMany: async (items: T[]): Promise<void> => {
        const db = await getDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(storeName, 'readwrite');
            const store = transaction.objectStore(storeName);
            items.forEach(item => store.put(item));
            transaction.oncomplete = () => {
                notifyChange();
                resolve();
            };
            transaction.onerror = () => reject(transaction.error);
        });
    }
  };
};

// Define collections
export const db = {
  exams: createCollection<Exam>('exams'),
  users: createCollection<AppUser>('users'),
  results: createCollection<ExamResult>('results'),
};

// Seed Data logic
const seedDataIfNeeded = async () => {
    try {
        const exams = await db.exams.find();
        if (exams.length === 0) {
            console.log("Database empty. Seeding initial data...");
            await db.exams.insertMany(SEED_EXAMS);
        }

        const users = await db.users.find();
        if (users.length === 0) {
            await db.users.insertOne(DEFAULT_ADMIN);
        }
    } catch (e) {
        console.error("Seeding failed", e);
    }
};

// Initialize seeding
getDB().then(seedDataIfNeeded);

// Mock Auth Service
export const authService = {
    login: async (email: string, pass: string) => {
        const users = await db.users.find();
        return users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === pass);
    },
    register: async (userData: Omit<AppUser, 'id'>) => {
        const newUser = { 
            ...userData, 
            id: `user-${Date.now()}`, 
            role: 'student' as const,
            createdAt: Date.now() 
        };
        await db.users.insertOne(newUser as AppUser);
        return newUser;
    }
};