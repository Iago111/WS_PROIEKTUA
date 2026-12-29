const multer = require('multer');
const path = require('path');

// Luzapena fitxategiaren motatik hartzen da, ez izenetik
const LUZAPENAK = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
    'image/gif': '.gif'
};
const imagesDir = path.join(__dirname, '../../public/images');

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, imagesDir);
    },
    filename: function (req, file, cb) {
        const ext = LUZAPENAK[file.mimetype];
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, `item-${uniqueSuffix}${ext}`);
    }
});

function fileFilter(req, file, cb) {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        const err = new Error('Irudi baliozkoa bakarrik igo daiteke');
        err.status = 400;
        cb(err, false);
    }
}

const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 }
});

module.exports = upload;
