var createError = require('http-errors');
var express = require('express');
var path = require('path');
const logger = require('./middleware/logger')
const itemRouter = require('./items/bideak');
const userRouter = require('./users/bideak')
const userItemRouter = require('./userItem/bideak')
const session = require('express-session')
const MongoStore = require('connect-mongo').default;
const isAuthenticated = require('./middleware/auth')
const { isAdmin } = require('./middleware/auth')
const adminRouter = require('./admin/bideak')
const userApiRouter = require('./users/apiBideak')
const partekatu = require('./partekatu/bideak')
const iradokizunRouter = require('./iradokizunak/bideak')

require('dotenv').config({ path: path.join(__dirname, '../../.env') });


const app = express();

app.set('view engine', 'ejs');

app.set('views', path.join(__dirname, 'views'));

app.use(logger) //hemen eskaera guztiak entzuteko
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  rolling: true,
  cookie: {
    httpOnly: true,
    maxAge: 1000 * 60 * 60 // ordu 1
  },
  store: MongoStore.create({ mongoUrl: process.env.MONGODB_URI})
}));


var indexRouter = express.static(path.join(__dirname, '../../frontend')) //statikoa bestelela ez ziren CSS, HTML importatuko
var imagesRouter = express.static(path.join(__dirname, '../public/images'))

app.use(express.json());
app.use(express.urlencoded({ extended: true })); //HTML-tik req.body-ra

app.use('/', userRouter)
app.use('/', indexRouter)
app.use('/images', imagesRouter)
app.use('/public', express.static(path.join(__dirname, '../public'))) // admin orrien JavaScript-a
app.use('/partekatua', partekatu.orriRouter) // saiorik gabe
app.use('/admin', isAuthenticated, isAdmin, adminRouter)
app.use('/api', isAuthenticated)
app.use('/api/items', itemRouter)
app.use('/api/bilduma', userItemRouter)
app.use('/api/users', isAdmin, userApiRouter)
app.use('/api/partekatu', partekatu.apiRouter)
app.use('/api/iradokizunak', isAdmin, iradokizunRouter)
app.use(function(req, res, next) {
  next(createError(404));
});

app.use(require('./middleware/erroreak')) //azkena bestela ez luke salto egin

module.exports = app;

