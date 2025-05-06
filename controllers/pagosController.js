const schedule = require('node-schedule');
const { Op } = require('sequelize');
const { Pagos, usuariosProyectos, Proyectos} = require('../models');
const { MercadoPagoConfig, Preference, Payment } = require('mercadopago');

require('dotenv').config();

// Configuración de Mercado Pago
const mercadoPago = new MercadoPagoConfig({ accessToken: process.env.MERCADO_PAGO_AT });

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

exports.crearPagosManual = async (req, res) => {
  console.log('Ejecutando MANUALMENTE la tarea de pagos automáticos...');
  await crearPagosAutomaticos()
  res.status(500).json({ message: 'Ejecucion de creacion de pagos manual realizada.'})
}

exports.crearInteresManual = async (req, res) => {
  console.log('Ejecutando MANUALMENTE la tarea de intereses automáticos...');
  await crearInteresAuto()
  res.status(500).json({ message: 'Ejecucion de actualizacion de pagos por interes realizada.'})
}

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


async function crearInteresAuto() {
    try {
        // Obtener los pagos pendientes de los usuarios
        const pagosPendientes = await Pagos.findAll({
            where: {
                estado: 'pendiente', // Solo pagos con estado pendiente
                interes: false, // Solo pagos que aún no tienen interés
            },
        });

        console.log(`Se encontraron ${pagosPendientes.length} pagos pendientes.`);

        // Iterar sobre cada pago pendiente
        for (const pago of pagosPendientes) {
            // Buscar el usuarioProyecto asociado al pago
            const usuarioProyecto = await usuariosProyectos.findOne({
                where: {
                    id: pago.usuariosProyectosId, // Usar el ID de usuarioProyecto asociado al pago
                },
                include: [
                    {
                        model: Proyectos,
                        as: 'proyecto', // Incluir el proyecto relacionado
                        attributes: ['montoInteres'], // Obtener el campo montoInteres del proyecto
                    },
                ],
            });

            if (!usuarioProyecto) {
                console.log(`No se encontró usuarioProyecto para el pago con ID: ${pago.id}`);
                continue; // Si no se encuentra el usuarioProyecto, continuar con el siguiente pago
            }

            // Obtener la tasa de interés del proyecto
            const tasaInteres = usuarioProyecto.proyecto.montoInteres / 100; // Suponiendo que montoInteres es un valor en porcentaje

            // Calcular el nuevo monto con el interés
            const nuevoMonto = pago.monto * (1 + tasaInteres);

            // Actualizar el pago con el interés y el nuevo monto
            await pago.update({
                monto: nuevoMonto, // Nuevo monto con el interés añadido
                interes: true, // Cambiar el interés a true
            });

            console.log(`Pago actualizado para el usuarioProyecto ID: ${pago.usuariosProyectosId}, nuevo monto: ${nuevoMonto}`);
        }
    } catch (error) {
        console.error('Error al actualizar los pagos:', error);
    }
}

schedule.scheduleJob(process.env.CRON_CREATE_PAGO, () => {
    console.log('Ejecutando la tarea de pagos automáticos...');
    crearPagosAutomaticos();
    
});

schedule.scheduleJob(process.env.CRON_UPDATE_INTERES_PAGO, () => {
    console.log('Ejecutando la tarea de intereses automáticos...');
    crearInteresAuto();
});


