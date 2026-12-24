// 4. milestonea: /api/users (admin bakarrik)
const bcrypt = require('bcryptjs')
const { matchedData } = require('express-validator')
const User = require('./User')
const UserItem = require('../userItem/UserItem')

const ihesRegex = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') // erabiltzailearen testua regex bihurtu aurretik
const errorea = (status, code, message) => Object.assign(new Error(message), { status, code })
const ezDago = () => errorea(404, "NOT FOUND", "Erabiltzailea ez da aurkitu")

async function zerrenda(req, res, next) {
    try {
        const { q, role } = matchedData(req, { locations: ['query'] })
        const filtroa = {}
        if (role) filtroa.role = role
        if (q) {
            const re = new RegExp(ihesRegex(q), 'i')
            filtroa.$or = [{ name: re }, { lastName: re }, { email: re }]
        }
        const users = await User.find(filtroa).sort({ createdAt: -1 })
        res.json({ success: true, data: users, message: `${users.length} erabiltzaile` })
    } catch (err) {
        next(err)
    }
}

// Erabiltzailea eta bere bilduma
async function lortuBat(req, res, next) {
    try {
        const user = await User.findById(req.params.id)
        if (!user) return next(ezDago())
        const bilduma = await UserItem.find({ user: user._id }).sort({ dateSaved: -1 }).populate('item')
        res.json({ success: true, data: { user, bilduma }, message: "Bilaketa eginda" })
    } catch (err) {
        next(err)
    }
}

async function sortu(req, res, next) {
    try {
        const datuak = matchedData(req)
        datuak.password = await bcrypt.hash(datuak.password, 10)
        const user = await User.create(datuak) // email errepikatua → 409
        res.status(201).json({ success: true, data: { ...user.toObject(), password: undefined }, message: "Erabiltzailea sortuta" })
    } catch (err) {
        next(err)
    }
}

// PUT: datu guztiak ordezkatu; pasahitza bidaltzen bada bakarrik aldatu
async function ordezkatu(req, res, next) {
    try {
        const { name, lastName, email, role, password } = matchedData(req, { locations: ['body'] })
        const user = await User.findById(req.params.id)
        if (!user) return next(ezDago())
        if (user._id.equals(req.session.userId) && role !== 'admin') {
            return next(errorea(400, "SELF DEMOTE", "Ezin diozu zeure buruari admin rola kendu"))
        }
        Object.assign(user, { name, lastName, email, role })
        if (password) user.password = await bcrypt.hash(password, 10)
        await user.save()
        res.json({ success: true, data: { ...user.toObject(), password: undefined }, message: "Erabiltzailea eguneratuta" })
    } catch (err) {
        next(err)
    }
}

// DELETE kaskadan: erabiltzailea eta bere bilduma
async function ezabatu(req, res, next) {
    try {
        if (req.params.id === String(req.session.userId)) {
            return next(errorea(400, "SELF DELETE", "Ezin duzu zeure burua ezabatu"))
        }
        const user = await User.findByIdAndDelete(req.params.id)
        if (!user) return next(ezDago())
        const { deletedCount } = await UserItem.deleteMany({ user: user._id })
        res.json({ success: true, data: { _id: user._id, ezabatutakoKromoak: deletedCount }, message: "Erabiltzailea ezabatuta" })
    } catch (err) {
        next(err)
    }
}

module.exports = { zerrenda, lortuBat, sortu, ordezkatu, ezabatu }
