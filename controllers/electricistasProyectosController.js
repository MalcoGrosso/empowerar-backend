const { User, Proyectos, electricistasProyectos } = require('../models');

exports.getElectricistasProyectos = async (req, res) => {
  try {
    const relaciones = await electricistasProyectos.findAll({
      include: [
        {
          model: User,
          as: 'electricista',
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
    res.status(500).json({ error: 'Error al obtener las relaciones electricista-proyecto' });
  }
};

exports.createElectricistaProyecto = async (req, res) => {
  const { dni, proyectoId } = req.body;

  // Validación de parámetros
  if (!dni || !proyectoId) {
    return res.status(400).json({ error: 'Faltan parámetros de entrada' });
  }

  try {
    const proyecto = await Proyectos.findByPk(proyectoId);
    if (!proyecto) {
      return res.status(404).json({ error: 'Proyecto no encontrado', proyectoId });
    }

    const electricista = await User.findOne({ where: { dni } });
    if (!electricista) {
      return res.status(404).json({ error: 'Electricista no encontrado', dni });
    }

    if (electricista.role !== 'electricista') {
      return res.status(400).json({ error: 'El usuario seleccionado no tiene el rol adecuado', role: electricista.role });
    }

    // Verificar si el electricista ya está asignado al proyecto
    const existingEntry = await electricistasProyectos.findOne({
      where: { electricistaId: electricista.id, proyectoId }
    });
    if (existingEntry) {
      return res.status(400).json({ error: 'El electricista ya está asignado a este proyecto', existingEntry });
    }

    const electricistaProyecto = await electricistasProyectos.create({ electricistaId: electricista.id, proyectoId });
    return res.status(201).json(electricistaProyecto);
  } catch (error) {
    console.error('Error interno:', error);
    res.status(500).json({ error: 'Error al crear la relación electricista-proyecto', details: error.message });
  }
};

exports.getElectricistaProyecto = async (req, res) => {
  const { id } = req.params;

  try {
    const relacion = await electricistasProyectos.findByPk(id, {
      include: [
        {
          model: User,
          as: 'electricista',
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
    res.status(500).json({ error: 'Error al obtener la relación electricista-proyecto' });
  }
};

exports.deleteElectricistaProyecto = async (req, res) => {
  const { id } = req.params;

  try {
    const relacion = await electricistasProyectos.findByPk(id);
    if (!relacion) {
      return res.status(404).json({ error: 'Relación no encontrada' });
    }

    await relacion.destroy();
    res.status(200).json({ message: 'Relación electricista-proyecto eliminada con éxito' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al eliminar la relación electricista-proyecto' });
  }
};
