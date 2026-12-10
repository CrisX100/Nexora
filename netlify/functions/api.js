'use strict';

const express = require('express');
const serverless = require('serverless-http');
const usuariosRouter = require('../../routes/usuarios');

const app = express();

app.set('trust proxy', 1);
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));

// Normaliza la ruta para que coincida con router.post('/api/registro')
app.use((req, res, next) => {
  req.url = req.url.replace(/^\/\.netlify\/functions\/api/, '');
  if (!req.url.startsWith('/api')) {
    req.url = '/api' + (req.url.startsWith('/') ? req.url : '/' + req.url);
  }
  next();
});

app.use('/', usuariosRouter);

module.exports.handler = serverless(app);