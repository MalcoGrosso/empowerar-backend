module.exports = (sequelize, DataTypes) => {
    const Mantenimientos = sequelize.define('Mantenimientos', {
        // Relación con usuariosProyectos
        usuariosProyectosId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'usuariosProyectos', // Nombre de la tabla asociada
                key: 'id',
            },
        },
        // Relación con electricistasProyectos
        electricistasProyectosId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'electricistasProyectos', // Nombre de la tabla asociada
                key: 'id',
            },
        },
        observaciones: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        campo1: {
            type: DataTypes.ENUM('Si', 'No', 'NC'),
            allowNull: false,
        },
        campo2: {
            type: DataTypes.ENUM('Si', 'No', 'NC'),
            allowNull: false,
        },
        campo3: {
            type: DataTypes.ENUM('Si', 'No', 'NC'),
            allowNull: false,
        },
        campo4: {
            type: DataTypes.ENUM('Si', 'No', 'NC'),
            allowNull: false,
        },
        campo5: {
            type: DataTypes.ENUM('Si', 'No', 'NC'),
            allowNull: false,
        },
        campo6: {
            type: DataTypes.ENUM('Si', 'No', 'NC'),
            allowNull: false,
        },
        campo7: {
            type: DataTypes.ENUM('Si', 'No', 'NC'),
            allowNull: false,
        },
        campo8: {
            type: DataTypes.ENUM('Si', 'No', 'NC'),
            allowNull: false,
        },
        campo9: {
            type: DataTypes.ENUM('Si', 'No', 'NC'),
            allowNull: false,
        },
        valorNumerico1: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true,
        },
        valorNumerico2: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true,
        },
    });

    // Asociaciones
    Mantenimientos.associate = (models) => {
        // Relación con usuariosProyectos
        Mantenimientos.belongsTo(models.usuariosProyectos, {
            foreignKey: 'usuariosProyectosId',
            as: 'usuariosProyecto',
        });

        // Relación con electricistasProyectos
        Mantenimientos.belongsTo(models.electricistasProyectos, {
            foreignKey: 'electricistasProyectosId',
            as: 'electricistasProyecto',
        });
    };

    return Mantenimientos;
};
