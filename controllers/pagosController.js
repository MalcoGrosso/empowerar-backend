const schedule = require('node-schedule');
const { Op } = require('sequelize');
const { Pagos, usuariosProyectos } = require('../models');

// Crear un nuevo pago
exports.crearPago = async (req, res) => {
    try {
        const { usuariosProyectosId } = req.body;

        // Verificar que el usuario-proyecto exista
        const usuarioProyecto = await usuariosProyectos.findByPk(usuariosProyectosId);
        if (!usuarioProyecto) {
            return res.status(404).json({ message: 'El usuario-proyecto especificado no existe.' });
        }

        // Obtener el montoPago del usuario-proyecto
        const monto = usuarioProyecto.montoPago;

        // Crear el pago con el estado 'pendiente', el monto y el comprobante vacío
        const nuevoPago = await Pagos.create({
            usuariosProyectosId,
            monto,
            comprobante: '', // Comprobante vacío al crear el pago
            interes: false,
            estado: 'pendiente', // El estado siempre será 'pendiente' al crearlo
        });

        res.status(201).json({ message: 'Pago creado exitosamente.', data: nuevoPago });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error al crear el pago.', error });
    }
};

// Actualizar un pago (para llenar el comprobante)
exports.actualizarPago = async (req, res) => {
    try {
        const { id } = req.params;
        const { comprobante, estado } = req.body;

        const pago = await Pagos.findByPk(id);
        if (!pago) {
            return res.status(404).json({ message: 'El pago no existe.' });
        }

        // Actualizar solo el campo comprobante y estado
        await pago.update({
            comprobante,
            estado,  // Puedes actualizar el estado si es necesario (por ejemplo, de 'pendiente' a 'completado')
        });

        res.status(200).json({ message: 'Pago actualizado exitosamente.', data: pago });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error al actualizar el pago.', error });
    }
};

async function crearPagosAutomaticos() {
    try {
        // Obtener todos los usuariosProyectos
        const usuariosProyectosList = await usuariosProyectos.findAll();
        console.log(`Se encontraron ${usuariosProyectosList.length} usuariosProyectos.`);

        for (const usuarioProyecto of usuariosProyectosList) {
            const monto = usuarioProyecto.montoPago;
            const usuariosProyectosId = usuarioProyecto.id;

            // Verificar si ya existe un pago para este usuarioProyecto en el mes actual
            const fechaInicioMes = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
            const fechaFinMes = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0);

            const pagoExistente = await Pagos.findOne({
                where: {
                    usuariosProyectosId,
                    createdAt: {
                        [Op.gte]: fechaInicioMes,
                        [Op.lte]: fechaFinMes
                    }
                }
            });

            console.log(`Verificando si existe pago para usuarioProyecto ID: ${usuariosProyectosId}.`);

            // Si no existe un pago para este usuarioProyecto, crearlo
            if (!pagoExistente) {
                await Pagos.create({
                    usuariosProyectosId,
                    monto,
                    comprobante: '', // Comprobante vacío al crear
                    interes: false,  // Interés predeterminado
                    estado: 'pendiente' // Estado inicial del pago
                });
                console.log(`Pago creado para el usuarioProyecto ID: ${usuariosProyectosId}`);
            } else {
                console.log(`Ya existe un pago para el usuarioProyecto ID: ${usuariosProyectosId}`);
            }
        }
    } catch (error) {
        console.error('Error al crear los pagos automáticos:', error);
    }
}

/*

schedule.scheduleJob('0 0 1 * *', () => {
    console.log('Ejecutando la tarea de pagos automáticos...');
    crearPagosAutomaticos();
});

schedule.scheduleJob('0 0 11 * *', async () => {
    try {
        // Obtener los pagos pendientes de los usuarios
        const pagosPendientes = await Pagos.findAll({
            where: {
                estado: 'pendiente', // Solo pagos con estado pendiente
                interes: false, // Solo pagos que aún no tienen interés
            },
        });

        console.log(`Se encontraron ${pagosPendientes.length} pagos pendientes.`);

        for (const pago of pagosPendientes) {
            // Calcular el nuevo monto con el 10% de interés
            const nuevoMonto = pago.monto * 1.10;

            // Actualizar el pago con el interés y el nuevo monto
            await pago.update({
                monto: nuevoMonto, // Nuevo monto con el 10% añadido
                interes: true, // Cambiar el interés a true
            });

            console.log(`Pago actualizado para el usuarioProyecto ID: ${pago.usuariosProyectosId}`);
        }
    } catch (error) {
        console.error('Error al actualizar los pagos:', error);
    }
});

*/

// Obtener los pagos de un usuario
exports.obtenerPagosDeUsuario = async (req, res) => {
    try {
        const userId = req.user.id; // Obtener el userId desde el token JWT (req.user configurado por el middleware)
        
        const pagos = await Pagos.findAll({
            include: [
                {
                    model: usuariosProyectos,
                    as: 'usuarioProyecto',
                    where: {
                        userId: userId, // Filtrar los pagos solo por el usuario logueado
                    },
                    attributes: [] // No es necesario traer atributos de usuariosProyectos si solo nos interesa el pago
                }
            ],
        });

        if (pagos.length > 0) {
            res.json(pagos); // Responder con los pagos si existen
        } else {
            res.status(404).json({ message: 'No se encontraron pagos para este usuario' }); // Responder si no se encuentran pagos
        }
    } catch (error) {
        console.error('Error al obtener los pagos del usuario:', error);
        res.status(500).json({ message: 'Error al obtener los pagos', error }); // Manejo de errores
    }
};

exports.obtenerPagosDeUsuarioAdmin = async (req, res) => {
    try {
        const { userId } = req.params; // El ID del usuario que se desea consultar

        // Buscar pagos del usuario específico
        const pagos = await Pagos.findAll({
            include: [
                {
                    model: usuariosProyectos,
                    as: 'usuarioProyecto',
                    where: {
                        userId: userId, // Filtrar pagos por el ID del usuario proporcionado
                    },
                    attributes: [] // Evitar traer atributos innecesarios de usuariosProyectos
                }
            ],
        });

        if (pagos.length > 0) {
            res.json(pagos); // Responder con los pagos si existen
        } else {
            res.status(404).json({ message: 'No se encontraron pagos para este usuario.' }); // Manejo si no hay pagos
        }
    } catch (error) {
        console.error('Error al obtener los pagos del usuario para el administrador:', error);
        res.status(500).json({ message: 'Error al obtener los pagos del usuario.', error });
    }
};