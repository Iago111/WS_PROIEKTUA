const crypto = require('crypto')
const User = require('../users/User')
const UserItem = require('../userItem/UserItem')

async function idLortu(userId) {
    const user = await User.findById(userId).select('+partekatzeId')
    return user?.partekatzeId || null
}

async function egoeraLortu(req, res, next) {
    try {
        res.json({ success: true, data: { id: await idLortu(req.session.userId) }, message: "Partekatzearen egoera" })
    } catch (err) {
        next(err)
    }
}

async function partekatu(req, res, next) {
    try {
        // Esteka badago, bera mantendu
        await User.updateOne(
            { _id: req.session.userId, partekatzeId: null },
            { $set: { partekatzeId: crypto.randomBytes(16).toString('hex') } }
        )
        res.status(201).json({ success: true, data: { id: await idLortu(req.session.userId) }, message: "Bilduma partekatuta" })
    } catch (err) {
        next(err)
    }
}

async function desaktibatu(req, res, next) {
    try {
        await User.updateOne({ _id: req.session.userId }, { $unset: { partekatzeId: 1 } })
        res.json({ success: true, data: { id: null }, message: "Esteka desaktibatuta" })
    } catch (err) {
        next(err)
    }
}

async function orriaErakutsi(req, res, next) {
    try {
        const user = await User.findOne({ partekatzeId: req.params.id })
        if (!user) {
            return res.status(404).render('partekatua', { izena: null, bilduma: [] })
        }
        const bilduma = await UserItem.find({ user: user._id }).sort({ dateSaved: -1 }).populate('item')
        res.render('partekatua', { izena: user.name, bilduma: bilduma.filter(u => u.item) })
    } catch (err) {
        next(err)
    }
}

module.exports = { egoeraLortu, partekatu, desaktibatu, orriaErakutsi }
