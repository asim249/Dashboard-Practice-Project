const customers = require('../models/customers.model');
const products = require('../models/products.model');
const orders = require('../models/orders.model');

const analysis = async (req, res) => {
    try {
        const customer = await customers.countDocuments();
        const product = await products.countDocuments();
        const order = await orders.countDocuments();

        // total Revenue
        const totalrevenue = await orders.aggregate([
            {
                $group: {
                    _id: null,
                    total: { $sum: '$totalAmount' }
                }
            },
            // {$unwind: '$total'},
            { $project: { _id: 0 } }
        ])

        // Sales PerDay / Month / Weekly

        const perDaySale = await orders.aggregate([
            {
                $addFields: {
                    createdAtDate: { $toDate: "$createdAt" }
                }
            },
            {
                $group: {

                    _id: {
                        date: { $dateToString: { format: "%Y-%m-%d", date: "$createdAtDate" } }
                    },
                    total: { $sum: '$totalAmount' }
                }
            },
            {
                $project: {
                    _id: 0,
                    date: "$_id.date",
                    total: 1
                }
            },
            { $sort: { date: 1 } }

        ]);

        // Monthly
        const MonthlySale = await orders.aggregate([
            {
                $addFields: {
                    createdAtDate: { $toDate: "$createdAt" }
                }
            },
            {
                $group: {
                    _id: {
                        month: { $dateToString: { format: "%Y-%m", date: "$createdAtDate" } }
                    },
                    total: { $sum: '$totalAmount' }
                }
            },
            {
                $project: {
                    _id: 0,
                    month: "$_id.month",
                    total: 1
                }
            },
            { $sort: { date: 1 } }
        ])

        // Yearly Sales
        const yearlySales = await orders.aggregate([
            {
                $addFields: {
                    createdAtDate: { $toDate: "$createdAt" }
                }
            },
            {
                $group: {
                    _id: {
                        year: { $dateToString: { format: "%Y", date: "$createdAtDate" } }
                    },
                    total: { $sum: '$totalAmount' }
                }
            },
            {
                $project: {
                    _id: 0,
                    year: "$_id.year",
                    total: 1
                }
            },
            { $sort: { date: 1 } }
        ])



        const topSelling = await orders.aggregate([
            { $unwind: "$items" },
            { $group: { _id: "$items.productId", totalSold: { $sum: "$items.qty" } } },
            { $lookup: { from: "products", localField: "_id", foreignField: "_id", as: "productInfo" } },
            { $unwind: "$productInfo" },
            { $project: { _id: 0, productId: "$_id", name: "$productInfo.name", totalSold: 1 } },
            { $sort: { totalSold: -1 } }
        ]);
        // Order By Status

        const orderByStatus = await orders.aggregate([
            {
                $group: {
                    _id: "$status",
                    count: { $sum: 1 }
                }
            },
            {
                $project: {
                    _id: 0,
                    status: "$_id",
                    count: 1
                }
            }
        ])

        // Customer Insight (which customer spend more money)
        const customerInsight = await orders.aggregate([
            {
                $group: {
                    _id: "$customerId",
                    totalSpent: { $sum: "$totalAmount" }
                }
            },
            {
                $lookup: {
                    from: "customers",
                    localField: "_id",
                    foreignField: "_id",
                    as: "customer"
                }
            },
            { $unwind: '$customer' },
            {
                $project: {
                    _id: 0,
                    name: "$customer.name",
                    totalSpent: 1
                }
            },
            { $sort: { totalSpent: -1 } }            

        ])

        // Category Wise Revenue
        const categoryRevenue = await orders.aggregate([
            { $unwind: '$items' },
            {
                $lookup: {
                    from: "products",
                    localField: "items.productId",
                    foreignField: "_id",
                    as: "product"
                }
            },
            {
                $unwind: '$product'
            },
            {
                $group: {
                    _id: "$product.category",
                    totalRevenue: { $sum: { $multiply: ["$items.qty", "$items.price"] } }
                }
            },
            {
                $project: {
                    _id: 0,
                    category: "$_id",
                    totalRevenue: 1
                }
            },
            { $sort: { totalRevenue: -1 } }
        ])

        // Low Stock Report
        const lowStock = await products.find(
            { stock: { $lt: 15 } },
            { name: 1, stock: 1, _id: 0 }
        ).sort({ stock: 1 })

        // AOV(Average Order Value)
        const averateOrderValue = await orders.aggregate([
            {
                $group: {
                    _id: null,
                    totalAmount: { $sum: "$totalAmount" },
                    totalOrders: { $sum: 1 }
                }
            },
            {
                $project: {
                    _id: 0,
                    totalOrders: 1,
                    totalAmount: 1,
                    AOV: { $divide: ["$totalAmount", "$totalOrders"] }
                }
            }
        ])

        // City Wise Sale
        const cityWiseSale = await orders.aggregate([
            {
                $lookup:{
                    from: 'customers',
                    localField: 'customerId',
                    foreignField: '_id',
                    as: 'customer'
                }
            },
    { $unwind: "$customer" },
            {
                $group: {
                    _id: "$customer.city",
                    total: { $sum: "$totalAmount" }
                }
            },
            {$sort: {total: -1}},
            {
                $project: {
                    _id: 0,
                    city: "$_id",
                    total: 1
                }
            }
        ])





        res.json({
            customer,
            product,
            order,
            totalrevenue,
            perDaySale,
            MonthlySale,
            yearlySales,
            topSelling,
            orderByStatus,
            customerInsight,
            categoryRevenue,
            lowStock,
            averateOrderValue,
            cityWiseSale
        });
    } catch (error) {
        console.log(error);
        res.status(400).json({ error: error.message });
    }
}


module.exports = analysis




