const express = require('express');
const apiRouter = require('./routes');
const { notFound, errorHandler } = require('./middlewares/errorHandler');

const app = express();

// CORS básico para permitir peticiones desde el frontend desacoplado
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', process.env.CORS_ORIGIN || '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }

  return next();
});

app.use(express.json());
app.use('/api', apiRouter);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
