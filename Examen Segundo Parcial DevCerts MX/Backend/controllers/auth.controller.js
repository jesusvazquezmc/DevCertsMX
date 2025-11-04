const crypto = require("crypto");
const USERS = require("../data/users");

const login = (req, res) => {
  const { account, password } = req.body || {};
  const user = USERS.find(u => u.account === account && u.password === password);
  if (!user) {
    console.log(`Intento de login fallido para usuario: ${account || "(sin cuenta)"}`);
    return res.status(401).json({ ok: false, message: "Credenciales inválidas" });
  }

  console.log(`Usuario logeado correctamente ${user.fullName} (${user.account})`);
  const token = crypto.randomUUID();
  const mem = req.app.get("memory");
  mem.sessions.set(token, { userId: user.id, createdAt: Date.now() });
  // inicializar bandera pago en false si no existe
  if (!mem.payments.has(user.id)) mem.payments.set(user.id, { paid: false });
  return res.json({
    ok: true,
    token,
    user: { id: user.id, account: user.account, fullName: user.fullName, city: user.city }
  });
};

const logout = (req, res) => {
  console.log("Usuario logout");
  const mem = req.app.get("memory");
  const authHeader = req.headers.authorization || "";
  if (authHeader.startsWith("Bearer ")) {
    const token = authHeader.substring(7);
    mem.sessions.delete(token);
  }
  return res.json({ ok: true, message: "Sesión cerrada" });
};

// Pago simulado (bandera booleana en servidor)
const pay = (req, res) => {
  const mem = req.app.get("memory");
  const { token } = req.body || {};
  if (!token) return res.status(400).json({ ok: false, message: "Falta token" });

  const session = mem.sessions.get(token);
  if (!session) return res.status(401).json({ ok: false, message: "Token inválido" });

  const current = mem.payments.get(session.userId) || { paid: false };
  if (current.paid) {
    return res.json({ ok: false, message: "El usuario ya pagó esta certificación" });
  }
  mem.payments.set(session.userId, { paid: true, paidAt: Date.now() });
  return res.json({ ok: true, message: "Pago registrado (simulación)", paid: true });
};

module.exports = { login, logout, pay };
