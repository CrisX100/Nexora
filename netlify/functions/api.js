'use strict';

const express = require('express');
const serverless = require('serverless-http');
const usuariosRouter = require('../../routes/usuarios');

const app = express();

app.set('trust proxy', 1);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/', usuariosRouter);

module.exports.handler = serverless(app);