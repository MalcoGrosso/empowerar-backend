const { Reclamo, User, usuariosProyectos, Proyectos } = require('../models'); // Asegúrate de importar usuariosProyectos y Proyectos
const jwt = require('jsonwebtoken');

const createReclamo = async (req, res) => {
  try {
    const userId = req.user.id; // El ID del usuario logueado desde el token JWT
    const { titulo, problema } = req.body;

    // Verificar que el rol del usuario sea 'usuario' antes de crear el reclamo
    const user = await User.findByPk(userId);
    if (user.role !== 'usuario') {
      return res.status(403).json({ message: 'Solo los usuarios pueden crear reclamos.' });
    }

    // Obtener el registro de usuariosProyectos para el usuario logueado
    const usuarioProyecto = await usuariosProyectos.findOne({
      where: { userId },
    });

    if (!usuarioProyecto) {
      return res.status(404).json({ message: 'El usuario no está asignado a ningún proyecto.' });
    }

    // Crear el reclamo asociado al usuarioProyecto
    const reclamo = await Reclamo.create({
      titulo,
      problema,
      usuariosProyectosId: usuarioProyecto.id, // Asociar el reclamo a usuariosProyectosId
    });

    return res.status(201).json(reclamo);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Hubo un error al crear el reclamo.' });
  }
};

const getReclamos = async (req, res) => {
  try {
    const userId = req.user.id; // El ID del usuario logueado desde el token JWT
    const user = await User.findByPk(userId);

    if (user.role === 'usuario') {
      // Obtener solo los reclamos del usuario logueado
      const reclamos = await Reclamo.findAll({
        include: {
          model: usuariosProyectos,
          as: 'usuariosProyectos',
          where: { userId },
          include: [
            {
              model: User,
              as: 'usuario',
              attributes: ['firstName', 'lastName'],
            },
            {
              model: Proyectos,
              as: 'proyecto',
              attributes: ['nombre'],
            },
          ],
        },
      });
      return res.status(200).json(reclamos);
    } else if (user.role === 'administrador') {
      // Obtener todos los reclamos si el usuario es administrador
      const reclamos = await Reclamo.findAll({
        include: {
          model: usuariosProyectos,
          as: 'usuariosProyectos',
          include: [
            {
              model: User,
              as: 'usuario',
              attributes: ['firstName', 'lastName'],
            },
            {
              model: Proyectos,
              as: 'proyecto',
              attributes: ['nombre'],
            },
          ],
        },
      });
      return res.status(200).json(reclamos);
    } else {
      return res.status(403).json({ message: 'Acceso denegado.' });
    }
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Hubo un error al obtener los reclamos.' });
  }
};

const updateEstadoReclamo = async (req, res) => {
  try {
    const { id } = req.params; // ID del reclamo que se desea actualizar
    const { estado } = req.body; // Nuevo estado que se le asignará al reclamo

    // Verificar si el estado es válido
    if (!['pendiente', 'en proceso', 'resuelto'].includes(estado)) {
      return res.status(400).json({ message: 'Estado inválido. Los estados permitidos son: pendiente, en proceso, resuelto.' });
    }

    // Buscar el reclamo por ID
    const reclamo = await Reclamo.findByPk(id);
    if (!reclamo) {
      return res.status(404).json({ message: 'Reclamo no encontrado.' });
    }

    // Verificar que el usuario logueado tenga permisos para modificar el reclamo (por ejemplo, solo administrador o el propio usuario)
    const userId = req.user.id; // El ID del usuario logueado
    const usuarioProyecto = await usuariosProyectos.findOne({
      where: { id: reclamo.usuariosProyectosId },
    });

    if (usuarioProyecto.userId !== userId && req.user.role !== 'administrador') {
      return res.status(403).json({ message: 'No tienes permisos para modificar este reclamo.' });
    }

    // Actualizar el estado del reclamo
    reclamo.estado = estado;
    await reclamo.save();

    return res.status(200).json({ message: 'Estado del reclamo actualizado con éxito.', reclamo });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Hubo un error al actualizar el estado del reclamo.' });
  }
};

const contarReclamosResueltos = async (req, res) => {
  try {
    const totalReclamos = await Reclamo.count();

    if (totalReclamos === 0) {
      return res.status(200).json({ porcentajeResuelto: 0 });
    }

    const totalResueltos = await Reclamo.count({
      where: { estado: 'resuelto' },
    });

    const porcentajeResuelto = Math.round((totalResueltos / totalReclamos) * 100);

    return res.status(200).json({ porcentajeResuelto });
  } catch (error) {
    console.error('Error al calcular el porcentaje de reclamos resueltos:', error);
    return res.status(500).json({ error: 'Error al calcular el porcentaje' });
  }
};

module.exports = {
  createReclamo,
  getReclamos,
  updateEstadoReclamo,
  contarReclamosResueltos,
};