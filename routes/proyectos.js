// routes/proyectosRoutes.js
const express = require('express');
const authtoken = require('../middlewares/authenticateToken');
const authRole = require('../middlewares/authorizeRoles');
const proyectosController = require('../controllers/proyectosController');

const router = express.Router();

// Ruta para crear un nuevo proyecto
router.post('/crearProyecto', 
    authtoken,
    authRole('administrador'),
    proyectosController.crearProyecto);

// Ruta para obtener todos los proyectos
router.get('/allProyectos',
    authtoken,
    authRole('administrador','electricista'),
    proyectosController.obtenerProyectos);

// Ruta para obtener un proyecto por ID
router.get('/:id', 
    authtoken,
    authRole('administrador'),
    proyectosController.obtenerProyectoPorId);

// Ruta para actualizar un proyecto por ID
router.put('/edit/:id', 
    authtoken,
    authRole('administrador'),
    proyectosController.actualizarProyecto);

// Ruta para eliminar un proyecto por ID
router.delete('/:id', 
    authtoken,
    authRole('administrador'),
    proyectosController.eliminarProyecto);
    
router.get('/:proyectoId/usuarios', 
    authtoken,
    authRole('administrador','electricista'),
    proyectosController.getUsuariosPorProyecto);

router.get('/:proyectoId/electricistas', 
    authtoken,
    authRole('administrador'),
    proyectosController.getElectricistasPorProyecto);    

router.get('/asd/electricista', 
    authtoken,
    authRole('administrador','electricista'),
    proyectosController.getProyectosElectricista);


module.exports = router;