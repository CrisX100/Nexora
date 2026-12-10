const express = require('express');
const usuarios = require('../db');

const router = express.Router();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validar({ nombre, correo, password } = {}) {
  if ([nombre, correo, password].some((v) => typeof v !== 'string')) {
    return { error: 'Faltan datos del formulario.' };
  }
  nombre = nombre.trim();
  correo = correo.trim().toLowerCase();

  if (nombre.length < 2 || nombre.length > 80) {
    return { error: 'El nombre debe tener entre 2 y 80 caracteres.' };
  }
  if (correo.length > 254 || !EMAIL_RE.test(correo)) {
    return { error: 'Ingresa un correo electrónico válido.' };
  }
  if (password.length < 8 || password.length > 128) {
    return { error: 'La contraseña debe tener entre 8 y 128 caracteres.' };
  }
  return { nombre, correo, password };
}

// Límite simple: máximo 10 intentos cada 15 minutos por IP
const intentos = new Map();
function limitarIntentos(req, res, next) {
  const ahora = Date.now();
  const recientes = (intentos.get(req.ip) || []).filter((t) => ahora - t < 15 * 60 * 1000);
  if (recientes.length >= 10) {
    return res.status(429).json({ error: 'Demasiados intentos. Intenta de nuevo en unos minutos.' });
  }
  intentos.set(req.ip, [...recientes, ahora]);
  next();
}

// POST /api/registro
router.post('/api/registro', limitarIntentos, async (req, res) => {
  const datos = validar(req.body);
  if (datos.error) return res.status(400).json({ error: datos.error });

  try {
    await usuarios.crearUsuario(datos.nombre, datos.correo, datos.password);
    res.status(201).json({ mensaje: 'Registro exitoso.' });
  } catch (err) {
    if (
      err.code === 'email_exists' ||
      err.code === '23505' ||
      err.status === 422
    ) {
      return res.status(409).json({ error: 'Ese correo ya está registrado.' });
    }
    console.error('Error al registrar usuario:', err.message);
    res.status(500).json({ error: 'Ocurrió un error en el servidor. Intenta más tarde.' });
  }
});

module.exports = router;