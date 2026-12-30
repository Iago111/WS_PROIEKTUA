const express = require('express')
const { iradokizunBalidazioa, erroreakEgiaztatu } = require('../middleware/balidazioa')
const { iradoki } = require('./kontrolatzailea')

const router = express.Router()

router.post('/', iradokizunBalidazioa, erroreakEgiaztatu, iradoki)

module.exports = router
