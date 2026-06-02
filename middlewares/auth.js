const jwt = require("jsonwebtoken");
const { response } = require("../helpers/response.formatter");

module.exports = {
    verifyToken: (req, res, next) => {
        try {
            const authHeader = req.headers.authorization;
            if (!authHeader) {
                return res.status(401).json(response(401, 'token tidak ditemukan'));
            }
            const token = authHeader.split(" ")[1];
            if (!token) {
                return res.status(401).json(response(401, 'token tidak valid'));
            }
            const decoded = jwt.verify(token, process.env.JWT_SECRET || "rahasia_negara");
            req.user = decoded;
            next();
        } catch (error) {
            if (error.name === "TokenExpiredError") {
                return res.status(401).json(response(401, 'token telah kedaluwarsa'));
            }
            if (error.name === "JsonWebTokenError") {
                return res.status(401).json(response(401, 'token tidak valid'));
            }
            return res.status(500).json(response(500, 'server error', error.message));
        }
    },

    isAdmin: (req, res, next) => {
        if (req.user && req.user.role !== "admin") {
            return res.status(403).json(response(403, 'akses ditolak: admin only'));
        }
        next();
    }
};