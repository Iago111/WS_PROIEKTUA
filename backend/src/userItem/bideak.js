const express = require('express')
const isAuthenticated = require('../middleware/auth')
const {itemakLortu, itemGehitu,itemEguneratu,ezabatuItemBat,ezabatuGuztiak} = require('./kontrolatzailea')

const router = express.Router();
router.use(isAuthenticated)

router.get('/',itemakLortu)

router.post('/', itemGehitu)

router.patch('/:id', itemEguneratu)

router.delete('/:id', ezabatuItemBat)

router.delete('/', ezabatuGuztiak)

module.exports = router;