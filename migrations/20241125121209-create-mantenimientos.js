'use strict';

module.exports = {
    up: async (queryInterface, Sequelize) => {
        await queryInterface.createTable('Mantenimientos', {
            id: {
                type: Sequelize.INTEGER,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false,
            },
            usuariosProyectosId: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'usuariosProyectos', // Nombre de la tabla de referencia
                    key: 'id',
                },
                onDelete: 'CASCADE',
            },
            electricistasProyectosId: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'electricistasProyectos', // Nombre de la tabla de referencia
                    key: 'id',
                },
                onDelete: 'CASCADE',
            },
            observaciones: {
                type: Sequelize.TEXT,
                allowNull: true,
            },
            campo1: {
                type: Sequelize.ENUM('Si', 'No', 'NC'),
                allowNull: false,
            },
            campo2: {
                type: Sequelize.ENUM('Si', 'No', 'NC'),
                allowNull: false,
            },
            campo3: {
                type: Sequelize.ENUM('Si', 'No', 'NC'),
                allowNull: false,
            },
            campo4: {
                type: Sequelize.ENUM('Si', 'No', 'NC'),
                allowNull: false,
            },
            campo5: {
                type: Sequelize.ENUM('Si', 'No', 'NC'),
                allowNull: false,
            },
            campo6: {
                type: Sequelize.ENUM('Si', 'No', 'NC'),
                allowNull: false,
            },
            campo7: {
                type: Sequelize.ENUM('Si', 'No', 'NC'),
                allowNull: false,
            },
            campo8: {
                type: Sequelize.ENUM('Si', 'No', 'NC'),
                allowNull: false,
            },
            campo9: {
                type: Sequelize.ENUM('Si', 'No', 'NC'),
                allowNull: false,
            },
            valorNumerico1: {
                type: Sequelize.DECIMAL(10, 2),
                allowNull: true,
            },
            valorNumerico2: {
                type: Sequelize.DECIMAL(10, 2),
                allowNull: true,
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
        await queryInterface.dropTable('Mantenimientos');
    },
};
