const mongoose = require('mongoose');


const orderSchema = new mongoose.Schema({
    _id: mongoose.Schema.Types.ObjectId,
    name: String,
    email: String,
    city: String
});

const customers = mongoose.model("Customers", orderSchema);
module.exports = customers;
