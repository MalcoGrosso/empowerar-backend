'use strict';

const { faker } = require('@faker-js/faker');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    const proyectos = Array.from({ length: 10 }).map(() => ({
      nombre: faker.company.name(), // Nombre del proyecto
      descripcion: faker.lorem.paragraph(), // Descripción detallada
      provincia: faker.location.state(), // Provincia aleatoria
      localidad: faker.location.city(), // Localidad aleatoria
      alias_Pago: faker.helpers.replaceSymbols('alias-######'), // Alias de pago único
      createdAt: new Date(),
      updatedAt: new Date(),
    }));

    await queryInterface.bulkInsert('proyectos', proyectos, {});
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('proyectos', null, {});
  },
};
