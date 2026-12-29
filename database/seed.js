const config = require('../backend/src/config')
const mongoose = require('../backend/node_modules/mongoose')
const fs = require('fs');
const path = require('path')
const Item = require('../backend/src/items/Item');
const User = require('../backend/src/users/User')
const UserItem = require('../backend/src/userItem/UserItem')
const bcrypt = require('../backend/node_modules/bcryptjs')

async function seed(){
    try{  
        await mongoose.connect(config.mongodbUri)

        // Katalogoa beteta badago, ez kargatu ezer: ezabatutakoak berriro agertuko lirateke
        const kopurua = await Item.countDocuments()
        if (kopurua > 0) {
            console.log('Seed: katalogoa beteta dago, ez da ezer kargatu')
            return
        }

        const bidea = path.join(__dirname, 'data/items.json')
        const edukia = fs.readFileSync(bidea, 'utf-8')

        const itemak = JSON.parse(edukia)

        for (const i of itemak){
            const jokalaria = await Item.findOne({apiId: {$eq: i.apiId}})
            if (!jokalaria){
                const berria = await Item.create(i)
            }
        }
        
                const lehenak = await Item.find().sort({ _id: 1 }).limit(5)
        const erabiltzaileak = [
            { name: 'Demo', lastName: 'Erabiltzailea', email: 'demo@demo.com', password: 'demo1234',
              bilduma: [[0, 5, 'Nire gogokoena'], [1, 4, 'Oso ona']] },
            { name: 'Ane', lastName: 'Etxeberria', email: 'ane@demo.com', password: 'ane12345',
              bilduma: [[0, 2, 'Ez nau konbentzitzen'], [2, 5, 'Bikaina']] }
        ]
        
        for (const e of erabiltzaileak) {
            let user = await User.findOne({ email: e.email })
            if (!user) {
                user = await User.create({ name: e.name, lastName: e.lastName, email: e.email,
                                           password: await bcrypt.hash(e.password, 10) })
            }
            for (const [pos, rating, comment] of e.bilduma) {
                await UserItem.updateOne(
                    { user: user._id, item: lehenak[pos]._id },
                    { $setOnInsert: { rating, comment } },
                    { upsert: true }
                )
            }
        }
    }catch(err){
        console.log(err)
    }
    finally{
        await mongoose.disconnect()
    }

}

seed();



