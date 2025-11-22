
const mongoose = require('mongoose');
const Schema = new mongoose.Schema({
    title: String,
    price: Number,
    category: String,
    createdAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model('Item', Schema);
