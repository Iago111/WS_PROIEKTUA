const config = require('../backend/src/config')
const mongoose = require('../backend/node_modules/mongoose')
const fs = require('fs');
const path = require('path')
const Item = require('../backend/src/items/Item');

async function seed(){
    try{  
        await mongoose.connect(config.mongodbUri)

        const bidea = path.join(__dirname, 'data/items.json')
        const edukia = fs.readFileSync(bidea, 'utf-8')

        const itemak = JSON.parse(edukia)

        for (const i of itemak){
            const jokalaria = await Item.findOne({apiId: {$eq: i.apiId}})
            if (!jokalaria){
                const berria = await Item.create(i)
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



