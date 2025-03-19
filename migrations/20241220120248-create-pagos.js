'use strict';

module.exports = {
    up: async (queryInterface, Sequelize) => {
        await queryInterface.createTable('Pagos', {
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
                    model: 'usuariosProyectos',
                    key: 'id',
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE',
            },
            monto: {
                type: Sequelize.DECIMAL(10, 2),
                allowNull: false,
            },
            comprobante: {
                type: Sequelize.STRING,
                allowNull: true,
            },
            interes: {
                type: Sequelize.BOOLEAN,
                defaultValue: false,
            },
            estado: {
                type: Sequelize.ENUM('pendiente', 'pagado', 'rechazado'),
                allowNull: false,
                defaultValue: 'pendiente',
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
        await queryInterface.dropTable('Pagos');
    },
};
