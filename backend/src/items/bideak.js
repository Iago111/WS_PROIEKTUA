const express = require('express')
const {itemBalidazioa, idBalidazioa, erroreakEgiaztatu} = require('../middleware/balidazioa')
const { getItems, getItemById } = require('./kontrolatzaile')

const router = express.Router();

router.get('/', itemBalidazioa, erroreakEgiaztatu, getItems)

router.get('/:id', idBalidazioa,erroreakEgiaztatu, getItemById)

module.exports = router;