const bcrypt = require('bcryptjs')
const User = require('./User')
const config = require('../config')

// Zerbitzaria abiaraztean: adminik ez badago, .env-eko datuekin bat sortu
module.exports = async function adminHasieratu() {
    if (await User.exists({ role: 'admin' })) return
    if (!config.adminEmail || !config.adminPassword) {
        return console.log('Ez dago adminik: jarri ADMIN_EMAIL eta ADMIN_PASSWORD .env fitxategian')
    }
    const hash = await bcrypt.hash(config.adminPassword, 10)
    await User.create({ name: 'Admin', lastName: 'Nagusia', email: config.adminEmail, password: hash, role: 'admin' })
    console.log(`Admina sortuta: ${config.adminEmail}`)
}