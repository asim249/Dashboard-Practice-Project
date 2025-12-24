const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
    _id: mongoose.Schema.Types.ObjectId,
    customerId: mongoose.Schema.Types.ObjectId,
    items: [{
        productId: mongoose.Schema.Types.ObjectId,
        qty: Number,
        price: Number
    }],
    totalAmount: Number,
    status: String,
    createdAt: Date
});

const order = mongoose.model("Order", customerSchema);
module.exports = order;