import { Model, DataTypes, Sequelize } from 'sequelize';

// This function will be called from models/index.ts
export default (sequelize: Sequelize, DataTypes: any) => {
 class Email extends Model {
  public id!: number;
  public email!: string;
  public userId!: number;
  public profilePic!: string;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

 }

 Email.init({
  id: {
   type: DataTypes.INTEGER,
   autoIncrement: true,
   primaryKey: true,
  },
  email: {
   type: DataTypes.STRING,
   allowNull: false,
   unique: true,
   validate: {
    isEmail: true,
   },
  },
  userId: {
   type: DataTypes.INTEGER,
   allowNull: false,
  },
  profilePic: {
   type: DataTypes.TEXT,
   allowNull: true,
   defaultValue: 'https://www.gravatar.com/avatar?d=mp',
  },
 }, {
  sequelize,
  tableName: 'Emails',
  modelName: 'Email',
  timestamps: true,
 });

 // Email belongs to a user
 if (sequelize.models && sequelize.models.User) {
  Email.belongsTo(sequelize.models.User, { foreignKey: 'userId', as: 'user' });
 }
 return Email;
};
