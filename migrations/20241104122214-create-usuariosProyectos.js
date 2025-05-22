'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('usuariosProyectos', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      usuarioId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'Users', // Nombre de la tabla de usuarios
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      proyectoId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'Proyectos', // Nombre de la tabla de proyectos
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      montoPago: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
      },
      montoCuota: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      montoAhorrado: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      equipoAsignado: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('usuariosProyectos');
  },
};