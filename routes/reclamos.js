const express = require('express');
const router = express.Router();
const authtoken = require('../middlewares/authenticateToken');
const authRole = require('../middlewares/authorizeRoles'); // Este middleware se puede usar si quieres restringir ciertas acciones por rol
const reclamosController = require('../controllers/reclamosController');

// Crear un nuevo reclamo
router.post('/crear', 
    authtoken, // Middleware para verificar el token JWT
    reclamosController.createReclamo // Controlador para crear un reclamo
);

// Obtener los reclamos que un usuario ha creado
router.get('/mis-reclamos', 
    authtoken, // Middleware para verificar el token JWT
    authRole('administrador', 'usuario'),
    reclamosController.getReclamos // Controlador para obtener los reclamos de un usuario
);

// Modificar el estado de un reclamo
router.put('/:id/estado', 
    authtoken, // Middleware para verificar el token JWT
    reclamosController.updateEstadoReclamo // Controlador para actualizar el estado del reclamo
);

router.get('/resueltos',
     reclamosController.contarReclamosResueltos
    );

module.exports = router;