const express = require('express')
const { idBalidazioa, erroreakEgiaztatu, userZerrendaBalidazioa, userSortuBalidazioa, userOrdezkatuBalidazioa } = require('../middleware/balidazioa')
const { zerrenda, lortuBat, sortu, ordezkatu, ezabatu } = require('./apiKontrolatzailea')

const router = express.Router();

router.get('/', userZerrendaBalidazioa, erroreakEgiaztatu, zerrenda)

router.get('/:id', idBalidazioa, erroreakEgiaztatu, lortuBat)

router.post('/', userSortuBalidazioa, erroreakEgiaztatu, sortu)

router.put('/:id', userOrdezkatuBalidazioa, erroreakEgiaztatu, ordezkatu)

router.delete('/:id', idBalidazioa, erroreakEgiaztatu, ezabatu)

module.exports = router;
