const { User } = require('../models');


exports.getUsers = async (req, res) => {
    try {
      const users = await User.findAll();
      res.status(200).json(users);
    } catch (error) {
      res.status(500).json({ error: 'Error al obtener los usuarios' });
    }
  }

exports.getUsuario = (req, res) => {
    res.status(200).json({ message: 'Bienvenido, usuario' });
  }

exports.getAdministrador = (req, res) => {
    res.status(200).json({ message: 'Bienvenido, Administrador' });
  }

exports.getElectricista = (req, res) => {
    res.status(200).json({ message: 'Bienvenido, Electricista'  });
  }  

exports.register = async (req, res) => {
  try {
    const { firstName, lastName, email, password, dni, direccion, estado, role } = req.body;

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'El usuario ya existe' });
    }

    const newUser = await User.create({ firstName, lastName, email, password, dni, direccion, estado, role });
    res.status(201).json({ message: 'Usuario registrado con éxito' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al registrar usuario' });
  }
}





  