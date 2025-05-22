const express = require('express');
const router = express.Router();
const authtoken = require('../middlewares/authenticateToken');
const authRole = require('../middlewares/authorizeRoles');
const usuariosProyectosController = require('../controllers/usuariosProyectosController');

// Obtener todas las relaciones
router.get('/', 
    authtoken,
    authRole('administrador'), // Cambia según los roles que quieras permitir
    usuariosProyectosController.getUsuariosProyectos
);

// Crear una nueva relación usuario-proyecto
router.post('/crear', 
    authtoken, // Middleware para verificar el token
    authRole('administrador'), // Asegura que solo un administrador pueda crear la relación
    usuariosProyectosController.createUsuarioProyecto
);

// Obtener una relación específica
router.get('/:id', 
    authtoken,
    authRole('administrador'), // Cambia según el rol que quieras permitir
    usuariosProyectosController.getUsuarioProyecto
);

// Obtener una relación específica
router.get('/usuario/:id', 
    usuariosProyectosController.getUsuarioProyectoByUserId
);

// Editar una relación existente
router.put('/edit/:id', 
    authtoken,
    authRole('administrador'), // Cambia según los roles que quieras permitir
    usuariosProyectosController.editUsuarioProyecto
);

// Eliminar una relación
router.delete('/delete/:id', 
    authtoken,
    authRole('administrador'), // Cambia según los roles que quieras permitir
    usuariosProyectosController.deleteUsuarioProyecto
);



module.exports = router;
