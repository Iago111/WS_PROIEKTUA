const User = require('./User');
const bcrypt = require('bcryptjs');
const { validationResult } = require('express-validator');

async function register(req, res, next) {
    try {
        const result = validationResult(req);
        if (!result.isEmpty()) {
            return res.status(400).render('register', { error: result.array()[0].msg });
        }
        const { username, lastname, email, password } = req.body;
        const ok = await User.findOne({ email: email });
        if (ok) {
            return res.render('register', { error: "email hori badago erregistratuta" });
        }
        const hash = await bcrypt.hash(password, 10);
        await User.create({ name: username, lastName: lastname, email: email, password: hash }); // role ez da beharrezko 
        res.redirect('/login');
    } catch (err) {
        next(err);
    }
}

async function login(req, res, next) {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email: email }).select('+password');
        const ok = user && await bcrypt.compare(password, user.password);
        if (!ok) {
            return res.render('login', { error: 'Datuak okerrak dira' });
        }
        req.session.userId = user._id;
        req.session.user = user.name;
        req.session.role = user.role;
        res.redirect('/');
    } catch (err) {
        next(err);
    }
}

async function logout(req, res, next) {
    try {
        req.session.destroy((err) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    error: {
                        code: "SESSION_ERROR",
                        message: "Ezin da sesioa amaitu",
                        details: []
                    }
                });
            }
            res.redirect('/');
        });
    } catch (err) {
        next(err);
    }
}

// Profilaren formularioa berriro erakutsi, errorearekin
async function profilaErrorea(req, res, status, error) {
    const user = await User.findById(req.session.userId);
    if (!user) return res.redirect('/login');
    res.status(status).render('profila', {
        name: user.name,
        lastName: user.lastName,
        email: user.email,
        error: error
    });
}

async function update(req, res, next) {
    try {
        const result = validationResult(req);
        if (!result.isEmpty()) {
            return await profilaErrorea(req, res, 400, result.array()[0].msg);
        }
        const { name, lastName, email, password } = req.body;
        const update = {};
        
        if (name && name.trim()) update.name = name.trim();
        if (lastName && lastName.trim()) update.lastName = lastName.trim();
        if (email && email.trim()) update.email = email.trim().toLowerCase();
        if (password) update.password = await bcrypt.hash(password, 10);

        if (update.email) {
            if (!/^\S+@\S+\.\S+$/.test(update.email)) {
                return res.status(400).json({
                    success: false,
                    error: { code: "VALIDATION_ERROR", message: "Email ez da baliozkoa", details: ["email"] }
                });
            }
            const ok = await User.findOne({ email: update.email, _id: { $ne: req.session.userId } });
            if (ok) {
                return await profilaErrorea(req, res, 409, "email hori badago hautatuta");
            }
        }
        await User.updateOne(
            { _id: req.session.userId },
            { $set: update },
            { runValidators: true }
        );
        if (update.name) req.session.user = update.name;
        res.redirect('/');
    } catch (err) {
        next(err);
    }
}

async function profila(req, res, next) {
    try {
        const user = await User.findById(req.session.userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                error: {
                    code: "NOT_FOUND",
                    message: "Erabiltzailea ez aurkitua",
                    details: []
                }
            });
        }
        res.render('profila', {
            name: user.name,
            lastName: user.lastName,
            email: user.email
        });
    } catch (err) {
        next(err);
    }
}

module.exports = { register, login, logout, update, profila };