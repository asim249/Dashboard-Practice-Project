const mongoose = require('mongoose');


const productSchema = new mongoose.Schema({
    _id: mongoose.Schema.Types.ObjectId,
    name: String,
    price: Number,
    category: String,
    stock: Number
});

const products = mongoose.model("Product", productSchema);
module.exports = products;