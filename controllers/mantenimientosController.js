const { Mantenimientos, usuariosProyectos, electricistasProyectos, User } = require('../models'); // Asegúrate de importar los modelos

// Obtener mantenimientos por ID de usuario
const obtenerMantenimientosPorUsuario = async (req, res) => {
    const usuarioId = req.params.id; // Suponiendo que recibes el ID de usuario por parámetro

    try {
        const mantenimientos = await Mantenimientos.findAll({
            where: {
                usuariosProyectosId: usuarioId, // Filtra por el ID del usuario
            },
            include: [
                {
                    model: usuariosProyectos, // Relación con usuariosProyectos
                    as: 'usuariosProyecto', // Alias usado en la relación
                    required: true, // INNER JOIN
                },
                {
                    model: electricistasProyectos, // Relación con electricistasProyectos
                    as: 'electricistasProyecto', // Alias usado en la relación
                    required: false, // LEFT JOIN (opcional, dependiendo de tu lógica)
                },
            ],
        });

        // Verificar si no hay mantenimientos
        if (mantenimientos.length === 0) {
            return res.status(404).json({ mensaje: 'No se encontraron mantenimientos para este usuario.' });
        }

        return res.json(mantenimientos);
    } catch (error) {
        console.error('Error al obtener los mantenimientos:', error);
        return res.status(500).json({ error: 'Error al obtener los mantenimientos' });
    }
};

// Obtener mantenimientos por ID de electricista
const obtenerMantenimientosPorElectricista = async (req, res) => {
    const electricistaId = req.params.id; // Suponiendo que recibes el ID del electricista por parámetro

    try {
        const mantenimientos = await Mantenimientos.findAll({
            where: {
                electricistasProyectosId: electricistaId, // Filtra por el ID del electricista
            },
            include: [
                {
                    model: usuariosProyectos, // Relación con usuariosProyectos
                    as: 'usuariosProyecto',
                    required: false, // LEFT JOIN
                },
                {
                    model: electricistasProyectos, // Relación con electricistasProyectos
                    as: 'electricistasProyecto',
                    required: true, // INNER JOIN
                },
            ],
        });

        // Verificar si no hay mantenimientos
        if (mantenimientos.length === 0) {
            return res.status(404).json({ mensaje: 'No se encontraron mantenimientos para este electricista.' });
        }

        return res.json(mantenimientos);
    } catch (error) {
        console.error('Error al obtener los mantenimientos:', error);
        return res.status(500).json({ error: 'Error al obtener los mantenimientos' });
    }
};

const obtenerFechasDeCreacion = async (req, res) => {
    const usuarioId = req.params.id; // Suponiendo que recibes el ID de usuario por parámetro

    try {
        // Obtén tanto 'id' (mantenimientoId) como 'createdAt' de los mantenimientos filtrados por ID de usuario
        const fechas = await Mantenimientos.findAll({
            where: {
                usuariosProyectosId: usuarioId, // Filtra por el ID del usuario
            },
            attributes: ['id', 'createdAt'], // Añade 'id' a los atributos seleccionados
        });

        // Verificar si no hay resultados
        if (fechas.length === 0) {
            return res.status(404).json({ mensaje: 'No se encontraron fechas de creación para este usuario.' });
        }

        // Enviar la respuesta con el mantenimientoId y la fecha
        return res.status(200).json(fechas);
    } catch (error) {
        console.error('Error al obtener las fechas de creación:', error);
        return res.status(500).json({
            message: 'Error al obtener las fechas de creación',
            error,
        });
    }
};

