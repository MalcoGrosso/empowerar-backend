'use strict';

module.exports = (sequelize, DataTypes) => {
  const Proyectos = sequelize.define('Proyectos', {
    nombre: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    descripcion: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    provincia: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    localidad: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    alias_pago: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    montoInteres: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  }, {
    hooks: {
      beforeCreate: async (proyecto) => {
        // Aquí puedes agregar lógica antes de crear un proyecto, 
        // por ejemplo, validaciones adicionales si las necesitas.
      }
    }
  });

  // Métodos de instancia, si necesitas alguno para Proyectos, puedes definirlo aquí.
  // Por ejemplo, si en el futuro quieres agregar lógica específica para actualizar estado.

  return Proyectos;
};