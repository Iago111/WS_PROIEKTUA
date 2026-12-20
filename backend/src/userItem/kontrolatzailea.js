const UserItem = require('./UserItem')

async function itemakLortu(req,res,next){
    try{
        const userItem= await UserItem.find({user: req.session.userId}).populate('item')
        res.status(200).json({
            "success": true,
            "data": userItem,
            "message": "Bilaketa eginda"
        })
    }catch(err){
        next(err)
    }
}

async function itemGehitu(req,res, next){
    try{    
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