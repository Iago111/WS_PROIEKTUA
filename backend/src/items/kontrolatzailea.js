const fs = require('fs/promises');
const path = require('path');
const { matchedData } = require('express-validator');
const Item = require('./Item');
const UserItem = require('../userItem/UserItem');

const imagesDir = path.join(__dirname, '../../public/images');

function irudiFitxategiBidea(irudiaUrl) {
  if (!irudiaUrl || !irudiaUrl.startsWith('/images/')) return null;
  return path.join(imagesDir, path.basename(irudiaUrl));
}

async function ezabatuFitxategia(fitxategiBidea) {
  if (!fitxategiBidea) return;
  try {
    await fs.unlink(fitxategiBidea);
  } catch (err) {
    if (err.code !== 'ENOENT') {
      console.error('Errorea irudia ezabatzean:', err);
    }
  }
}

// Karaktere bereziak ( * ? ... testu arrunt gisa bilatzeko
function ihesRegex(testua) {
  return testua.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function getItems(req, res, next) {
  const { denboraldia, izena, taldea, q, eremua, ordena, dir, limit, page } = req.query;
  const filtro = {};
  if (denboraldia) { filtro.denboraldia = Number(denboraldia); }
  if (izena) {
    filtro.$or = [
      { izena: { $regex: ihesRegex(izena), $options: 'i' } },
      { abizena: { $regex: ihesRegex(izena), $options: 'i' } }
    ];
  }
  if (taldea) { filtro.taldea = { $regex: ihesRegex(taldea), $options: 'i' }; }

  // Bilaketa: q testua, eremua zehaztu gabe izen-abizenetan
  if (q) {
    const bilaketa = { $regex: ihesRegex(q), $options: 'i' };
    if (!eremua || eremua === 'izena') {
      filtro.$and = [{ $or: [{ izena: bilaketa }, { abizena: bilaketa }] }];
    } else {
      filtro.$and = [{ [eremua]: bilaketa }];
    }
  }

  // Ordenazioa (berdinketetan _id, orrien artean ez errepikatzeko)
  const ordenazioa = {};
  if (ordena) { ordenazioa[ordena] = dir === 'desc' ? -1 : 1; }
  ordenazioa._id = 1;

  // Orrikatzea: limit eta page gabe, guztiak (0 = mugarik gabe)
  let kopurua = Number(limit) || 0;
  if (page && !limit) { kopurua = 20; }
  const saltatu = page ? (Number(page) - 1) * kopurua : 0;

  try {
    const item = await Item.find(filtro)
      .sort(ordenazioa)
      .collation({ locale: 'es' }) // azentudun izenak ondo ordenatzeko
      .skip(saltatu)
      .limit(kopurua);
    res.json({ success: true, data: item, message: "Bilaketa eginda" });
  } catch (err) {
    next(err);
  }
}

async function getItemById(req, res, next) {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      const errorea = new Error("item ez da aurkitu");
      errorea.status = 404;
      errorea.code = "ITEM ID ERROR";
      return next(errorea);
    }
    res.json({ success: true, data: item, message: "Bilaketa eginda" });
  } catch (err) {
    next(err);
  }
}

async function createItem(req, res, next) {
  try {
    if (!req.file) {
      const errorea = new Error("Irudia derrigorrezkoa da");
      errorea.status = 400;
      errorea.code = "IMAGE REQUIRED";
      return next(errorea);
    }

    const apiId = `custom-${Date.now()}-${Math.round(Math.random() * 1e6)}`;
    const irudia = `/images/${req.file.filename}`;

    const item = await Item.create({
      ...req.body,
      apiId,
      irudia
    });

    res.status(201).json({ success: true, data: item, message: "Item sortuta" });
  } catch (err) {
    if (req.file) await ezabatuFitxategia(req.file.path);
    next(err);
  }
}

async function replaceItem(req, res, next) {
  try {
    if (!req.file) {
      const errorea = new Error("Irudia derrigorrezkoa da");
      errorea.status = 400;
      errorea.code = "IMAGE REQUIRED";
      return next(errorea);
    }

    const aurrekoa = await Item.findById(req.params.id);
    if (!aurrekoa) {
      if (req.file) await ezabatuFitxategia(req.file.path);
      const errorea = new Error("item ez da aurkitu");
      errorea.status = 404;
      errorea.code = "ITEM ID ERROR";
      return next(errorea);
    }

    const irudia = req.file ? `/images/${req.file.filename}` : aurrekoa.irudia;

    const datuak = matchedData(req, { locations: ['body'] });
    // Talde bera bada, logoa mantendu
    if (datuak.taldea === aurrekoa.taldea) { datuak.taldeLogo = aurrekoa.taldeLogo; }

    const eguneratua = await Item.findOneAndReplace(
      { _id: req.params.id },
      { ...datuak, apiId: aurrekoa.apiId, irudia, createdAt: aurrekoa.createdAt },
      { returnDocument: 'after', runValidators: true }
    );

    if (req.file && aurrekoa.irudia !== irudia) {
      await ezabatuFitxategia(irudiFitxategiBidea(aurrekoa.irudia));
    }

    res.json({ success: true, data: eguneratua, message: "Item ordezkatuta" });
  } catch (err) {
    if (req.file) await ezabatuFitxategia(req.file.path);
    next(err);
  }
}

async function updateItem(req, res, next) {
  try {
    const eguneratua = await Item.findByIdAndUpdate(
      req.params.id,
      { $set: matchedData(req, { locations: ['body'] }) }, // balidatutako eremuak bakarrik
      { new: true, runValidators: true }
    );

    if (!eguneratua) {
      const errorea = new Error("item ez da aurkitu");
      errorea.status = 404;
      errorea.code = "ITEM ID ERROR";
      return next(errorea);
    }

    res.json({ success: true, data: eguneratua, message: "Item eguneratuta" });
  } catch (err) {
    next(err);
  }
}

async function deleteItem(req, res, next) {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      const errorea = new Error("item ez da aurkitu");
      errorea.status = 404;
      errorea.code = "ITEM ID ERROR";
      return next(errorea);
    }

    const userItemEmaitza = await UserItem.deleteMany({ item: item._id });
    await Item.findByIdAndDelete(item._id);
    await ezabatuFitxategia(irudiFitxategiBidea(item.irudia));

    res.json({
      success: true,
      data: {
        deletedItemId: item._id,
        deletedUserItems: userItemEmaitza.deletedCount
      },
      message: "Item eta lotutako datuak ezabatuta"
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getItems,
  getItemById,
  createItem,
  replaceItem,
  updateItem,
  deleteItem
};
