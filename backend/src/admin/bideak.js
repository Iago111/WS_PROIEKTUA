const express = require('express')
const Item = require('../items/Item')

// Zerbitzariak orriak bakarrik ematen ditu; orriko JavaScript-ak /api/users eta /api/items erabiltzen ditu
const router = express.Router();

router.get('/', (req, res) => res.render('admin/index'))

router.get('/users', (req, res) => res.render('admin/users', { nireId: req.session.userId }))

router.get('/items', (req, res) => res.render('admin/items', { posizioak: Item.schema.path('posizioa').enumValues }))


module.exports = router;
