const express = require("express");
const router = express.Router();
const { startQuiz, submitAnswers, getConfig } = require("../controllers/questions.controller");
const { authRequired } = require("../middleware/auth.middleware");

router.get("/config", getConfig);
router.post("/start", authRequired, startQuiz);
router.post("/submit", authRequired, submitAnswers);

module.exports = router;
