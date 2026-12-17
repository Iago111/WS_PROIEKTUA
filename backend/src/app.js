var createError = require('http-errors');
var express = require('express');
var path = require('path');
const logger = require('./middleware/logger')
const itemRouter = require('./items/bideak');

var app = express();

app.use(logger) //hemen eskaera guztiak entzuteko

var indexRouter = express.static(path.join(__dirname, '../../frontend')) //statikoa bestelela ez ziren CSS, HTML importatuko
var imagesRouter = express.static(path.join(__dirname, '../public/images'))

app.use(express.json());

app.use('/', indexRouter)
app.use('/images', imagesRouter)
app.use('/api/items', itemRouter)

app.use(function(req, res, next) {
  next(createError(404));
});

app.use(require('./middleware/erroreak')) //azkena bestela ez luke salto egin

module.exports = app;

