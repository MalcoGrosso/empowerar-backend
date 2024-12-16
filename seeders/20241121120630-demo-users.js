'use strict';

const bcrypt = require('bcryptjs');
const { faker } = require('@faker-js/faker'); // Importa Faker.js

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const salt = await bcrypt.genSalt(10);

    // Generar usuarios dinámicamente
    const users = Array.from({ length: 10 }).map(() => ({
      firstName: faker.person.firstName(), // Genera un nombre aleatorio
      lastName: faker.person.lastName(),  // Genera un apellido aleatorio
      email: faker.internet.email(), // Genera un correo electrónico único
      password: bcrypt.hashSync('123', salt), // Contraseña encriptada
      dni: faker.string.numeric(8), // Genera un DNI aleatorio de 8 dígitos
      direccion: `${faker.location.street()} ${faker.location.buildingNumber()}, ${faker.location.city()}, Argentina`, // Dirección argentina
      estado: faker.datatype.boolean(), // Estado booleano aleatorio
      role: faker.helpers.arrayElement(['administrador', 'electricista', 'usuario']), // Selecciona un rol aleatorio
      createdAt: new Date(),
      updatedAt: new Date(),
    }));

    // Insertar en la base de datos
    await queryInterface.bulkInsert('Users', users, {});
  },

  down: async (queryInterface, Sequelize) => {
    // Eliminar usuarios generados por este seeder
    await queryInterface.bulkDelete('Users', null, {});
  },
};