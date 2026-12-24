const fs = require('fs')

module.exports = (err,req,res,next) =>{
    if (req.file) fs.unlink(req.file.path, () => {}) // eskaerak huts egin badu, igotako irudia ez gorde

    let status = err.status || 500
    let code = err.code
    let message = err.message
    let details = err.details || []

    // Erabiltzailearen datu okerrak: 400/409, ez 500
    if (err.name === 'ValidationError') {
        status = 400
        code = "VALIDATION ERROR"
        message = "Baliozkoa ez diren datuak"
        details = Object.values(err.errors).map(e => ({ path: e.path, msg: e.message }))
    } else if (err.name === 'CastError') {
        status = 400
        code = "VALIDATION ERROR"
        message = `${err.path} baliogabea`
    } else if (err.code === 11000) {
        status = 409
        code = "CONFLICT"
        message = "Badago jada"
        details = [err.keyValue]
    } else if (err.name === 'MulterError') {
        status = 400
        code = "INVALID FILE"
        message = err.code === 'LIMIT_FILE_SIZE' ? "Irudiak gehienez 2 MB" : err.message
    } else if (status === 404 && !code) {
        code = "NOT FOUND"
    }

    res.status(status).json({
        "success": false,
        "error": {
        "code": code || "INTERNAL_ERROR",
        "message": message || "errore ezezaguna",
        "details": details
        }
    })
    //next gabe bidaiaren azkenengo puntua
}
