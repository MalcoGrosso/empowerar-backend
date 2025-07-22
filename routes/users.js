const express = require("express");
const router = express.Router();
const authtoken = require('../middlewares/authenticateToken');
const authRole = require('../middlewares/authorizeRoles');
const userController = require('../controllers/usersController');

router.get('/allUsers' , 
    authtoken,
    authRole('administrador', 'usuario'),
    userController.getUsers
);

router.get('/usuario' , 
    authtoken,
    authRole('usuario'),
    userController.getUsuario
);

router.get('/administrador' , 
    authtoken,
    authRole('administrador'),
    userController.getAdministrador
);

router.get('/electricista' , 
    authtoken,
    authRole('electricista'),
    userController.getElectricista
);

router.post('/register' , 
    userController.register
);

// Editar usuario
router.put('/edit/:id', 
    authtoken,
    authRole('administrador'), // Asegura que solo un administrador pueda editar
    userController.editUser
);

// Cambiar estado del usuario
router.put('/delete/:id', 
    authtoken,
    authRole('administrador'), // Asegura que solo un administrador pueda cambiar el estado
    userController.deleteUser
);

router.get('/contar', 
    userController.contarUsuarios
);

module.exports = router;