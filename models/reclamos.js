'use strict';

module.exports = (sequelize, DataTypes) => {
  const reclamo = sequelize.define('Reclamo', {
    titulo: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    problema: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    estado: {
      type: DataTypes.ENUM('pendiente', 'en proceso', 'resuelto'),
      defaultValue: 'pendiente',
      allowNull: false,
    },
  });

  reclamo.associate = (models) => {
    // Asociación con 'usuariosProyectos' en lugar de 'User'
    reclamo.belongsTo(models.usuariosProyectos, {
      foreignKey: {
        name: 'usuariosProyectosId',
        allowNull: false,
      },
      as: 'usuariosProyectos',
    });

    // Validación para asegurar que el usuario tenga el rol 'usuario' en el modelo usuariosProyectos
    reclamo.addHook('beforeCreate', async (reclamo, options) => {
      const usuarioProyecto = await models.usuariosProyectos.findByPk(reclamo.usuariosProyectosId, {
        include: [{ model: models.User, as: 'usuario' }]
      });
      if (!usuarioProyecto || usuarioProyecto.usuario.role !== 'usuario') {
        throw new Error('El reclamo solo puede ser creado por un usuario con el rol "usuario".');
      }
    });
  };

  return reclamo;
};
