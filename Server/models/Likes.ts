import { DataTypes, Model, Optional, Sequelize } from 'sequelize';

interface LikesAttributes {
 id: number;
 userId: number;
 postId: number;
 likeType: 'like' | 'love' | 'laugh' | 'wow' | 'sad' | 'angry';
 createdAt?: Date;
 updatedAt?: Date;
}

interface LikesCreationAttributes extends Optional<LikesAttributes, 'id' | 'createdAt' | 'updatedAt'> { }

class Likes extends Model<LikesAttributes, LikesCreationAttributes> implements LikesAttributes {
 public id!: number;
 public userId!: number;
 public postId!: number;
 public likeType!: 'like' | 'love' | 'laugh' | 'wow' | 'sad' | 'angry';
 public readonly createdAt!: Date;
 public readonly updatedAt!: Date;

 // --- ASSOCIATIONS ---
 public static associate(models: any) {
  Likes.belongsTo(models.User, {
   foreignKey: 'userId',
   as: 'user',
  });
  Likes.belongsTo(models.Post, {
   foreignKey: 'postId',
   as: 'post',
  });
 }
}

// Export a function to initialize the model
export default (sequelize: Sequelize, DataTypes: any): typeof Likes => {
 Likes.init(
  {
   id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
   },
   userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
     model: 'Users',
     key: 'id',
    },
   },
   postId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
     model: 'Posts',
     key: 'id',
    },
   },
   likeType: {
    type: DataTypes.ENUM('like', 'love', 'laugh', 'wow', 'sad', 'angry'),
    allowNull: false,
    defaultValue: 'like',
   },
  },
  {
   sequelize,
   tableName: 'Likes',
   indexes: [
    {
     unique: true,
     fields: ['userId', 'postId'],
     name: 'unique_user_post_like'
    },
    {
     fields: ['postId']
    },
    {
     fields: ['userId']
    }
   ]
  }
 );

 return Likes;
};