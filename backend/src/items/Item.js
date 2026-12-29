const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema(
  {
    apiId: {
      type: String,
      required: [true, 'id derrigorrezkoa da'],
      unique: true,
      trim: true,
    },
    izena: {
      type: String,
      required: [true, 'izena derrigorrezkoa da'],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    abizena: {
      type: String,
      trim: true,
      default: '',
      maxlength: 100,
    },
    denboraldia: {
      type: Number,
      required: true,
      min: 2000,
      max: 2100,
    },
    irudia: {
      type: String,
      required: [true, 'irudia derrigorrezkoa da'],
      trim: true,
    },
    adina: {
      type: Number,
      min: 14,
      max: 60,
    },
    nazionalitatea: {
      type: String,
      trim: true,
    },
    jaiotzeData: {
      type: Date,
    },
    jaiotzeLekua: {
      type: String,
      trim: true,
    },
    jaiotzeHerrialdea: {
      type: String,
      trim: true,
    },
    altuera: {
      type: String,
      trim: true,
    },
    pisua: {
      type: String,
      trim: true,
    },
    lesionatuta: {
      type: Boolean,
      default: false,
    },
    taldea: {
      type: String,
      required: [true, 'taldea derrigorrezkoa da'],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    taldeLogo: {
      type: String,
      trim: true,
    },
    posizioa: {
      type: String,
      required: [true, 'posizioa derrigorrezkoa da'],
      enum: {
        values: ['Goalkeeper', 'Defender', 'Midfielder', 'Forward', 'Attacker'],
        message: '{VALUE} ez da posizio balioduna',
      },
    },
    // Estatistikak
    partidak: { type: Number, min: 0, default: 0 },
    hamaikakoa: { type: Number, min: 0, default: 0 },
    minutuak: { type: Number, min: 0, default: 0 },
    golak: { type: Number, min: 0, default: 0 },
    tiroak: { type: Number, min: 0, default: 0 },
    asistentziak: { type: Number, min: 0, default: 0 },
    txartelHoriak: { type: Number, min: 0, default: 0 },
    txartelGorriak: { type: Number, min: 0, default: 0 },
    paseak: { type: Number, min: 0, default: 0 },
    paseGiltzarriak: { type: Number, min: 0, default: 0 },
    faltak: { type: Number, min: 0, default: 0 },
  },
  {
    timestamps: true,
  }
);

const Item = mongoose.model('Item', itemSchema);

module.exports = Item;