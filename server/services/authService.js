import db from '../db/index.js';
import bcrypt from 'bcryptjs';

export const AuthService = {
    signup: async (userData) => {
        const { email, password, name, role } = userData;
        const hashedPassword = await bcrypt.hash(password, 10);
        const id = 'u' + Date.now();

        db.prepare('INSERT INTO users (id, email, password, name, role) VALUES (?, ?, ?, ?, ?)')
            .run(id, email, hashedPassword, name, role);

        return { user: { id, email, name, role } };
    },

    login: async (email, password) => {
        const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
        if (!user || !await bcrypt.compare(password, user.password)) {
            throw new Error('Invalid email or password');
        }

        return { user: { id: user.id, email: user.email, name: user.name, role: user.role } };
    }
};
