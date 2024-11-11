'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('electricistasProyectos', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      proyectoId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'Proyectos', // Nombre de la tabla de Proyectos
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      electricistaId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'Users', // Nombre de la tabla de Users
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',  // Cambié a SET NULL para evitar problemas con claves no existentes
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('electricistasProyectos');
  }
};