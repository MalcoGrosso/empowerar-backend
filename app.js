require('dotenv').config();
const express = require('express');
const { User } = require('./models');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const { rateLimit } = require('express-rate-limit');

const app = express();

app.use(express.json());

app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true
}));

const sequelize = require('./models').sequelize;

sequelize.sync({ alter: true })  // Esto agregará o modificará las columnas automáticamente
  .then(() => {
    console.log('Base de datos sincronizada');
  })
  .catch((err) => {
    console.error('Error al sincronizar la base de datos:', err);
  });

app.get(
  '/api/health', 
  rateLimit({
    windowMs: 1 * 60 * 1000,
    max: 5,
    message: 'Demasiadas solicitudes, aguarde un momento.',
  }),
  (req, res) => {res.status(200).send('OK')},
)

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