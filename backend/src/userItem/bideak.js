const express = require('express')
const isAuthenticated = require('../middleware/auth')
const { userItemBalidazioa, erroreakEgiaztatu } = require('../middleware/balidazioa')
const {itemakLortu, itemGehitu,itemEguneratu,ezabatuItemBat,ezabatuGuztiak} = require('./kontrolatzailea')

const router = express.Router();
router.use(isAuthenticated)

router.get('/',itemakLortu)

router.post('/', userItemBalidazioa, erroreakEgiaztatu, itemGehitu)

router.patch('/:id', itemEguneratu)

router.delete('/:id', ezabatuItemBat)

router.delete('/', ezabatuGuztiak)

module.exports = router;