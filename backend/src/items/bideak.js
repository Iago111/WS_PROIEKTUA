const express = require('express');
const upload = require('../middleware/upload');
const { isAdmin } = require('../middleware/auth');
const {
    itemBalidazioa,
    idBalidazioa,
    itemSortuBalidazioa,
    itemOrdezkatuBalidazioa,
    itemAldatuBalidazioa,
    erroreakEgiaztatu
} = require('../middleware/balidazioa');
const {
    getItems,
    getItemById,
    createItem,
    replaceItem,
    updateItem,
    deleteItem
} = require('./kontrolatzailea');

const router = express.Router();

router.get('/', itemBalidazioa, erroreakEgiaztatu, getItems);
router.get('/:id', idBalidazioa, erroreakEgiaztatu, getItemById);

router.post('/', isAdmin, upload.single('irudia'), itemSortuBalidazioa, erroreakEgiaztatu, createItem);
router.put('/:id', isAdmin, idBalidazioa, upload.single('irudia'), itemOrdezkatuBalidazioa, erroreakEgiaztatu, replaceItem);
router.patch('/:id', isAdmin, idBalidazioa, itemAldatuBalidazioa, erroreakEgiaztatu, updateItem);
router.delete('/:id', isAdmin, idBalidazioa, erroreakEgiaztatu, deleteItem);

module.exports = router;
