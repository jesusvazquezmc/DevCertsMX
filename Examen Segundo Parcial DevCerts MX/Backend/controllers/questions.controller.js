// backend/controllers/questions.controller.js
const QUESTIONS = require("../data/questions");
const users = require("../data/users");

// configuración del examen
const EXAM_CONFIG = {
  certificationName: "JS/Node Certification (Activa)",
  durationSeconds: 600,
  passScore: 6
};

// util: barajar
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const getConfig = (req, res) => {
  res.json({ ok: true, ...EXAM_CONFIG });
};

const startQuiz = (req, res) => {
  console.log("Acceso a /api/questions/start - DevCerts MX");
  const mem = req.app.get("memory");
  const { userId } = req.session;

  const pay = mem.payments.get(userId);
  if (!pay || !pay.paid) {
    return res.status(403).json({ ok: false, message: "Debe realizar el pago antes de iniciar el examen." });
  }

  const session = req.session;
  if (session.submitted || session.attempt) {
    return res.status(400).json({ ok: false, message: "El examen solo se puede aplicar una vez." });
  }

  const pool = shuffle(QUESTIONS).slice(0, 8).map(q => ({
    id: q.id,
    text: q.text,
    options: shuffle(q.options)
  }));

  session.attempt = {
    questions: pool,
    startedAt: Date.now()
  };

  res.status(200).json({
    ok: true,
    message: "Preguntas listas. ¡Éxito!",
    questions: pool
  });
};

const submitAnswers = (req, res) => {
  console.log("Acceso a /api/questions/submit - DevCerts MX");
  console.log("JSON recibido del frontend:", req.body);

  const mem = req.app.get("memory");
  const session = req.session;

  if (!session.attempt) {
    return res.status(400).json({ ok: false, message: "No existe intento activo para este usuario." });
  }
  if (session.submitted) {
    return res.status(400).json({ ok: false, message: "Este examen ya fue enviado." });
  }

  const userAnswers = Array.isArray(req.body.answers) ? req.body.answers : [];
  let score = 0;
  const details = [];

  for (const q of session.attempt.questions) {
    const full = QUESTIONS.find(qq => qq.id === q.id);
    const ans = userAnswers.find(a => a.id === q.id);
    const isCorrect = !!ans && ans.answer === full.correct;
    if (isCorrect) score++;
    details.push({
      id: q.id,
      text: full.text,
      yourAnswer: ans ? ans.answer : null,
      correctAnswer: full.correct,
      correct: isCorrect
    });
  }

  const passed = score >= EXAM_CONFIG.passScore;
  session.submitted = true;
  session.score = score;
  session.passed = passed;

  // ===== Logs de resultado =====
  const userRecord = users.find(u => u.id === session.userId);
  const userName = userRecord ? `${userRecord.fullName} (${userRecord.account})` : "Usuario desconocido";
  const fecha = new Date().toLocaleString("es-MX");

  if (passed) {
    console.log(`Usuario APROBADO: ${userName} - Puntaje: ${score}/8 - Fecha: ${fecha}`);
  } else {
    console.log(`Usuario REPROBADO: ${userName} - Puntaje: ${score}/8 - Fecha: ${fecha}`);
  }
  // =============================

  return res.status(200).json({
    ok: true,
    message: "Respuestas evaluadas.",
    score,
    total: session.attempt.questions.length,
    passed,
    passScore: EXAM_CONFIG.passScore,
    details
  });
};

module.exports = { startQuiz, submitAnswers, getConfig };
