module.exports = (sequelize, DataTypes) => {
    const usuariosProyectos = sequelize.define('usuariosProyectos', {
        montoPago: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
        },
        montoCuota: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        montoAhorrado: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        equipoAsignado: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        createdAt: {
            type: DataTypes.DATE,
            allowNull: false,
        }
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
        

        // Relación con Mantenimientos
        usuariosProyectos.hasMany(models.Mantenimientos, {
            foreignKey: 'usuariosProyectosId',
            as: 'mantenimientos', // Alias para acceder a los mantenimientos asociados
        });

        // Relación con Pagos
        usuariosProyectos.hasMany(models.Pagos, {
        foreignKey: 'usuariosProyectosId',
        as: 'pagos',
  });
        
    };

    return usuariosProyectos;
};