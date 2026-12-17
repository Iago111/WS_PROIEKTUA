module.exports=(req, res, next)=>{
    const hasiera = new Date()
    res.on("finish", ()=>{
        const iraupena = new Date()-hasiera;
        console.log(`Metodoa: ${req.method}, Bidea: ${req.originalUrl}, Egoera-kodea: ${res.statusCode},Iraupena: ${iraupena} ms`)
    })
    next()
}