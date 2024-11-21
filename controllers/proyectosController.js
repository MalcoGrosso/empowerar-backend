// controllers/proyectosController.js
const { Proyectos, usuariosProyectos, electricistasProyectos , User } = require('../models'); // Asegúrate de importar usuariosProyectos y User

// Crear un nuevo proyecto
exports.crearProyecto = async (req, res) => {
  try {
    const nuevoProyecto = await Proyectos.create(req.body);
    res.status(201).json(nuevoProyecto);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al crear el proyecto' });
  }
};

// Obtener todos los proyectos
exports.obtenerProyectos = async (req, res) => {
  try {
    const proyectos = await Proyectos.findAll();
    res.status(200).json(proyectos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al obtener los proyectos' });
  }
};

// Obtener un proyecto por ID
exports.obtenerProyectoPorId = async (req, res) => {
  try {
    const proyecto = await Proyectos.findByPk(req.params.id);
    if (!proyecto) return res.status(404).json({ error: 'Proyecto no encontrado' });
    res.status(200).json(proyecto);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al obtener el proyecto' });
  }
};

// Actualizar un proyecto
exports.actualizarProyecto = async (req, res) => {
  try {
    const proyecto = await Proyectos.findByPk(req.params.id);
    if (!proyecto) return res.status(404).json({ error: 'Proyecto no encontrado' });
    
    await proyecto.update(req.body);
    res.status(200).json(proyecto);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al actualizar el proyecto' });
  }
};

// Eliminar un proyecto
exports.eliminarProyecto = async (req, res) => {
  try {
    const proyecto = await Proyectos.findByPk(req.params.id);
    if (!proyecto) return res.status(404).json({ error: 'Proyecto no encontrado' });

    await proyecto.destroy();
    res.status(204).json();
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al eliminar el proyecto' });
  }
};

// Obtener todos los usuarios asignados a un proyecto específico
exports.getUsuariosPorProyecto = async (req, res) => {
    const { proyectoId } = req.params;

    try {
        // Buscar el proyecto por ID
        const proyecto = await Proyectos.findByPk(proyectoId);
        if (!proyecto) {
            return res.status(404).json({ error: 'Proyecto no encontrado' });
        }

        // Obtener todos los usuarios asignados a este proyecto
        const usuariosAsignados = await usuariosProyectos.findAll({
            where: { proyectoId }, // Filtrar por proyectoId
            include: [
                {
                    model: User,
                    as: 'usuario',
                    attributes: ['id', 'firstName', 'lastName', 'email', 'dni'], // Campos que quieres obtener del usuario
                },
            ],
        });

        

              // Si no hay electricistas asignados, retornar un arreglo vacío con un mensaje
      if (usuariosAsignados.length === 0) {
        return res.status(200).json([]); // Respuesta vacía
    }


        res.status(200).json(usuariosAsignados);
    } catch (error) {
        console.error('Error al obtener los usuarios por proyecto:', error);
        res.status(500).json({ error: 'Error al obtener los usuarios asignados al proyecto' });
    }
};

// Obtener todos los electricistas asignados a un proyecto específico
exports.getElectricistasPorProyecto = async (req, res) => {
  const { proyectoId } = req.params;

  try {
      // Buscar el proyecto por ID
      const proyecto = await Proyectos.findByPk(proyectoId);
      if (!proyecto) {
          return res.status(404).json({ error: 'Proyecto no encontrado' });
      }

      // Obtener todos los electricistas asignados a este proyecto
      const electricistasAsignados = await electricistasProyectos.findAll({
          where: { proyectoId }, // Filtrar por proyectoId
          include: [
              {
                  model: User,
                  as: 'electricista', // Cambiar 'usuario' por 'electricista'
                  attributes: ['id', 'firstName', 'lastName', 'email', 'dni'], // Campos que quieres obtener del electricista
              },
          ],
      });

      // Si no hay electricistas asignados, retornar un arreglo vacío con un mensaje
      if (electricistasAsignados.length === 0) {
          return res.status(200).json([]); // Respuesta vacía
      }

      res.status(200).json(electricistasAsignados);
  } catch (error) {
      console.error('Error al obtener los electricistas por proyecto:', error);
      res.status(500).json({ error: 'Error al obtener los electricistas asignados al proyecto' });
  }
};