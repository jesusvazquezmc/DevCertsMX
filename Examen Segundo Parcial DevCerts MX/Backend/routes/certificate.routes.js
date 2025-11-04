const express = require("express");
const router = express.Router();
const { getPdf } = require("../controllers/certificate.controller");
const { authRequired } = require("../middleware/auth.middleware");

router.get("/pdf", authRequired, getPdf);

module.exports = router;
