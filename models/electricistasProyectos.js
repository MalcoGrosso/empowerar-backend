module.exports = (sequelize, DataTypes) => {
    const electricistasProyectos = sequelize.define('electricistasProyectos', {}, {
        tableName: 'electricistasProyectos',
    });

    electricistasProyectos.associate = (models) => {
        electricistasProyectos.belongsTo(models.Proyectos, {
            foreignKey: {
                name: 'proyectoId',
                allowNull: false,
            },
            as: 'proyecto',
        });

        electricistasProyectos.belongsTo(models.User, {
            foreignKey: {
                name: 'electricistaId',
                allowNull: false,
            },
            as: 'electricista',
        });

        electricistasProyectos.hasMany(models.Mantenimientos, {
            foreignKey: 'electricistasProyectosId',
            as: 'mantenimientos',
        });
    };

    return electricistasProyectos;
};