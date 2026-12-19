const User = require('./User')
const bcrypt = require('bcryptjs');

async function register(req,res,next){
    try{
        const {username,lastname, email, password} = req.body;
        const ok = await User.findOne({email: email})
        if(ok){return res.status(409).json({error: 'email errrepikatua'})}
        const hash = await bcrypt.hash(password, 10);
        await User.create({name: username, lastName: lastname, email: email, password: hash}) //role ez da beharrezko 
        res.redirect('/login')
    }catch(err){
        next(err)
    }
}

async function login(req, res, next){
    try{
        const {email, password} = req.body;
        const user = await User.findOne({email: email}).select('+password')
        const ok=user && await bcrypt.compare(password, user.password)
        if(!ok){return res.status(401).send('Datu okerrak')}
        req.session.userId = user._id
        req.session.user = user.name;
        req.session.role = user.role;
        res.redirect('/')
    }catch(err){
        next(err)
    }
}
async function logout(req,res,next){
    try{
        req.session.destroy((err)=>{
            if(err){
                return res.status(500).json({ error: 'Ezin da sesioa amaitu' });
            }
            res.redirect('/')})
    }catch(err){
        next(err)
    }
}

async function update(req, res, next){
    try{
        const {name,lastName,email,password} = req.body;
        const update = {name, lastName, email}
        if(password){
            const hash = await bcrypt.hash(password, 10);
            update.password = hash
        }
        const ok = await User.findOne({
        email: email,
        _id: { $ne: req.session.userId} 
        });       
        if(ok){return res.status(409).json({error: 'email hori badau autatuta'})}
        await User.updateOne(
            {_id: req.session.userId},
            {$set : update}
        )
        req.session.user=name
        res.redirect('/')
    }catch(err){
        next(err)
    }
}

async function profila(req,res,next){
    try{
        const user = await User.findById(req.session.userId)
        if (!user){return res.status(404).json({error: 'Erabiltzailea ez aurkitua'})}
        res.render('profila', {
                name: user.name,
                lastName: user.lastName,
                email: user.email
        })
    }catch(err){
        next(err)
    }
}
module.exports = { register, login, logout, update, profila};
