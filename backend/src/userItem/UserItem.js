const mongoose = require('mongoose')

const UserItemSchema = new mongoose.Schema({
user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
item: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
rating: { type: Number, min: 1, max: 5, default: 3},
comment: { type: String, maxlength: 500, default: ""},
dateSaved: { type: Date, default: Date.now }
});
UserItemSchema.index({ user: 1, item: 1 }, { unique: true });


const UserItem = mongoose.model('UserItem', UserItemSchema);

module.exports = UserItem