const jwt = require('jsonwebtoken');
const fs  = require('fs');
const path = require('path');

const protect = (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      const usersPath = path.join(__dirname, '../data/users.json');
      const users = JSON.parse(fs.readFileSync(usersPath, 'utf-8'));
      const user = users.find(u => u.id === decoded.id);

      if (!user) {
        return res.status(401).json({ success: false, message: 'User not found' });
      }

      req.user = { id: user.id, name: user.name, email: user.email, role: user.role };
      next();
    } catch (error) {
      return res.status(401).json({ success: false, message: 'Token invalid' });
    }
  } else {
    return res.status(401).json({ success: false, message: 'No token provided' });
  }
};

module.exports = { protect };