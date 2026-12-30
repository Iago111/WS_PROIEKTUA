const express = require('express')
const { egoeraLortu, partekatu, desaktibatu, orriaErakutsi } = require('./kontrolatzailea')

// Jabearentzat: /api/partekatu (saioarekin)
const apiRouter = express.Router()
apiRouter.get('/', egoeraLortu)
apiRouter.post('/', partekatu)
apiRouter.delete('/', desaktibatu)

// Esteka duen edonorentzat: /partekatua/:id (saiorik gabe, irakurtzeko bakarrik)
const orriRouter = express.Router()
orriRouter.get('/:id', orriaErakutsi)

module.exports = { apiRouter, orriRouter }
