module.exports = (err,req,res,next) =>{
    res.status(err.status || 500).json({
        "success": false,
        "error": {
        "code": err.code || "INTERNAL_ERROR",
        "message": err.message || "errore ezezaguna",
        "details": err.details || []
        }
    })
    //next gabe bidaiaren azkenengo puntua
}