require('dotenv').config();
const { connectDatabase } = require('./config/database');
const app = require('./app');
const logger = require('./utils/logger');

const PORT = process.env.PORT || 3333;

connectDatabase()
  .then(() => {
    app.listen(PORT, '0.0.0.0', () => logger.info(`Backend iniciado em http://0.0.0.0:${PORT}`));
  })
  .catch((error) => {
    logger.error('Falha ao conectar ao banco de dados', error);
    process.exit(1);
  });
