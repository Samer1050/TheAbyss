'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
 async up(queryInterface, Sequelize) {
  await queryInterface.createTable('marketplace_items', {
   id: {
    allowNull: false,
    autoIncrement: true,
    primaryKey: true,
    type: Sequelize.INTEGER
   },
   title: {
    type: Sequelize.STRING,
    allowNull: false
   },
   description: {
    type: Sequelize.TEXT,
    allowNull: false
   },
   price: {
    type: Sequelize.DECIMAL(10, 2),
    allowNull: false
   },
   category: {
    type: Sequelize.ENUM('digital', 'physical', 'service', 'rare'),
    allowNull: false
   },
   seller: {
    type: Sequelize.STRING,
    allowNull: false
   },
   sellerId: {
    type: Sequelize.INTEGER,
    allowNull: false,
    references: {
     model: 'Users',
     key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE'
   },
   image: {
    type: Sequelize.STRING,
    allowNull: true
   },
   rarity: {
    type: Sequelize.ENUM('common', 'uncommon', 'rare', 'legendary', 'mythic'),
    allowNull: true,
    defaultValue: 'common'
   },
   tags: {
    type: Sequelize.TEXT,
    allowNull: true,
    defaultValue: ''
   },
   isActive: {
    type: Sequelize.BOOLEAN,
    allowNull: false,
    defaultValue: true
   },
   createdAt: {
    allowNull: false,
    type: Sequelize.DATE
   },
   updatedAt: {
    allowNull: false,
    type: Sequelize.DATE
   }
  });

  // Add indexes for better performance
  await queryInterface.addIndex('marketplace_items', ['category']);
  await queryInterface.addIndex('marketplace_items', ['sellerId']);
  await queryInterface.addIndex('marketplace_items', ['rarity']);
  await queryInterface.addIndex('marketplace_items', ['isActive']);
 },

 async down(queryInterface, Sequelize) {
  await queryInterface.dropTable('marketplace_items');
 }
};