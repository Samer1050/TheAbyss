import { Model, DataTypes, Sequelize } from 'sequelize';
import Post from './Posts'; // Import the Post model for association

// Define the interface for the User model's attributes
interface UserAttributes {
  id?: number;
  username: string;
  password: string;
  balance?: number;
}

// Define the User model class
class User extends Model<UserAttributes> implements UserAttributes {
  public id!: number;
  public username!: string;
  public password!: string;
  public balance!: number;

  // Timestamps
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  // --- ASSOCIATIONS ---
  public static associate(models: any) {
    // A user can have many posts
    User.hasMany(models.Post, {
      foreignKey: 'userId',
      as: 'posts',
    });
    // A user has one email/profile
    User.hasOne(models.Email, {
      foreignKey: 'userId',
      as: 'email',
    });
    // A user can have many marketplace items
    User.hasMany(models.MarketplaceItem, {
      foreignKey: 'sellerId',
      as: 'marketplaceItems',
    });
    // A user can own many items
    User.hasMany(models.OwnedItem, {
      foreignKey: 'userId',
      as: 'ownedItems',
    });
  }
}

// Export a function to initialize the model
export default (sequelize: Sequelize): typeof User => {
  User.init({
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    username: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    balance: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 100.00, // Starting balance of 100 NEX
    },
  }, {
    sequelize,
    tableName: 'Users', // Explicitly define table name
    modelName: 'User',
  });

  return User;
};