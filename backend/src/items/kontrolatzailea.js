const fs = require('fs/promises');
const path = require('path');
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

async function getItems(req, res, next) {
  const { denboraldia, izena, taldea } = req.query;
  const filtro = {};
  if (denboraldia) { filtro.denboraldia = Number(denboraldia); }
  if (izena) {
    filtro.$or = [
      { izena: { $regex: izena, $options: 'i' } },
      { abizena: { $regex: izena, $options: 'i' } }
    ];
  }
  if (taldea) { filtro.taldea = { $regex: taldea, $options: 'i' }; }
  try {
    const item = await Item.find(filtro);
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
    const aurrekoa = await Item.findById(req.params.id);
    if (!aurrekoa) {
      if (req.file) await ezabatuFitxategia(req.file.path);
      const errorea = new Error("item ez da aurkitu");
      errorea.status = 404;
      errorea.code = "ITEM ID ERROR";
      return next(errorea);
    }

    const irudia = req.file ? `/images/${req.file.filename}` : aurrekoa.irudia;

    const eguneratua = await Item.findByIdAndUpdate(
      req.params.id,
      { ...req.body, apiId: aurrekoa.apiId, irudia },
      { new: true, runValidators: true, overwrite: true }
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
      { $set: req.body },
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
