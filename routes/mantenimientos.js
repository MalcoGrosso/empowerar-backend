const express = require('express');
const authtoken = require('../middlewares/authenticateToken');
const authRole = require('../middlewares/authorizeRoles');
const { obtenerMantenimientosPorUsuario, obtenerMantenimientosPorElectricista, obtenerFechasDeCreacion, obtenerMantenimientoPorUsuario, crearMantenimiento, editarMantenimiento,  obtenerFechasDeCreacionPorUsuarioLogueado, obtenerMantenimientoPorId, eliminarMantenimiento } = require('../controllers/mantenimientosController'); // Importa tu controlador

const router = express.Router();

// Ruta para obtener mantenimientos de un usuario
router.get('/usuario/:id',
     obtenerMantenimientosPorUsuario);

// Ruta para obtener mantenimientos de un electricista
router.get('/electricista/:id', 
    obtenerMantenimientosPorElectricista);

router.get('/fechas/:id',obtenerFechasDeCreacion);  
    authtoken,  

router.get('/manus/:id/:mantenimientoId', obtenerMantenimientoPorUsuario);
    authtoken, 
    authRole('administrador', 'electricista'),

// Ruta para crear un mantenimiento
router.post('/crearMantenimiento', crearMantenimiento);
    authtoken, 
    authRole('electricista'),

router.put('/editarMantenimiento/:id', editarMantenimiento);
    authtoken, 
    authRole('administrador', 'electricista'),

router.get('/fechasUsuario', 
    authtoken, 
    authRole('usuario'),
    obtenerFechasDeCreacionPorUsuarioLogueado);  

router.get('/vista/:id', 
    authtoken, 
    authRole('usuario'),
    obtenerMantenimientoPorId);  

router.delete('/eliminar/:id', 
    authtoken, 
    authRole('administrador'),
    eliminarMantenimiento);  

module.exports = router;