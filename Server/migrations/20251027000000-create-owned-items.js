'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
 async up(queryInterface, Sequelize) {
  await queryInterface.createTable('OwnedItems', {
   id: {
    allowNull: false,
    autoIncrement: true,
    primaryKey: true,
    type: Sequelize.INTEGER
   },
   userId: {
    type: Sequelize.INTEGER,
    allowNull: false,
    references: {
     model: 'Users',
     key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE'
   },
   itemId: {
    type: Sequelize.INTEGER,
    allowNull: false,
    references: {
     model: 'MarketplaceItems',
     key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE'
   },
   purchasePrice: {
    type: Sequelize.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0,
    comment: 'Price paid at time of purchase'
   },
   purchaseDate: {
    type: Sequelize.DATE,
    allowNull: false,
    defaultValue: Sequelize.NOW,
    comment: 'When the item was acquired'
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

  // Add unique constraint to prevent duplicate ownership
  await queryInterface.addConstraint('OwnedItems', {
   fields: ['userId', 'itemId'],
   type: 'unique',
   name: 'unique_user_item_ownership'
  });

  // Add indexes for better query performance
  await queryInterface.addIndex('OwnedItems', ['userId'], {
   name: 'owned_items_user_id_idx'
  });

  await queryInterface.addIndex('OwnedItems', ['itemId'], {
   name: 'owned_items_item_id_idx'
  });
 },

 async down(queryInterface, Sequelize) {
  await queryInterface.dropTable('OwnedItems');
 }
};