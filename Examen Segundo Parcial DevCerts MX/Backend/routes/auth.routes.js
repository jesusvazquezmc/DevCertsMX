const express = require("express");
const router = express.Router();
const { login, logout, pay } = require("../controllers/auth.controller");

router.post("/login", login);
router.post("/logout", logout);
router.post("/pay", pay); // pago simulado (bandera booleana en servidor)

module.exports = router;
