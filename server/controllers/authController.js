import { AuthService } from '../services/authService.js';

export const AuthController = {
    signup: async (req, res) => {
        try {
            const result = await AuthService.signup(req.body);
            res.status(201).json(result);
        } catch (e) { res.status(400).json({ error: e.message }); }
    },

    login: async (req, res) => {
        try {
            const { email, password } = req.body;
            const result = await AuthService.login(email, password);
            res.json(result);
        } catch (e) { res.status(401).json({ error: e.message }); }
    }
};
