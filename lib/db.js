import fs from 'fs';
import os from 'os';
import path from 'path';

const BUNDLED_DB_DIR = path.join(process.cwd(), 'data');
const BUNDLED_DB_FILE = path.join(BUNDLED_DB_DIR, 'users.json');
const TMP_DB_DIR = path.join(os.tmpdir(), 'vitaldrop-data');
const TMP_DB_FILE = path.join(TMP_DB_DIR, 'users.json');

let resolvedDbFile = null;

// Determine a writable database file path (falls back to /tmp on read-only filesystems like Vercel)
const getDbFilePath = () => {
    if (resolvedDbFile) {
        return resolvedDbFile;
    }

    try {
        if (!fs.existsSync(BUNDLED_DB_DIR)) {
            fs.mkdirSync(BUNDLED_DB_DIR, { recursive: true });
        }
        if (!fs.existsSync(BUNDLED_DB_FILE)) {
            fs.writeFileSync(BUNDLED_DB_FILE, JSON.stringify([], null, 2));
        } else {
            fs.accessSync(BUNDLED_DB_FILE, fs.constants.R_OK | fs.constants.W_OK);
        }
        resolvedDbFile = BUNDLED_DB_FILE;
        return resolvedDbFile;
    } catch {
        // Fallback to OS temp directory when project directory is read-only
        if (!fs.existsSync(TMP_DB_DIR)) {
            fs.mkdirSync(TMP_DB_DIR, { recursive: true });
        }
        if (!fs.existsSync(TMP_DB_FILE)) {
            let initialData = '[]';
            try {
                if (fs.existsSync(BUNDLED_DB_FILE)) {
                    initialData = fs.readFileSync(BUNDLED_DB_FILE, 'utf-8');
                }
            } catch {
                initialData = '[]';
            }
            fs.writeFileSync(TMP_DB_FILE, initialData);
        }
        resolvedDbFile = TMP_DB_FILE;
        return resolvedDbFile;
    }
};

export const getDB = () => {
    const dbFile = getDbFilePath();
    try {
        const data = fs.readFileSync(dbFile, 'utf-8').trim();
        if (!data) return [];
        const parsed = JSON.parse(data);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
};

export const saveDB = (data) => {
    const dbFile = getDbFilePath();
    try {
        fs.writeFileSync(dbFile, JSON.stringify(data, null, 2));
    } catch (err) {
        if (dbFile !== TMP_DB_FILE) {
            if (!fs.existsSync(TMP_DB_DIR)) {
                fs.mkdirSync(TMP_DB_DIR, { recursive: true });
            }
            fs.writeFileSync(TMP_DB_FILE, JSON.stringify(data, null, 2));
            resolvedDbFile = TMP_DB_FILE;
        } else {
            throw err;
        }
    }
};

export const findUserByEmail = (email) => {
    if (!email || typeof email !== 'string') return undefined;
    const normalized = email.trim().toLowerCase();
    const users = getDB();
    return users.find(u => typeof u?.email === 'string' && u.email.trim().toLowerCase() === normalized);
};

export const findUserById = (id) => {
    if (!id) return undefined;
    const users = getDB();
    return users.find(u => u?.id === id);
};
export const updateUser = (id, updates) => {
    const users = getDB();
    const idx = users.findIndex(u => u.id === id);
    if (idx !== -1) {
        const existing = users[idx];
        // Safely append simulations if provided
        let newSimulations = existing.simulations || [];
        if (updates.simulations && Array.isArray(updates.simulations)) {
            newSimulations = [...newSimulations, ...updates.simulations];
        }
        users[idx] = {
            ...existing,
            ...updates,
            simulations: newSimulations
        };
        saveDB(users);
        return users[idx];
    }
    return null;
};
