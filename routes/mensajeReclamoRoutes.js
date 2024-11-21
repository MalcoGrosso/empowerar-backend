const express = require('express');
const router = express.Router();
const authtoken = require('../middlewares/authenticateToken');
const authRole = require('../middlewares/authorizeRoles');
const { crearMensaje, obtenerMensajesPorReclamo } = require('../controllers/mensajeReclamoController');

// Ruta para crear un mensaje
router.post('/crear', 
    authtoken, // Middleware para verificar el token JWT
    authRole('administrador', 'usuario'),
    crearMensaje);

// Ruta para obtener todos los mensajes de un reclamo
router.get('/:reclamoId', 
    authtoken, // Middleware para verificar el token JWT
    authRole('administrador', 'usuario'),
    obtenerMensajesPorReclamo);

module.exports = router;