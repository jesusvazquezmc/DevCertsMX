function authRequired(req, res, next) {
  const mem = req.app.get("memory");
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Unauthorized: missing Bearer token" });
  }
  const token = authHeader.substring(7);
  const session = mem.sessions.get(token);
  if (!session) {
    return res.status(401).json({ error: "Unauthorized: invalid token" });
  }
  req.token = token;
  req.session = session;  // { userId, ... }
  next();
}

module.exports = { authRequired };
