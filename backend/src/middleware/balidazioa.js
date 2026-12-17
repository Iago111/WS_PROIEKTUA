const {query, param, validationResult } = require('express-validator');

const idBalidazioa = [
    param("id").isMongoId().withMessage("Id baliogabea")
]

const itemBalidazioa = [
    query("denboraldia").optional().isInt({min:2000,max:2100}),
    query("izena").optional().isString().trim().notEmpty().isLength({min:1, max:20}),
    query("taldea").optional().isString().trim().notEmpty().isLength({min:1,max:20}),
]

const erroreakEgiaztatu = (req, res, next) => {
  // TODO
  const result = validationResult(req)
  if(result.isEmpty()){return next()}
  const err = new Error("Baliozkoa ez diren datuak")
  err.status = 400
  err.code = "VALIDATION ERROR"
  err.details = result.array()
  next(err);
};

module.exports = { idBalidazioa, itemBalidazioa, erroreakEgiaztatu };