// Obtener un solo mantenimiento por ID de usuario
const obtenerMantenimientoPorUsuario = async (req, res) => {
    const usuarioId = req.params.id; // Suponiendo que recibes el ID del usuario por parámetro
    const mantenimientoId = req.params.mantenimientoId; // Suponiendo que recibes el ID del mantenimiento por parámetro

    try {
        const mantenimiento = await Mantenimientos.findOne({
            where: {
                usuariosProyectosId: usuarioId, // Filtra por el ID del usuario
                id: mantenimientoId, // Filtra por el ID del mantenimiento
            },
            include: [
                {
                    model: usuariosProyectos, // Relación con usuariosProyectos
                    as: 'usuariosProyecto', // Alias usado en la relación
                    required: true, // INNER JOIN
                },
                {
                    model: electricistasProyectos, // Relación con electricistasProyectos
                    as: 'electricistasProyecto', // Alias usado en la relación
                    required: false, // LEFT JOIN (opcional, dependiendo de tu lógica)
                },
            ],
        });

        // Verificar si no se encuentra el mantenimiento
        if (!mantenimiento) {
            return res.status(404).json({ mensaje: 'No se encontró el mantenimiento para este usuario.' });
        }

        return res.json(mantenimiento);
    } catch (error) {
        console.error('Error al obtener el mantenimiento:', error);
        return res.status(500).json({ error: 'Error al obtener el mantenimiento' });
    }
};

// Crear un nuevo mantenimiento
const crearMantenimiento = async (req, res) => {
    const {
        usuariosProyectosId,
        electricistasProyectosId,
        observaciones,
        campo1,
        campo2,
        campo3,
        campo4,
        campo5,
        campo6,
        campo7,
        campo8,
        campo9,
        valorNumerico1,
        valorNumerico2
    } = req.body; // Los datos se reciben del cuerpo de la solicitud

    try {
        // Verifica si existen las relaciones en las tablas correspondientes
        const usuarioProyecto = await usuariosProyectos.findByPk(usuariosProyectosId);
        const electricistaProyecto = await electricistasProyectos.findByPk(electricistasProyectosId);

        if (!usuarioProyecto || !electricistaProyecto) {
            return res.status(404).json({ mensaje: 'El proyecto de usuario o electricista no existe.' });
        }

        // Crear el mantenimiento
        const mantenimiento = await Mantenimientos.create({
            usuariosProyectosId,
            electricistasProyectosId,
            observaciones,
            campo1,
            campo2,
            campo3,
            campo4,
            campo5,
            campo6,
            campo7,
            campo8,
            campo9,
            valorNumerico1,
            valorNumerico2,
        });

        return res.status(201).json(mantenimiento);
    } catch (error) {
        console.error('Error al crear el mantenimiento:', error);
        return res.status(500).json({ error: 'Error al crear el mantenimiento' });
    }
};

// Editar un mantenimiento existente
const editarMantenimiento = async (req, res) => {
    const mantenimientoId = req.params.id; // ID del mantenimiento a editar
    const {
        usuariosProyectosId,
        electricistasProyectosId,
        observaciones,
        campo1,
        campo2,
        campo3,
        campo4,
        campo5,
        campo6,
        campo7,
        campo8,
        campo9,
        valorNumerico1,
        valorNumerico2,
    } = req.body; // Los datos actualizados se reciben del cuerpo de la solicitud

    try {
        // Buscar el mantenimiento por ID
        const mantenimiento = await Mantenimientos.findByPk(mantenimientoId);

        if (!mantenimiento) {
            return res.status(404).json({ mensaje: 'El mantenimiento no existe.' });
        }

        // Opcional: Verificar que las relaciones existen (si se envían nuevas IDs)
        if (usuariosProyectosId) {
            const usuarioProyecto = await usuariosProyectos.findByPk(usuariosProyectosId);
            if (!usuarioProyecto) {
                return res.status(404).json({ mensaje: 'El proyecto de usuario no existe.' });
            }
        }

        if (electricistasProyectosId) {
            const electricistaProyecto = await electricistasProyectos.findByPk(electricistasProyectosId);
            if (!electricistaProyecto) {
                return res.status(404).json({ mensaje: 'El proyecto de electricista no existe.' });
            }
        }

        // Actualizar el mantenimiento con los datos recibidos
        const mantenimientoActualizado = await mantenimiento.update({
            usuariosProyectosId,
            electricistasProyectosId,
            observaciones,
            campo1,
            campo2,
            campo3,
            campo4,
            campo5,
            campo6,
            campo7,
            campo8,
            campo9,
            valorNumerico1,
            valorNumerico2,
        });

        return res.json({ mensaje: 'Mantenimiento actualizado correctamente.', mantenimiento: mantenimientoActualizado });
    } catch (error) {
        console.error('Error al editar el mantenimiento:', error);
        return res.status(500).json({ error: 'Error al editar el mantenimiento.' });
    }
};


