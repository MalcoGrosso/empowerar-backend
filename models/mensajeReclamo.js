'use strict';

module.exports = (sequelize, DataTypes) => {
  const MensajeReclamo = sequelize.define('MensajeReclamo', {
    mensaje: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
  });

  MensajeReclamo.associate = (models) => {
    // Relación con el modelo Reclamo
    MensajeReclamo.belongsTo(models.Reclamo, {
      foreignKey: {
        name: 'reclamoId',
        allowNull: false,
      },
      as: 'reclamo',
    });

    // Relación con el modelo User
    MensajeReclamo.belongsTo(models.User, {
      foreignKey: {
        name: 'userId',
        allowNull: false,
      },
      as: 'usuario',
    });
  };

  return MensajeReclamo;
};
