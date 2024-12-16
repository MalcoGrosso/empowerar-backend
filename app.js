require('dotenv').config();
const express = require('express');
const { User } = require('./models');
const jwt = require('jsonwebtoken');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors({
  origin: 'http://localhost:3039', // Dominio donde está corriendo tu frontend en desarrollo
  credentials: true
}));

const secret = 'mi_secreto_super_seguro';  // Idealmente debería estar en una variable de entorno (env)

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


// Iniciar el servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en puerto ${PORT}`);
});

