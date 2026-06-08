const { findAllServices } = require('../models/Service');

async function listServices(_req, res) {
  const services = await findAllServices();
  return res.json({ services });
}

module.exports = { listServices };
