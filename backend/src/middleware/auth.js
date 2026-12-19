const isAuthenticated = (req, res, next) => {
if (req.session.user) {
    next(); // jarraitu
} else {
    if (req.originalUrl.startsWith('/api')){  /// api/bildua eta api/items kontzebatzen du
        return res.status(401).json({error: 'logeatu mesedez'})
    }
    res.redirect('/login'); // login-era
}
}

module.exports = isAuthenticated