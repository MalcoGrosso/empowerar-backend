require('dotenv').config();
const express = require('express');
const { User } = require('./models');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const { rateLimit } = require('express-rate-limit');

const app = express();

app.post('/api/login', rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 100000,
  message: 'Demasiados intentos de login. Intente mas tarde.',
}));

app.use('/api/', rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 200000,
  message: 'Demasiadas solicitudes, aguarde un momento.',
}));

app.use(express.json());

const allowedOrigins = [
  'http://192.168.56.10', // TESTING LOCAL
//  'http://localhost',
  'http://localhost:3039', // Para desarrollo local
  process.env.FRONTEND_URL
];

app.use(cors({
  origin: function (origin, callback) {
    console.log('Solicitud con Origin:', origin);
    // Permitir requests sin origin (Postman, curl, etc.)
    if (!origin) return callback(null, true);

    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    } else {
      return callback(new Error('CORS no permitido para esta fuente'));
    }
  },
  credentials: true, // Solo si usás cookies o auth que lo requiera
}));

const sequelize = require('./models').sequelize;

sequelize.sync({ alter: true })  // Esto agregará o modificará las columnas automáticamente
  .then(() => {
    console.log('Base de datos sincronizada');
  })
  .catch((err) => {
    console.error('Error al sincronizar la base de datos:', err);
  });

app.use('/api',require('./routes/auth'));
app.use('/api/users',require('./routes/users'));
app.use('/api/proyectos', require('./routes/proyectos'));
app.use('/api/usuariosProyectos', require('./routes/usuariosProyectos'));
app.use('/api/electricistasProyectos', require('./routes/electricistasProyectos'));
app.use('/api/reclamos', require('./routes/reclamos'));
app.use('/api/reclamos/detalle', require('./routes/mensajeReclamoRoutes'));
app.use('/api/mantenimientos', require('./routes/mantenimientos'));
app.use('/api/pagos', require('./routes/pagos'));

// Iniciar el servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en puerto ${PORT}`);
});