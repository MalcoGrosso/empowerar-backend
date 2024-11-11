const express = require('express');
const router = express.Router();
const authtoken = require('../middlewares/authenticateToken');
const authRole = require('../middlewares/authorizeRoles');
const electricistasProyectosController = require('../controllers/electricistasProyectosController');

// Obtener todas las relaciones
router.get('/', 
    authtoken,
    authRole('administrador'), // Cambia según los roles que quieras permitir
    electricistasProyectosController.getElectricistasProyectos
);

// Crear una nueva relación usuario-proyecto
router.post('/crear', 
    authtoken, // Middleware para verificar el token
    authRole('administrador'), // Asegura que solo un administrador pueda crear la relación
    electricistasProyectosController.createElectricistaProyecto
);

// Obtener una relación específica
router.get('/:id', 
    authtoken,
    authRole('administrador'), // Cambia según el rol que quieras permitir
    electricistasProyectosController.getElectricistaProyecto
);


// Eliminar una relación
router.delete('/delete/:id', 
    authtoken,
    authRole('administrador'), // Cambia según los roles que quieras permitir
    electricistasProyectosController.deleteElectricistaProyecto
);



module.exports = router;
