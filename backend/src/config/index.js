const path = require('path')

require('dotenv').config({ path: path.join(__dirname, '../../.env') });

if(!process.env.MONGODB_URI){throw new Error('ez dago MONGODB_URI')}

const conexioa = {port: process.env.PORT || 3000 , mongodbUri: process.env.MONGODB_URI,
    adminEmail: process.env.ADMIN_EMAIL, adminPassword: process.env.ADMIN_PASSWORD}

module.exports = conexioa
