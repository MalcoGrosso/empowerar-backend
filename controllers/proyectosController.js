// controllers/proyectosController.js
const { Proyectos, usuariosProyectos, electricistasProyectos , User , Pagos} = require('../models'); // Asegúrate de importar usuariosProyectos y User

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
      where: { proyectoId },
      include: [
        {
          model: User,
          as: 'usuario',
          attributes: ['id', 'firstName', 'lastName', 'email', 'dni'],
        },
        {
          model: Pagos,
          as: 'pagos', // alias definido en la asociación (si es necesario)
          attributes: ['id', 'monto', 'estado', 'interes', 'comprobante', 'createdAt'],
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

// Obtener todos los proyectos asignados al electricista logueado
exports.getProyectosElectricista = async (req, res) => {
  try {
    // Obtener el ID del usuario logueado desde el token o sesión
    const { id: electricistaId } = req.user; // Asegúrate de que el middleware de autenticación asigne el usuario logueado a req.user

    // Verificar que el usuario sea un electricista
    const electricista = await User.findByPk(electricistaId);
    if (!electricista || electricista.role !== 'electricista') {
      return res.status(403).json({ error: 'No tienes permisos para esta acción' });
    }

    // Buscar todos los proyectos asignados al electricista
    const proyectosAsignados = await electricistasProyectos.findAll({
      where: { electricistaId }, // Filtrar por el electricista logueado
      include: [
        {
          model: Proyectos,
          as: 'proyecto', // Asegúrate de que este alias coincida con el definido en el modelo
          attributes: ['id', 'nombre', 'descripcion', 'provincia', 'localidad', 'alias_pago'], // Atributos del proyecto
        }
      ],
    });

    // Mapear los resultados para devolver el id de la relación electricistasProyectos y los datos del proyecto
    const proyectos = proyectosAsignados.map((asignacion) => ({
      proyecto: asignacion.proyecto,
      electricistasProyectosId: asignacion.id, // Aquí agregas el id de la relación
    }));

    // Retornar la lista de proyectos con el id de la relación
    res.status(200).json(proyectos);
  } catch (error) {
    console.error('Error al obtener los proyectos del electricista logueado:', error);
    res.status(500).json({ error: 'Error al obtener los proyectos del electricista' });
  }
};


// Obtener todos los usuarios asignados a un proyecto específico
exports.getUsuariosPorProyectoPagos = async (req, res) => {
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