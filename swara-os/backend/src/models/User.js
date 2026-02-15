
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const USERS_PATH = path.resolve(__dirname, '../../data/users.json');

// Ensure data directory exists
if (!fs.existsSync(path.dirname(USERS_PATH))) {
  fs.mkdirSync(path.dirname(USERS_PATH), { recursive: true });
}

// Default permissions
const DEFAULT_PERMISSIONS = ['panchang', 'swara', 'planets'];

class UserModel {
    constructor() {
        this.users = {};
        this.loadUsers();
    }

    loadUsers() {
        if (fs.existsSync(USERS_PATH)) {
            try {
                const data = fs.readFileSync(USERS_PATH, 'utf8');
                this.users = JSON.parse(data);
            } catch (err) {
                console.error('Failed to load users:', err);
                this.users = {};
            }
        }
    }

    saveUsers() {
        try {
            fs.writeFileSync(USERS_PATH, JSON.stringify(this.users, null, 2));
        } catch (err) {
            console.error('Failed to save users:', err);
        }
    }

    findOrCreate(profile) {
        const id = profile.id || profile.sub; // Google ID
        if (!this.users[id]) {
            this.users[id] = {
                id,
                email: profile.email,
                name: profile.displayName || profile.name,
                picture: profile.picture,
                permissions: DEFAULT_PERMISSIONS, // Default access
                role: 'user', // user vs admin
                createdAt: new Date().toISOString()
            };
            this.saveUsers();
        }
        return this.users[id];
    }

    findById(id) {
        return this.users[id];
    }

    findByEmail(email) {
        return Object.values(this.users).find(u => u.email === email);
    }

    updatePermissions(id, permissions) {
        if (this.users[id]) {
            this.users[id].permissions = permissions;
            this.saveUsers();
            return this.users[id];
        }
        return null;
    }
}

export default new UserModel();
