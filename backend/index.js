const express = require("express");
const app = express();
const path = require("path");
const connectDB = require('./config/database.config')
const stats = require('./routes/analysis.route')
const cors = require('cors')

connectDB();

// middleware
app.use(cors())
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, "public")));

app.use('/api/stat', stats)

app.listen(2000, () => {
    console.log("Server started on port 2000");
});