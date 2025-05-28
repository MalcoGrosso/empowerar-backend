const { User, Proyectos, usuariosProyectos, sequelize } = require('../models');
const { Op } = require('sequelize');

// Obtener todas las relaciones usuario-proyecto
exports.getUsuariosProyectos = async (req, res) => {
  try {
    const relaciones = await usuariosProyectos.findAll({
      include: [
        {
          model: User,
          as: 'usuario',
        },
        {
          model: Proyectos,
          as: 'proyecto',
        },
      ],
    });
    res.status(200).json(relaciones);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al obtener las relaciones usuario-proyecto' });
  }
};

// Crear una nueva relación usuario-proyecto
exports.createUsuarioProyecto = async (req, res) => {
  const { dni, proyectoId, montoPago, montoCuota, montoAhorrado, equipoAsignado } = req.body; // Obtener el DNI desde la solicitud
  console.log(req.body)
  try {
      // Verificar que el proyecto exista
      const proyecto = await Proyectos.findByPk(proyectoId);
      if (!proyecto) {
          return res.status(404).json({ 
              error: 'Proyecto no encontrado', 
              proyectoId 
          });
      }

      // Buscar al usuario por su DNI
      const user = await User.findOne({ where: { dni } });
      if (!user) {
          return res.status(404).json({ 
              error: 'Usuario no encontrado', 
              dni 
          });
      }
      
      // Verificar que el usuario tenga el rol 'usuario'
      if (user.role !== 'usuario') {
          return res.status(400).json({ 
              error: 'El usuario no tiene rol de usuario', 
              role: user.role 
          });
      }

      // Verificar que el usuario no esté ya asignado a otro proyecto
      const existingEntry = await usuariosProyectos.findOne({ where: { userId: user.id } });
      if (existingEntry) {
          return res.status(400).json({ 
              error: 'El usuario ya está asociado a otro proyecto', 
              existingEntry 
          });
      }

      // Crear la relación usuario-proyecto
      const usuarioProyecto = await usuariosProyectos.create({ userId: user.id, proyectoId, montoPago, montoCuota, montoAhorrado, equipoAsignado });
      return res.status(201).json(usuarioProyecto);
  } catch (error) {
      console.error('Error interno:', error);
      res.status(500).json({ 
          error: 'Error al crear la relación usuario-proyecto', 
          details: error.message 
      });
  }
};


// Obtener una relación específica
exports.getUsuarioProyecto = async (req, res) => {
    const { id } = req.params;

    try {
        const relacion = await usuariosProyectos.findByPk(id, {
            include: [
                {
                    model: User,
                    as: 'usuario',
                },
                {
                    model: Proyectos,
                    as: 'proyecto',
                },
            ],
        });

        if (!relacion) {
            return res.status(404).json({ error: 'Relación no encontrada' });
        }

        res.status(200).json(relacion);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al obtener la relación usuario-proyecto' });
    }
};

exports.getUsuarioProyectoByUserId = async (req, res) => {
    const { id } = req.params;

    try {
        const relacion = await usuariosProyectos.findOne({
            where: { userId: id }, // Filtra por el userId del modelo User
            attributes: ['equipoAsignado', 'createdAt'],
            
        });

        if (!relacion) {
            return res.status(404).json({ error: 'Relación no encontrada para el usuario' });
        }

        res.status(200).json(relacion);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al obtener la relación por usuario' });
    }
};

// Editar una relación usuario-proyecto
exports.editUsuarioProyecto = async (req, res) => {
  const { id } = req.params;
  const { montoPago, montoCuota, montoAhorrado, equipoAsignado, createdAt } = req.body;  // Solo se recibe montoPago
  
  
  try {
    // Buscar la relación usuario-proyecto
    const relacion = await usuariosProyectos.findByPk(id);
    if (!relacion) {
      return res.status(404).json({ error: 'Relación no encontrada' });
    }

    // Validar que el montoPago sea proporcionado y válido
    if (typeof montoPago !== 'number' || montoPago <= 0) {
      return res.status(400).json({ error: 'El monto de pago debe ser un número válido y mayor a cero' });
    }
    console.log(relacion)
    console.log(new Date(createdAt).toISOString().slice(0, 19).replace('T', ' '), 'sdsdssd')
    // Actualizar solo el montoPago
    await sequelize.query(
  'UPDATE usuariosProyectos SET montoPago = ?, montoCuota = ?, montoAhorrado = ?, equipoAsignado = ?, createdAt = ? WHERE id = ?',
  {
    replacements: [montoPago, montoCuota, montoAhorrado, equipoAsignado, new Date(createdAt).toISOString().slice(0, 19).replace('T', ' '), id],
    type: sequelize.QueryTypes.UPDATE,
  }
);
    console.log(relacion)
    res.status(200).json({
      message: 'Monto de pago actualizado con éxito',
      relacion,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al actualizar la relación usuario-proyecto' });
  }
};


// Eliminar una relación usuario-proyecto
exports.deleteUsuarioProyecto = async (req, res) => {
  const { id } = req.params;

  try {
    const relacion = await usuariosProyectos.findByPk(id);
    if (!relacion) {
      return res.status(404).json({ error: 'Relación no encontrada' });
    }

    await relacion.destroy();
    res.status(200).json({ message: 'Relación usuario-proyecto eliminada con éxito' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al eliminar la relación usuario-proyecto' });
  }
};
