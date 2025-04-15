const { MensajeReclamo, Reclamo, User, usuariosProyectos } = require('../models');
const jwt = require('jsonwebtoken'); // Importa el módulo jwt
const { decryptToken } = require('../controllers/authController'); // Importamos la función para desencriptar el token
require("dotenv").config();

// Crear un nuevo mensaje asociado a un reclamo
const crearMensaje = async (req, res) => {
  const { reclamoId, mensaje } = req.body;

  try {
    // Verificar que el token JWT esté presente en las cabeceras
    const token = req.headers.authorization?.split(' ')[1]; // Se espera que el token esté en "Authorization: Bearer <token>"
    
    if (!token) {
      return res.status(401).json({ error: 'Token no proporcionado.' });
    }

    // Desencriptar el token para obtener el payload
    const decryptedToken = decryptToken(token); // Desencriptamos el token
    const decoded = jwt.verify(decryptedToken, process.env.PASS_SECRETA); // Verificamos el token con la clave secreta

    // Obtener el usuario de la base de datos con el ID del token
    const usuario = await User.findByPk(decoded.id);
    if (!usuario) {
      return res.status(404).json({ error: 'Usuario no encontrado.' });
    }

    // Verificar que el reclamo exista
    const reclamo = await Reclamo.findByPk(reclamoId, {
      include: [
        {
          model: usuariosProyectos,
          as: 'usuariosProyectos', // Alias definido en el modelo Reclamo
          include: [
            {
              model: User,
              as: 'usuario', // Alias definido en usuariosProyectos
              attributes: ['id', 'firstName', 'lastName'], // Atributos necesarios
            },
          ],
        },
      ],
    });

    if (!reclamo) {
      return res.status(404).json({ error: 'El reclamo no existe.' });
    }

    // Si el usuario tiene el rol de "administrador", permitir la creación del mensaje
    if (usuario.role === 'administrador') {
      const nuevoMensaje = await MensajeReclamo.create({
        reclamoId,
        userId: usuario.id, // El usuario que creó el mensaje
        mensaje,
      });

      return res.status(201).json({
        message: 'Mensaje creado con éxito por el administrador.',
        mensaje: nuevoMensaje,
      });
    }

    // Si el usuario no es administrador, verificar si está asignado al reclamo
    const usuarioAsignado = reclamo.usuariosProyectos?.usuario;

    if (usuarioAsignado?.id !== usuario.id) {
      return res.status(403).json({ error: 'No tienes permisos para agregar mensajes a este reclamo.' });
    }

    // Si el usuario está asignado al reclamo, crear el mensaje
    const nuevoMensaje = await MensajeReclamo.create({
      reclamoId,
      userId: usuario.id, // El usuario que creó el mensaje
      mensaje,
    });

    res.status(201).json({
      message: 'Mensaje creado con éxito.',
      mensaje: nuevoMensaje,
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al crear el mensaje.' });
  }
};

// Obtener todos los mensajes asociados a un reclamo
const obtenerMensajesPorReclamo = async (req, res) => {
    const { reclamoId } = req.params;
  
    try {
      // Verificar que el reclamo exista
      const reclamo = await Reclamo.findByPk(reclamoId, {
        include: [
          {
            model: usuariosProyectos,
            as: 'usuariosProyectos', // Alias definido en el modelo Reclamo
            include: [
              {
                model: User,
                as: 'usuario', // Alias definido en usuariosProyectos
                attributes: ['id', 'firstName', 'lastName'], // Atributos necesarios del usuario
              },
            ],
          },
        ],
      });
  
      if (!reclamo) {
        return res.status(404).json({ error: 'El reclamo no existe.' });
      }
  
      // Obtener los mensajes asociados al reclamo
      const mensajes = await MensajeReclamo.findAll({
        where: { reclamoId },
        include: [
          {
            model: User,
            as: 'usuario', // Alias definido en el modelo
            attributes: ['id', 'firstName', 'lastName', 'email'], // Atributos del usuario que deseas incluir
          },
        ],
        order: [['createdAt', 'ASC']], // Ordenar por fecha de creación
      });
      
      res.status(200).json({
        message: 'Mensajes obtenidos con éxito.',
        mensajes,
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Error al obtener los mensajes.' });
    }
  };
  
  module.exports = {
    crearMensaje,
    obtenerMensajesPorReclamo,
  };