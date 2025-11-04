const express = require("express");
const cors = require("cors");
const app = express();

app.use(cors());
app.use(express.json());

// Rutas
const authRoutes = require("./routes/auth.routes");
const questionsRoutes = require("./routes/questions.routes");
const certificateRoutes = require("./routes/certificate.routes");
const contactRoutes = require("./routes/contact.routes");

app.use("/api/auth", authRoutes);
app.use("/api/questions", questionsRoutes);
app.use("/api/certificate", certificateRoutes);
app.use("/api/contact", contactRoutes);

// Memoria compartida (sesiones, pagos, intentos, contactos)
const memory = {
  // token -> { userId, createdAt, attempt?: {...}, submitted?: true, score?: number, passed?: boolean, certificateIssued?: boolean }
  sessions: new Map(),
  // userId -> { paid: boolean }
  payments: new Map(),
  // bandeja de mensajes del formulario contacto
  inbox: []
};
app.set("memory", memory);
memory.payments.set(1, { paid: false, paidAt: Date.now() });

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor disponible en http://localhost:${PORT}`);
});
