'use strict';

module.exports = {
 up: async (queryInterface, Sequelize) => {
  await queryInterface.addColumn('Users', 'balance', {
   type: Sequelize.DECIMAL(10, 2),
   allowNull: false,
   defaultValue: 1000.00, // Starting balance of 1000 NEX
  });
 },

 down: async (queryInterface, Sequelize) => {
  await queryInterface.removeColumn('Users', 'balance');
 }
};