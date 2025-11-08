import { Model, DataTypes, Sequelize } from 'sequelize';

// Define the interface for the OwnedItems model's attributes
interface OwnedItemsAttributes {
 id?: number;
 userId: number;
 itemId: number;
 purchasePrice?: number; // Store the price at time of purchase
 purchaseDate?: Date;
}

// Define the OwnedItems model class
class OwnedItems extends Model<OwnedItemsAttributes> implements OwnedItemsAttributes {
 public id!: number;
 public userId!: number;
 public itemId!: number;
 public purchasePrice!: number;
 public purchaseDate!: Date;

 // Timestamps
 public readonly createdAt!: Date;
 public readonly updatedAt!: Date;

 // --- ASSOCIATIONS ---
 public static associate(models: any) {
  // An owned item belongs to a user
  OwnedItems.belongsTo(models.User, {
   foreignKey: 'userId',
   as: 'owner',
  });

  // An owned item references a marketplace item
  OwnedItems.belongsTo(models.MarketplaceItem, {
   foreignKey: 'itemId',
   as: 'item',
  });
 }
}

// Initialize the OwnedItems model
export default (sequelize: Sequelize, DataTypes: any, models?: any) => {
 OwnedItems.init(
  {
   id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
   },
   userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
   },
   itemId: {
    type: DataTypes.INTEGER,
    allowNull: false,
   },
   purchasePrice: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0,
    comment: 'Price paid at time of purchase',
   },
   purchaseDate: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
    comment: 'When the item was acquired',
   },
  },
  {
   sequelize,
   modelName: 'OwnedItem',
   tableName: 'OwnedItems',
   timestamps: true,
  }
 );

 return OwnedItems;
};
