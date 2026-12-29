const path = require('path')
const express = require('express')
const isAuthenticated = require('../middleware/auth')
const { erregistroBalidazioa, profilaBalidazioa } = require('../middleware/balidazioa')
const { register, login, logout, update, profila } = require('./kontrolatzailea')

const router = express.Router();

router.post('/register', erregistroBalidazioa, register)

router.post('/login', login)

router.post('/logout',isAuthenticated, logout) //soilik loggeatuta dauden erabiltzaileak

router.post('/profila',isAuthenticated, profilaBalidazioa, update)

router.get('/profila', isAuthenticated, profila)

router.get('/register', (req,res)=> res.render('register'))

router.get('/login', (req,res)=>res.render('login'))


router.get(['/', '/index.html'], isAuthenticated, (req, res) => {res.sendFile(path.join(__dirname, '../../../frontend/index.html'));})

module.exports = router;