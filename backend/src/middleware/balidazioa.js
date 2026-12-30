const {query, param, body, validationResult } = require('express-validator');
const Item = require('../items/Item')

const idBalidazioa = [
    param("id").isMongoId().withMessage("Id baliogabea")
]

const BILAKETA_EREMUAK = ['izena', 'taldea', 'nazionalitatea', 'posizioa']
const ORDENA_EREMUAK = ['izena', 'abizena', 'taldea', 'adina', 'partidak', 'minutuak', 'golak', 'asistentziak']

const itemBalidazioa = [
    query("denboraldia").optional().isInt({min:2000,max:2100}),
    query("izena").optional().isString().trim().notEmpty().isLength({min:1, max:20}),
    query("taldea").optional().isString().trim().notEmpty().isLength({min:1,max:20}),
    query("q").optional().isString().trim().isLength({max:60}),
    query("eremua").optional().isIn(BILAKETA_EREMUAK).withMessage(`eremua: ${BILAKETA_EREMUAK.join(', ')}`),
    query("ordena").optional().isIn(ORDENA_EREMUAK).withMessage(`ordena: ${ORDENA_EREMUAK.join(', ')}`),
    query("dir").optional().isIn(['asc', 'desc']).withMessage("dir: asc, desc"),
    query("limit").optional().isInt({min:1,max:500}).withMessage("limit: 1 eta 500 artean"),
    query("page").optional().isInt({min:1,max:100000}).withMessage("page: 1 edo handiagoa"),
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


// 4. milestonea: /api/users (admin)
const ROLAK = ['user', 'admin']

const userZerrendaBalidazioa = [
    query("q").optional().isString().trim().isLength({max:60}),
    query("role").optional().isIn(ROLAK).withMessage(`role: ${ROLAK.join(', ')}`)
]

const userDatuak = [
    body("name").isString().trim().notEmpty().withMessage("Izena derrigorrezkoa da").isLength({max:30}),
    body("lastName").optional().isString().trim().isLength({max:60}),
    body("email").isString().trim().isEmail().withMessage("Email ez da baliozkoa").toLowerCase(),
    body("role").isIn(ROLAK).withMessage(`role: ${ROLAK.join(', ')}`)
]

const userSortuBalidazioa = [
    ...userDatuak,
    body("password").isString().isLength({min:6}).withMessage("Pasahitzak gutxienez 6 karaktere")
]

// PUT: pasahitza aukerakoa (hutsik → ez aldatu)
const userOrdezkatuBalidazioa = [
    ...idBalidazioa,
    ...userDatuak,
    body("password").optional({values:'falsy'}).isString().isLength({min:6}).withMessage("Pasahitzak gutxienez 6 karaktere")
]

// 3. milestonea: erregistroa eta profila
const erregistroBalidazioa = [
    body("username").isString().trim().notEmpty().withMessage("Izena derrigorrezkoa da").isLength({max:30}).withMessage("Izena: gehienez 30 karaktere"),
    body("lastname").isString().trim().notEmpty().withMessage("Abizena derrigorrezkoa da").isLength({max:60}).withMessage("Abizena: gehienez 60 karaktere"),
    body("email").isString().trim().isEmail().withMessage("Email ez da baliozkoa").toLowerCase(),
    body("password").isString().isLength({min:6}).withMessage("Pasahitzak gutxienez 6 karaktere")
]

// Hutsik utzitako eremuak ez dira aldatzen
const profilaBalidazioa = [
    body("name").optional({values:'falsy'}).isString().trim().isLength({max:30}).withMessage("Izena: gehienez 30 karaktere"),
    body("lastName").optional({values:'falsy'}).isString().trim().isLength({max:60}).withMessage("Abizena: gehienez 60 karaktere"),
    body("email").optional({values:'falsy'}).isString().trim().isEmail().withMessage("Email ez da baliozkoa").toLowerCase(),
    body("password").optional({values:'falsy'}).isString().isLength({min:6}).withMessage("Pasahitzak gutxienez 6 karaktere")
]

const userItemBalidazioa = [
    body("item").isMongoId().withMessage("item: id baliogabea")
]


// 5. milestonea: katalogoaren kudeaketa (multipart: dena testu gisa iristen da)
const POSIZIOAK = Item.schema.path('posizioa').enumValues
const ESTATISTIKAK = ['partidak', 'hamaikakoa', 'minutuak', 'golak', 'tiroak', 'asistentziak',
    'txartelHoriak', 'txartelGorriak', 'paseak', 'paseGiltzarriak', 'faltak']

const testua = (eremua, max) => body(eremua).isString().trim().isLength({max}).withMessage(`${eremua}: gehienez ${max} karaktere`)
const zenbakia = (eremua, min, max) => body(eremua).isInt({min, max}).withMessage(`${eremua}: ${min} eta ${max} artean`).toInt()

// osoa=true: POST eta PUT (jokalari osoa); false: PATCH (bidalitako eremuak bakarrik)
function itemDatuak(osoa) {
    const behar = (araua) => osoa ? araua.notEmpty().withMessage("Derrigorrezkoa") : araua.optional()
    // formularioak hutsik bidaltzen ditu eremuak; PATCHen, aldiz, 0 eta "" benetako balioak dira
    const aukerakoa = (araua) => osoa ? araua.optional({values:'falsy'}) : araua.optional()
    return [
        behar(testua("izena", 100)),
        behar(testua("taldea", 100)),
        behar(zenbakia("denboraldia", 2000, 2100)),
        behar(body("posizioa").isIn(POSIZIOAK).withMessage(`posizioa: ${POSIZIOAK.join(', ')}`)),
        aukerakoa(testua("abizena", 100)),
        aukerakoa(zenbakia("adina", 14, 60)),
        aukerakoa(testua("nazionalitatea", 60)),
        aukerakoa(body("jaiotzeData").isISO8601().withMessage("jaiotzeData: UUUU-HH-EE")),
        aukerakoa(testua("jaiotzeLekua", 80)),
        aukerakoa(testua("jaiotzeHerrialdea", 60)),
        aukerakoa(testua("altuera", 20)),
        aukerakoa(testua("pisua", 20)),
        body("lesionatuta").optional().isBoolean().withMessage("lesionatuta: true edo false").toBoolean(),
        ...ESTATISTIKAK.map(e => aukerakoa(zenbakia(e, 0, 100000)))
    ]
}

const itemSortuBalidazioa = itemDatuak(true)
const itemOrdezkatuBalidazioa = [...idBalidazioa, ...itemDatuak(true)]
const itemAldatuBalidazioa = [...idBalidazioa, ...itemDatuak(false)]

// 6. milestonea: AAren iradokizunak
const iradokizunBalidazioa = [
    body("izena").isString().trim().isLength({min:2, max:200}).withMessage("Izena: 2 eta 200 karaktere artean")
]

module.exports = {
    idBalidazioa, itemBalidazioa, erroreakEgiaztatu,
    erregistroBalidazioa, profilaBalidazioa, userItemBalidazioa,
    userZerrendaBalidazioa, userSortuBalidazioa, userOrdezkatuBalidazioa,
    itemSortuBalidazioa, itemOrdezkatuBalidazioa, itemAldatuBalidazioa,
    iradokizunBalidazioa
};
