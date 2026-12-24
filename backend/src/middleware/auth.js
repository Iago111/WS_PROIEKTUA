const User = require('../users/User')

const isAuthenticated = (req, res, next) => {
if (req.session.userId) {
    next(); // jarraitu
} else {
    if (req.originalUrl.startsWith('/api')){  /// api/bildua eta api/items kontzebatzen du
        return res.status(401).json({ success: false, error: { code: "ERROR", message: "erregistratu", details: []  } })
    }
    res.redirect('/login'); // login-era
}
}

// Rola datu-basetik irakurri (sesioan gordetakoa zaharkituta egon daiteke)
const isAdmin = async (req, res, next) => {
    try {
        const user = await User.findById(req.session.userId)
        if (user && user.role === 'admin') return next()
        if (req.originalUrl.startsWith('/api')) {
            return res.status(403).json({ success: false, error: { code: "FORBIDDEN", message: "Administratzaileentzat bakarrik", details: [] } })
        }
        res.status(403).send('Administratzaileentzat bakarrik')
    } catch (err) {
        next(err)
    }
}

module.exports = isAuthenticated
module.exports.isAdmin = isAdmin
