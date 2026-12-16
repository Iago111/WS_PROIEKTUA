const path = require('path')

require('dotenv').config({ path: path.join(__dirname, '../../.env') });

if(!process.env.MONGODB_URI){throw new Error('ez dago MONGODB_URI')}

const conexioa = {port: process.env.PORT || 3000 , mongodbUri: process.env.MONGODB_URI}

module.exports = conexioa
