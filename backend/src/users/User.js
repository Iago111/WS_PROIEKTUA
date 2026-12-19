const mongoose = require('mongoose')

const UserSchema = new mongoose.Schema({
    name: {
        type: String, 
        required: [true, 'Izena derrigorrezkoa da'],
        lowercase: true,
        trim: true,
        maxLength: 30
    },
    lastName:{
        type: String, 
        lowercase: true,
        trim: true
    },
    email:{
        type: String, 
        required: [true, 'email derrigorrezkoa da'],
        lowercase: true,
        trim: true,
        maxLength: 254,
        match: [/^\S+@\S+\.\S+$/, 'Email ez da baliozkoa'],
        unique: true
    },
    password: { 
        type: String,
        required: true,
        select: false // Kontsultetan ez agertzeko
    },
    role:{
        type: String,
        required: true,
        enum: ['user','admin'],
        default: 'user'
    }

}, {
    timestamps: true,
})

const User = mongoose.model('UserItem', UserSchema);

module.exports = User