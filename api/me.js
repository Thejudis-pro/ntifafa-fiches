const { getSession } = require('../lib/auth');

module.exports = async function handler(req, res) {
  const session = getSession(req);
  res.status(200).json({ authenticated: !!session, user: session ? session.user : null });
};
