const Item = require('./Item')

async function getItems(req,res,next){
    const { denboraldia, izena, taldea } = req.query
    const filtro = {}
    if(denboraldia){ filtro.denboraldia = Number(denboraldia)}
    if (izena) {
    filtro.$or = [
        { izena: { $regex: izena, $options: 'i' } },
        { abizena: { $regex: izena, $options: 'i' } }
    ];
    }   
    if(taldea){filtro.taldea= { $regex: taldea, $options: 'i' }}
    try{
       const item = await Item.find(filtro)
       res.json({ "success": true,
            "data": item,
            "message": "Bilaketa eginda" })
    }catch(err){
        next(err)
    }
}

async function getItemById(req, res,next){
    try{
        const item = await Item.findById(req.params.id)
        if(!item){
            const errorea = new Error("item ez da aurkitu")
            errorea.status = 404
            errorea.code = "ITEM ID ERROR"
            return next(errorea) //kodea ez jarraitzeko
        }
        res.json({
            "success": true,
            "data": item,
            "message": "Bilaketa eginda"
        })
    }catch(err){
        next(err)
    }
}

module.exports = {getItems, getItemById}