module.exports = (sequelize, DataTypes) => {
    const usuariosProyectos = sequelize.define('usuariosProyectos', {
        montoPago: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
        },
    });

    usuariosProyectos.associate = (models) => {
        usuariosProyectos.belongsTo(models.Proyectos, {
            foreignKey: {
                name: 'proyectoId',
                allowNull: false,
            },
            as: 'proyecto',
        });

        usuariosProyectos.belongsTo(models.User, {
            foreignKey: {
                name: 'userId',
                allowNull: false,
            },
            as: 'usuario',
        });

        // Asociación con el modelo Reclamo
        usuariosProyectos.hasMany(models.Reclamo, {
            foreignKey: 'usuariosProyectosId',
                as: 'reclamos'
        });
    };

    return usuariosProyectos;
};