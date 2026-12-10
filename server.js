const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '10kb' }));

// Rutas
const usuariosRoutes = require('./routes/usuarios');
app.use(usuariosRoutes);

// 1. Servir los archivos HTML desde public/html (permite encontrar contacto.html y servicios.html)
app.use(express.static(path.join(__dirname, 'public', 'html')));

// 2. Servir el resto de recursos estáticos desde public (css, img, javascript)
app.use(express.static(path.join(__dirname, 'public')));

// 3. Ruta principal para la raíz '/'
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'html', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Servidor de Nexora corriendo en http://localhost:${PORT}`);
});
