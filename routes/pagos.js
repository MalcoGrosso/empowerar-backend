const express = require('express');
const router = express.Router();
const authtoken = require('../middlewares/authenticateToken');
const authRole = require('../middlewares/authorizeRoles');
const { 
    crearPago, 
    actualizarPago, 
    obtenerPagosDeUsuario, 
    obtenerPagosDeUsuarioAdmin, 
    generarPago,
    webhookMercadoPago,
    crearPagosManual,
    crearInteresManual,
    porcentajePagosRealizados,
    eliminarPagosDeUsuariosInactivosDelMesActual,
} = require('../controllers/pagosController');

// Ruta para crear un nuevo pago
router.post('/crearPagos', crearPago);

// Ruta para actualizar un pago (por ejemplo, agregar comprobante)
router.put('/actualizarPagos/:id', actualizarPago);

// Ruta para obtener pagos de un usuario (para usuarios o administradores)
router.get('/usuario', 
    authtoken, // Middleware para verificar el token JWT
    authRole('usuario', 'administrador'), // Permite que tanto usuarios como administradores accedan
    obtenerPagosDeUsuario
);

// Ruta para obtener pagos de un usuario específico (solo administradores)
router.get('/admin/:userId', 
    authtoken,
    authRole('administrador'), // Solo administradores pueden acceder
    obtenerPagosDeUsuarioAdmin
);

// Ruta para generar un pago (por ejemplo, un link de pago o proceso de pago con Mercado Pago)
router.post('/generarPago', 
    generarPago
);

// Ruta para recibir el webhook de Mercado Pago (notificación de pago)
router.post('/webhook', webhookMercadoPago);

// Ruta para realizar la creacion de pagos sin cronJob
router.get('/manual/all', crearPagosManual);

// Ruta para realizar la actualizacion de intereses de pagos sin cronJob
router.get('/manual/interes', crearInteresManual);

router.get('/pagosAlDia', porcentajePagosRealizados )

router.delete('/manual/eliminarPagosDeUsuariosInactivosDelMesActual',
    eliminarPagosDeUsuariosInactivosDelMesActual);


module.exports = router;