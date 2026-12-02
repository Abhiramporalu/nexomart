const app = require('../src/app');
const { validateEnv } = require('../src/config/env');

module.exports = (req, res) => {
  try {
    validateEnv();
    return app(req, res);
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};
