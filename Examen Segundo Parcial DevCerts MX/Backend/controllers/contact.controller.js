const submitContact = (req, res) => {
  const mem = req.app.get("memory");
  const { name, email, message } = req.body || {};
  if (!name || !email || !message) {
    return res.status(400).json({ ok: false, message: "Faltan campos" });
  }
  const entry = { name, email, message, at: new Date().toISOString() };
  mem.inbox.push(entry);
  console.log("Acceso a /api/contact - DevCerts MX");
  console.log("Inbox (acumulado):", mem.inbox);
  return res.json({ ok: true, message: "Mensaje recibido" });
};

module.exports = { submitContact };
