const Validator = require("fastest-validator");
const v = new Validator();
const { response } = require("../helpers/response.formatter");
const { User } = require("../models");

const createUserSchema = {
    name: { type: "string", empty: false, min: 3, max: 100 },
    email: { type: "email", empty: false },
    password: { type: "string", empty: false, min: 6 },
    role: { type: "string", empty: false, enum: ["admin", "user"] }
};

const updateUserSchema = {
    name: { type: "string", optional: true, min: 3, max: 100 },
    email: { type: "email", optional: true },
    password: { type: "string", optional: true, min: 6 },
    role: { type: "string", optional: true, enum: ["admin", "user"] }
};

module.exports = {
    createUser: async (req, res) => {
        try {
            if (req.user && req.user.role !== 'admin') {
                return res.status(403).json(response(403, 'akses ditolak: admin only'));
            }
            const { name, email, password, role } = req.body;
            const data = { name, email, password, role: role || "user" };

            const validate = v.validate(data, createUserSchema);
            if (validate.length > 0) {
                return res.status(400).json(response(400, 'error validasi', validate));
            }

            const existingUser = await User.findOne({ where: { email } });
            if (existingUser) {
                return res.status(409).json(response(409, 'email sudah terdaftar'));
            }

            const user = await User.create({
                name, email, password, role: data.role
            });

            const userData = user.toJSON();
            delete userData.password;
            return res.status(201).json(response(201, 'created', userData));
        } catch (error) {
            console.error('Create User Error:', error);
            return res.status(500).json(response(500, 'server error', error.message));
        }
    },

    getAllUsers: async (req, res) => {
        try {
            const users = await User.findAll({ attributes: { exclude: ['password'] } });
            return res.status(200).json(response(200, 'success', users));
        } catch (error) {
            return res.status(500).json(response(500, 'server error', error.message));
        }
    },

    getUserById: async (req, res) => {
        try {
            const { id } = req.params;
            const user = await User.findByPk(id, { attributes: { exclude: ['password'] } });
            if (!user) return res.status(404).json(response(404, 'user not found'));
            return res.status(200).json(response(200, 'success', user));
        } catch (error) {
            return res.status(500).json(response(500, 'server error', error.message));
        }
    },

    updateUser: async (req, res) => {
        try {
            const { id } = req.params;
            const { name, email, password, role } = req.body;

            if (req.user && req.user.role !== 'admin' && req.user.id_user != id) {
                return res.status(403).json(response(403, 'akses ditolak'));
            }

            const user = await User.findByPk(id);
            if (!user) return res.status(404).json(response(404, 'user not found'));

            const validate = v.validate({ name, email, password, role }, updateUserSchema);
            if (validate.length > 0) {
                return res.status(400).json(response(400, 'error validasi', validate));
            }

            const updateData = {};
            if (name) updateData.name = name;
            if (email) updateData.email = email;
            if (role) updateData.role = role;
            if (password) updateData.password = password; 

            await user.update(updateData);
            const updatedUser = user.toJSON();
            delete updatedUser.password;
            return res.status(200).json(response(200, 'updated', updatedUser));
        } catch (error) {
            return res.status(500).json(response(500, 'server error', error.message));
        }
    },

    deleteUser: async (req, res) => {
        try {
            if (req.user && req.user.role !== 'admin') {
                return res.status(403).json(response(403, 'akses ditolak: admin only'));
            }
            const { id } = req.params;
            const user = await User.findByPk(id);
            if (!user) return res.status(404).json(response(404, 'user not found'));

            await user.destroy();
            return res.status(200).json(response(200, 'deleted'));
        } catch (error) {
            return res.status(500).json(response(500, 'server error', error.message));
        }
    }
};