/*
schedule.scheduleJob(process.env.CRON_UPDATE_INTERES_PAGO, async () => {
    try {
        // Obtener los pagos pendientes de los usuarios
        const pagosPendientes = await Pagos.findAll({
            where: {
                estado: 'pendiente', // Solo pagos con estado pendiente
                interes: false, // Solo pagos que aún no tienen interés
            },
        });

        console.log(`Se encontraron ${pagosPendientes.length} pagos pendientes.`);

        // Iterar sobre cada pago pendiente
        for (const pago of pagosPendientes) {
            // Buscar el usuarioProyecto asociado al pago
            const usuarioProyecto = await usuariosProyectos.findOne({
                where: {
                    id: pago.usuariosProyectosId, // Usar el ID de usuarioProyecto asociado al pago
                },
                include: [
                    {
                        model: Proyectos,
                        as: 'proyecto', // Incluir el proyecto relacionado
                        attributes: ['montoInteres'], // Obtener el campo montoInteres del proyecto
                    },
                ],
            });

            if (!usuarioProyecto) {
                console.log(`No se encontró usuarioProyecto para el pago con ID: ${pago.id}`);
                continue; // Si no se encuentra el usuarioProyecto, continuar con el siguiente pago
            }

            // Obtener la tasa de interés del proyecto
            const tasaInteres = usuarioProyecto.proyecto.montoInteres / 100; // Suponiendo que montoInteres es un valor en porcentaje

            // Calcular el nuevo monto con el interés
            const nuevoMonto = pago.monto * (1 + tasaInteres);

            // Actualizar el pago con el interés y el nuevo monto
            await pago.update({
                monto: nuevoMonto, // Nuevo monto con el interés añadido
                interes: true, // Cambiar el interés a true
            });

            console.log(`Pago actualizado para el usuarioProyecto ID: ${pago.usuariosProyectosId}, nuevo monto: ${nuevoMonto}`);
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
                    attributes: ['montoCuota', 'montoAhorrado'] // No es necesario traer atributos de usuariosProyectos si solo nos interesa el pago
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

// Crear un nuevo pago
exports.crearPago = async (req, res) => {
    try {
        const { usuariosProyectosId } = req.body;

        // Verificar que el usuario-proyecto exista
        const usuarioProyecto = await usuariosProyectos.findByPk(usuariosProyectosId);
        if (!usuarioProyecto) {
            return res.status(404).json({ message: 'El usuario-proyecto especificado no existe.' });
        }

        const monto = usuarioProyecto.montoPago;

        // Crear el pago con el estado 'pendiente'
        const nuevoPago = await Pagos.create({
            usuariosProyectosId,
            monto,
            comprobante: '',
            interes: false,
            estado: 'pendiente',
        });

        res.status(201).json({ message: 'Pago creado exitosamente.', data: nuevoPago });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error al crear el pago.', error });
    }
};


// Generar un link de pago con Mercado Pago
exports.generarPago = async (req, res) => {
    try {
        
        const { id } = req.body;

        // Buscar el pago correspondiente al usuariosProyectosId
        const pago = await Pagos.findOne({ where: { id } });

        if (!pago) {
            return res.status(404).json({ message: 'No se encontró un pago asociado a este usuario-proyecto.' });
        }

        const monto = parseFloat(pago.monto); // Asegurar que el monto sea un número válido

        // Obtener el mes y el año desde createdAt en español
        const fechaPago = new Date(pago.createdAt);
        const mesAnio = fechaPago.toLocaleString('es-ES', { month: 'long', year: 'numeric' });

        // Crear preferencia de pago en Mercado Pago
        const preference = new Preference(mercadoPago);
        const response = await preference.create({
            body: {
                items: [
                    {
                        title: `Empowerar Pago - ${mesAnio}`,
                        quantity: 1,
                        currency_id: "ARS",
                        unit_price: monto,
                    }
                ],
                back_urls: {
                    success: `${process.env.FRONTEND_URL}/dashboard/pagos`,
                    failure: `${process.env.FRONTEND_URL}/dashboard/pagos`,
                    pending: `${process.env.FRONTEND_URL}/dashboard/pagos`
                },
                auto_return: "approved",
                external_reference: `${id}`,
                notification_url: `${process.env.API_URL}/pagos/webhook`
            }
        });

        // Enviar el preferenceId al frontend
        res.status(200).json({
            message: "Link de pago generado exitosamente.",
            preferenceId: response.id, // Enviar el preferenceId
        });

    } catch (error) {
        console.error("Error al generar el pago:", error);
        res.status(500).json({ message: "Error al generar el pago.", error });
    }
};

exports.webhookMercadoPago = async (req, res) => {
    try {
        const paymentId = req.query['data.id'];
        if (!paymentId) {
            return res.status(400).json({ message: 'ID de pago no recibido' });
        }

        const payment = new Payment(mercadoPago);
        const paymentResponse = await payment.get({ id: paymentId });
        console.log(paymentResponse);
        if (paymentResponse.status === 'approved') {
            const id = paymentResponse.external_reference;

            const pagoPendiente = await Pagos.findOne({
                where: { 
                    id, 
                    estado: 'pendiente' 
                }
            });

            if (pagoPendiente) {
                await pagoPendiente.update({
                    estado: 'pagado',
                    comprobante: `https://www.mercadopago.com.ar/tools/receipt-view/${paymentResponse.id}?origin=activities`
                });
                console.log(`Pago confirmado para el usuarioProyecto ID: ${id}`);
            }
        }

        res.sendStatus(200);
    } catch (error) {
        console.error("Error en el webhook de Mercado Pago:", error);
        res.status(500).json({ message: "Error en el webhook.", error });
    }
};