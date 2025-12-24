const express = require("express");
const router = express.Router();
const analysisController = require("../controller/analysis.controller");

router.get('/stats', analysisController)

module.exports = router