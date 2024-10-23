const express = require("express");
const router = express.Router();
const authtoken = require('../middlewares/authenticateToken');
const authRole = require('../middlewares/authorizeRoles');
const userController = require('../controllers/usersController');

router.get('/allUsers' , 
    authtoken,
    authRole('administrador'),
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


module.exports = router;