const obtenerFechasDeCreacionPorUsuarioLogueado = async (req, res) => {
    const usuarioId = req.user.id; // El ID del usuario logueado
    
    try {
        // Buscar el 'usuariosProyectosId' correspondiente al 'usuarioId' logueado
        const usuarioProyecto = await usuariosProyectos.findOne({
            where: {
                userId: usuarioId, // Comparamos el ID del usuario logueado
            },
            attributes: ['id'], // Solo necesitamos el ID de la relación
        });

        // Verificar si no existe una relación para este usuario
        if (!usuarioProyecto) {
            return res.status(404).json({ mensaje: 'No se encontró un proyecto asociado a este usuario.' });
        }

        // Ahora que tenemos el 'usuariosProyectosId', obtenemos los mantenimientos
        const fechas = await Mantenimientos.findAll({
            where: {
                usuariosProyectosId: usuarioProyecto.id, // Usamos el ID obtenido para filtrar los mantenimientos
            },
            attributes: ['id', 'createdAt'], // Seleccionamos solo el ID y la fecha de creación
        });

        // Verificar si no hay resultados
        if (fechas.length === 0) {
            return res.status(404).json({ mensaje: 'No se encontraron fechas de creación para este usuario.' });
        }

        // Enviar la respuesta con el mantenimientoId y la fecha
        return res.status(200).json(fechas);
    } catch (error) {
        console.error('Error al obtener las fechas de creación:', error);
        return res.status(500).json({
            message: 'Error al obtener las fechas de creación',
            error,
        });
    }
};

const obtenerMantenimientoPorId = async (req, res) => {
    try {
        const mantenimientoId = req.params.id; // Obtener el ID de los parámetros de la URL
        
        // Buscar el mantenimiento con el ID proporcionado
        const mantenimiento = await Mantenimientos.findByPk(mantenimientoId, {
            include: [
                { model: usuariosProyectos, as: 'usuariosProyecto' },
                { 
                    model: electricistasProyectos, 
                    as: 'electricistasProyecto',
                    include: [
                        { 
                            model: User,  // Incluir el modelo User
                            as: 'electricista',  // Alias que usaste en la relación
                            attributes: ['firstName', 'lastName', 'email', 'role']  // Atributos del User
                        }
                    ]
                }
            ]
        });

        // Verificar si se encontró el mantenimiento
        if (!mantenimiento) {
            return res.status(404).json({ message: 'Mantenimiento no encontrado' });
        }

        // Si se encuentra el mantenimiento, devolver los datos
        return res.status(200).json(mantenimiento);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Error al obtener el mantenimiento' });
    }
};

// Eliminar un mantenimiento
const eliminarMantenimiento = async (req, res) => {
    const mantenimientoId = req.params.id; // ID del mantenimiento a eliminar

    try {
        // Buscar el mantenimiento por ID
        const mantenimiento = await Mantenimientos.findByPk(mantenimientoId);

        if (!mantenimiento) {
            return res.status(404).json({ mensaje: 'El mantenimiento no existe.' });
        }

        // Eliminar el mantenimiento
        await mantenimiento.destroy();

        return res.status(200).json({ mensaje: 'Mantenimiento eliminado correctamente.' });
    } catch (error) {
        console.error('Error al eliminar el mantenimiento:', error);
        return res.status(500).json({ error: 'Error al eliminar el mantenimiento.' });
    }
};



module.exports = {
    obtenerMantenimientosPorUsuario,
    obtenerMantenimientosPorElectricista,
    obtenerFechasDeCreacion,
    obtenerMantenimientoPorUsuario,
    crearMantenimiento,
    editarMantenimiento,
    obtenerFechasDeCreacionPorUsuarioLogueado,
    obtenerMantenimientoPorId,
    eliminarMantenimiento,
};
