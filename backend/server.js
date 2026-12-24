const connectDB = require('mongoose');
const config = require('./src/config');
const app = require('./src/app');
const adminHasieratu = require('./src/users/adminHasieratu');

async function start(){
    try{
        await connectDB.connect(config.mongodbUri)
        await adminHasieratu()
        app.listen(config.port, ()=> console.log(`Zerbitzaria: http://localhost:${config.port}`));
    }catch(err){
        console.log(err)
        process.exit(1)
    }
    //finally ez, conexio itxiko zen, zerbitzaria behin piztuta
}

start()