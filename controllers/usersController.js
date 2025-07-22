const { User } = require('../models');
const { Op } = require('sequelize'); // Asegúrate de importar Op
const bcrypt = require('bcryptjs');

exports.getUsers = async (req, res) => {
  try {
    if(req.user.role === 'administrador'){
      const users = await User.findAll({
        where: {
          id: {
            [Op.ne]: 1000 // ignora usuario admin 1000
          }
        }
      });
      res.status(200).json(users);
    } else
      {res.status(200).json(req.user);}
    
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener los usuarios' });
  }
}


exports.getUsuario = async (req, res) => {
  res.status(200).json({ message: 'Bienvenido, Usuario' });
}

exports.getAdministrador = (req, res) => {
  res.status(200).json({ message: 'Bienvenido, Administrador' });
}

exports.getElectricista = (req, res) => {
  res.status(200).json({ message: 'Bienvenido, Electricista' });
}

exports.register = async (req, res) => {
  try {
    const { firstName, lastName, email, password, dni, direccion, estado, role } = req.body;

    // Verificar si el usuario ya existe por email
    const existingUserByEmail = await User.findOne({ where: { email } });
    if (existingUserByEmail) {
      return res.status(400).json({ error: 'El usuario ya existe con este email' });
    }

    // Verificar si el DNI ya existe
    const existingUserByDni = await User.findOne({ where: { dni } });
    if (existingUserByDni) {
      return res.status(400).json({ error: 'El DNI ya está en uso.' });
    }

    // Crear nuevo usuario
    const newUser = await User.create({ firstName, lastName, email, password, dni, direccion, estado, role });
    res.status(201).json({ message: 'Usuario registrado con éxito', user: newUser });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al registrar usuario' });
  }
}

// Editar usuario
exports.editUser = async (req, res) => {
  try {
    const { id } = req.params; // ID del usuario a editar
    const { firstName, lastName, email, dni, direccion, role, password } = req.body;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    // Verificar si el DNI ya existe en otro usuario (excluyendo el usuario actual)
    const existingUserByDni = await User.findOne({ where: { dni, id: { [Op.ne]: id } } });
    if (existingUserByDni) {
      return res.status(400).json({ error: 'El DNI ya está en uso.' });
    }

    // Verificar si el correo electrónico ya está en uso por otro usuario
    if (email !== user.email) {
      const existingUserByEmail = await User.findOne({ where: { email } });
      if (existingUserByEmail) {
        return res.status(400).json({ error: 'El usuario ya existe con este email' });
      }
    }

    // Si se proporciona una nueva contraseña, encriptarla
    if (password) {
      const salt = await bcrypt.genSalt(10); // Generar un salt
      const hashedPassword = await bcrypt.hash(password, salt); // Encriptar la contraseña
      await user.update({ firstName, lastName, email, dni, direccion, role, password: hashedPassword });
    } else {
      // Si no se proporciona una nueva contraseña, solo actualizar los demás campos
      await user.update({ firstName, lastName, email, dni, direccion, role });
    }

    res.status(200).json({ message: 'Usuario actualizado con éxito', user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al actualizar usuario' });
  }
};

// Cambiar estado del usuario
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params; // ID del usuario a modificar

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    await user.update({ estado: !user.estado }); // Cambia el estado de activo a inactivo o viceversa
    res.status(200).json({ message: 'Estado de usuario actualizado con éxito' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al actualizar el estado del usuario' });
  }
};

exports.contarUsuarios = async (req, res) => {
  try {
    const totalUsuarios = await User.count({
      where: {
        role: 'usuario'
      }
    });

    res.status(200).json({ totalUsuarios });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al contar los usuarios' });
  }
};