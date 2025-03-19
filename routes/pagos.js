const express = require('express');
const router = express.Router();
const authtoken = require('../middlewares/authenticateToken');
const authRole = require('../middlewares/authorizeRoles');
const { crearPago, actualizarPago, obtenerPagosDeUsuario, obtenerPagosDeUsuarioAdmin } = require('../controllers/pagosController');

// Ruta para crear un nuevo pago
router.post('/crearPagos', crearPago);

// Ruta para actualizar un pago (por ejemplo, agregar comprobante)
router.put('/actualizarPagos/:id', actualizarPago);

router.get('/usuario', 
    authtoken, // Middleware para verificar el token JWT
    authRole('usuario','administrador'),
    obtenerPagosDeUsuario);

router.get('/admin/:userId', 
    authtoken,
    authRole('administrador'),
    obtenerPagosDeUsuarioAdmin);    

module.exports = router;