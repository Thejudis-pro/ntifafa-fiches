const bcrypt = require('bcryptjs');
const { signSession, setSessionCookie } = require('../lib/auth');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Méthode non autorisée' });
    return;
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (e) { body = {}; }
  }
  const { username, password } = body || {};

  const adminUser = process.env.ADMIN_USERNAME;
  const adminHash = process.env.ADMIN_PASSWORD_HASH;
  if (!adminUser || !adminHash) {
    res.status(500).json({ error: "Compte admin non configuré côté serveur." });
    return;
  }

  if (username !== adminUser || !password) {
    res.status(401).json({ error: 'Identifiants invalides.' });
    return;
  }

  const ok = await bcrypt.compare(password, adminHash);
  if (!ok) {
    res.status(401).json({ error: 'Identifiants invalides.' });
    return;
  }

  const token = signSession({ user: username });
  setSessionCookie(res, token);
  res.status(200).json({ ok: true });
};
