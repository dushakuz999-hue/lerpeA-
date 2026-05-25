const authService = require('../services/authService');
const { AuthenticationError } = require('../utils/errors');

async function login(req, res) {
  const { login: adminLogin, password } = req.body;
  const admin = await authService.authenticate(adminLogin, password);

  if (!admin) {
    throw new AuthenticationError('Invalid login credentials');
  }

  const token = authService.generateToken(admin.id);

  res.json({
    token,
    admin: {
      id: admin.id,
      login: admin.login
    }
  });
}

module.exports = {
  login
};
