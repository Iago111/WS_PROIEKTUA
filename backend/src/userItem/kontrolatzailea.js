const UserItem = require('./UserItem')
const Item = require('../items/Item')

async function itemakLortu(req,res,next){
    try{
        const { q, ordena = 'data', dir = 'beherantz' } = req.query
        let lista = (await UserItem.find({user: req.session.userId}).populate('item')).filter(u => u.item)

        if (typeof q === 'string' && q.trim()) {
            const t = q.trim().toLowerCase()
            lista = lista.filter(u => `${u.item.izena} ${u.item.abizena || ''}`.toLowerCase().includes(t))
        }

        const balioa = {
            izena: u => `${u.item.izena} ${u.item.abizena || ''}`.toLowerCase(),
            balorazioa: u => u.rating ?? 0,
            golak: u => u.item.golak ?? 0,
            data: u => u.dateSaved.getTime()
        }[ordena] || (u => u.dateSaved.getTime())
        const n = dir === 'gorantz' ? 1 : -1
        lista.sort((a, b) => { const x = balioa(a), y = balioa(b); return (x < y ? -1 : x > y ? 1 : 0) * n })

        res.status(200).json({ success: true, data: lista, message: "Bilaketa eginda" })
    }catch(err){
        next(err)
    }
}

async function itemGehitu(req,res, next){
    try{    
        const item = await Item.findById(req.body.item)
        if(!item){
            return res.status(404).json({
                    success: false,
                    error: {
                        code: "NOT FOUND",
                        message: "Item ez da aurkitu",
                        details: []
                    }})
        }
        const ok = await UserItem.findOne({$and: [{item: req.body.item}, {user: req.session.userId}]}) 
        if(ok){
            return res.status(409).json({
                    success: false,
                    error: {
                        code: "CONFLICT",
                        message: "Item hori badago gordeta",
                        details: []
                    }
                })
        }
        const userItem=await UserItem.create({
            user: req.session.userId,
            item: req.body.item,
            rating: req.body.balorazioa,
            comment: req.body.iruzkina
        })
        res.status(201).json({
            "success": true,
            "data": userItem,
            "message": "Ondo sortu da"
        })
    }catch(err){
        next(err)
    }
}

async function itemEguneratu(req,res,next){
    try{
        const userItem = await UserItem.findOneAndUpdate({
           $and: [{_id: req.params.id}, {user: req.session.userId}]
        },
        {
          $set: {comment: req.body.iruzkina, rating: req.body.balorazioa} 
        },
        {
            returnDocument: "after", 
             runValidators: true
        })
        if(!userItem){
            return res.status(404).json({
                    success: false,
                    error: {
                        code: "NOT FOUND",
                        message: "Item ez da aurkitu",
                        details: []
                    }})
        }
        res.status(200).json({
            "success": true,
            "data": userItem,
            "message": "Ondo eguneratu da"
        })
    }catch(err){
        next(err)
    }
}

async function ezabatuItemBat(req, res, next){
    try{
        const ezabatuta = await UserItem.findOneAndDelete({$and: [{_id: req.params.id}, {user: req.session.userId}]})
         if(!ezabatuta){
            return res.status(404).json({
                    success: false,
                    error: {
                        code: "NOT FOUND",
                        message: "Item ez da aurkitu",
                        details: []
                    }})
        }
        res.status(200).json({
            "success": true,
            "data": ezabatuta,
            "message": "Ondo ezabatu da"
        })
    }catch(err){
        next(err)
    }
}

async function ezabatuGuztiak(req,res,next){
    try{
        const ezabatutak = await UserItem.deleteMany({user: req.session.userId})
        res.status(200).json({
            "success": true,
            "data": ezabatutak,
            "message": `${ezabatutak.deletedCount} elementu ezabatu dira`
        })
    }catch(err){
        next(err)
    }
}

module.exports = {itemakLortu, itemGehitu,itemEguneratu,ezabatuItemBat,ezabatuGuztiak}