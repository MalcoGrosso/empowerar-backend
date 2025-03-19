module.exports = (sequelize, DataTypes) => {
    const Pagos = sequelize.define('Pagos', {
        usuariosProyectosId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'usuariosProyectos',
                key: 'id', // Referencia al id primario de usuariosProyectos
            },
        },
        monto: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false, // Copia inicial de montoPago
        },
        comprobante: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        interes: {
            type: DataTypes.BOOLEAN,
            defaultValue: false,
        },
        estado: {
            type: DataTypes.ENUM('pendiente', 'pagado', 'rechazado'),
            allowNull: false,
            defaultValue: 'pendiente', // El estado inicial es "pendiente"
        },
    });

    Pagos.associate = (models) => {
        Pagos.belongsTo(models.usuariosProyectos, {
            foreignKey: 'usuariosProyectosId',
            as: 'usuarioProyecto',
        });
    };

    return Pagos;
};