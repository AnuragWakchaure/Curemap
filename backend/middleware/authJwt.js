// backend/middleware/authJwt.js
const jwt = require('jsonwebtoken');

module.exports = function (req, res, next) {
  try {
    const auth = req.headers.authorization || req.cookies?.token || '';
    const token = auth.startsWith('Bearer ') ? auth.split(' ')[1] : auth;
    if (!token) return res.status(401).json({ message: 'Unauthorized' });
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.id, email: payload.email };
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};
