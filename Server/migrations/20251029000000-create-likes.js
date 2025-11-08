'use strict';

module.exports = {
 up: async (queryInterface, Sequelize) => {
  await queryInterface.createTable('Likes', {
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
   postId: {
    type: Sequelize.INTEGER,
    allowNull: false,
    references: {
     model: 'Posts',
     key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE'
   },
   likeType: {
    type: Sequelize.ENUM('like', 'love', 'laugh', 'wow', 'sad', 'angry'),
    allowNull: false,
    defaultValue: 'like'
   },
   createdAt: {
    allowNull: false,
    type: Sequelize.DATE,
    defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
   },
   updatedAt: {
    allowNull: false,
    type: Sequelize.DATE,
    defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP')
   }
  });

  // Add unique constraint to prevent duplicate likes from same user on same post
  await queryInterface.addIndex('Likes', ['userId', 'postId'], {
   unique: true,
   name: 'unique_user_post_like'
  });

  // Add indexes for performance
  await queryInterface.addIndex('Likes', ['postId']);
  await queryInterface.addIndex('Likes', ['userId']);
 },

 down: async (queryInterface, Sequelize) => {
  await queryInterface.dropTable('Likes');
 }
};