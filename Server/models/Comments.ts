import { Model, DataTypes, Sequelize } from 'sequelize';

interface CommentAttributes {
 id?: number;
 postId: number;
 username: string;
 text: string;
}

class Comment extends Model<CommentAttributes> implements CommentAttributes {
 public id!: number;
 public postId!: number;
 public username!: string;
 public text!: string;

 public readonly createdAt!: Date;
 public readonly updatedAt!: Date;

 static associate(models: any) {
  Comment.belongsTo(models.Post, { foreignKey: 'postId', as: 'post' });
 }
}

export default (sequelize: Sequelize): typeof Comment => {
 Comment.init({
  id: {
   type: DataTypes.INTEGER,
   autoIncrement: true,
   primaryKey: true,
  },
  postId: {
   type: DataTypes.INTEGER,
   allowNull: false,
  },
  username: {
   type: DataTypes.STRING,
   allowNull: false,
  },
  text: {
   type: DataTypes.TEXT,
   allowNull: false,
  },
 }, {
  sequelize,
  modelName: 'Comment',
  tableName: 'Comments',
  timestamps: true,
 });
 return Comment;
};
