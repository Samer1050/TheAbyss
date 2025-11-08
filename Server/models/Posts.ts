import { Model, DataTypes, Sequelize } from 'sequelize';

// Define the interface for the Post model's attributes
interface PostAttributes {
  id?: number;
  username: string;
  title: string;
  content: string;
  userId: number;
  image?: string | null;
  video?: string | null;
}

// Define the Post model class
class Post extends Model<PostAttributes> implements PostAttributes {
  public id!: number;
  public username!: string;
  public title!: string;
  public content!: string;
  public userId!: number;
  public image!: string | null;
  public video!: string | null;

  // Timestamps
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  // --- ASSOCIATIONS ---
  // Define associations here, for example:
  public static associate(models: any) {
    Post.belongsTo(models.User, {
      foreignKey: 'userId',
      as: 'author',
    });
  }
}

// Export a function to initialize the model
export default (sequelize: Sequelize, DataTypes: any, models?: any): typeof Post => {
  Post.init({
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    username: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    content: {
      type: DataTypes.STRING, // For longer content, you might prefer DataTypes.TEXT
      allowNull: false,
    },
    image: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    video: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Users', // This should match the table name for your User model
        key: 'id',
      },
    },
  }, {
    tableName: 'Posts', // Explicitly setting the table name
    sequelize, // We need to pass the connection instance
  });

  // Setup association if models are provided
  if (models) {
    Post.belongsTo(models.Email, { foreignKey: 'userId', targetKey: 'userId' });
  }
  return Post;
};




