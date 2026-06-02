const Validator = require("fastest-validator");
const v = new Validator();
const jwt = require("jsonwebtoken");
const { response } = require("../helpers/response.formatter");
const { User } = require("../models");

//  HAPUS 'role' dari schema validasi agar client tidak bisa inject role
const registerSchema = {
    name: { type: "string", empty: false, min: 3, max: 100 },
    email: { type: "email", empty: false },
    password: { type: "string", empty: false, min: 6 }
};

const loginSchema = {
    email: { type: "email", empty: false },
    password: { type: "string", empty: false }
};

module.exports = {
    register: async (req, res) => {
        try {
            const { name, email, password } = req.body;
            
            // Validasi input dasar
            const validate = v.validate({ name, email, password }, registerSchema);
            if (validate.length > 0) {
                return res.status(400).json(response(400, 'error validasi', validate));
            }

            // Cek email duplikat
            const existingUser = await User.findOne({ where: { email } });
            if (existingUser) {
                return res.status(409).json(response(409, 'email sudah terdaftar'));
            }

            const user = await User.create({
                name,
                email,
                password,
                role: 'user' 
            });

            const userData = user.toJSON();
            delete userData.password;

            return res.status(201).json(response(201, 'register berhasil', userData));
        } catch (error) {
            console.error('Register Error:', error);
            return res.status(500).json(response(500, 'server error', error.message));
        }
    },

    login: async (req, res) => {
        try {
            const { email, password } = req.body;
            const data = { email, password };

            const validate = v.validate(data, loginSchema);
            if (validate.length > 0) {
                return res.status(400).json(response(400, 'error validasi', validate));
            }

            const user = await User.findOne({ where: { email } });
            if (!user) {
                return res.status(401).json(response(401, 'email atau password salah'));
            }

            if (user.password !== password) {
                return res.status(401).json(response(401, 'email atau password salah'));
            }

            const payload = {
                id_user: user.id_user,
                email: user.email,
                role: user.role,
                name: user.name
            };

            const token = jwt.sign(
                payload, 
                process.env.JWT_SECRET || "rahasia_negara", 
                { expiresIn: "24h" }
            );

            const userData = user.toJSON();
            delete userData.password;

            return res.status(200).json(response(200, 'login berhasil', {
                user: userData,
                token: token
            }));
        } catch (error) {
            console.error('Login Error:', error);
            return res.status(500).json(response(500, 'server error', error.message));
        }
    }
};