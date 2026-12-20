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

module.exports = isAuthenticated