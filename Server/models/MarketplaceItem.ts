import { Model, DataTypes, Sequelize } from 'sequelize';

// Define the interface for the MarketplaceItem model's attributes
interface MarketplaceItemAttributes {
 id?: number;
 title: string;
 description: string;
 price: number;
 category: 'digital' | 'physical' | 'service' | 'rare';
 seller: string;
 sellerId: number;
 image?: string | null;
 rarity?: 'common' | 'uncommon' | 'rare' | 'legendary' | 'mythic';
 tags: string;
 isActive: boolean;
}

// Define the MarketplaceItem model class
class MarketplaceItem extends Model<MarketplaceItemAttributes> implements MarketplaceItemAttributes {
 public id!: number;
 public title!: string;
 public description!: string;
 public price!: number;
 public category!: 'digital' | 'physical' | 'service' | 'rare';
 public seller!: string;
 public sellerId!: number;
 public image!: string | null;
 public rarity!: 'common' | 'uncommon' | 'rare' | 'legendary' | 'mythic';
 public tags!: string;
 public isActive!: boolean;

 // Timestamps
 public readonly createdAt!: Date;
 public readonly updatedAt!: Date;

 // --- ASSOCIATIONS ---
 public static associate(models: any) {
  // A marketplace item belongs to a user (seller)
  MarketplaceItem.belongsTo(models.User, {
   foreignKey: 'sellerId',
   as: 'sellerUser'
  });

  // A marketplace item can be owned by many users
  MarketplaceItem.hasMany(models.OwnedItem, {
   foreignKey: 'itemId',
   as: 'ownerships'
  });
 }
}// Function to initialize the model
export default (sequelize: Sequelize, DataTypes: any, models?: any) => {
 MarketplaceItem.init(
  {
   id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
   },
   title: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
     notEmpty: true,
     len: [3, 100]
    }
   },
   description: {
    type: DataTypes.TEXT,
    allowNull: false,
    validate: {
     notEmpty: true,
     len: [10, 1000]
    }
   },
   price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
     min: 0
    }
   },
   category: {
    type: DataTypes.ENUM('digital', 'physical', 'service', 'rare'),
    allowNull: false,
   },
   seller: {
    type: DataTypes.STRING,
    allowNull: false,
   },
   sellerId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
     model: 'Users',
     key: 'id'
    }
   },
   image: {
    type: DataTypes.STRING,
    allowNull: true,
   },
   rarity: {
    type: DataTypes.ENUM('common', 'uncommon', 'rare', 'legendary', 'mythic'),
    allowNull: true,
    defaultValue: 'common'
   },
   tags: {
    type: DataTypes.TEXT,
    allowNull: true,
    defaultValue: '',
    comment: 'JSON string of tags array'
   },
   isActive: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true
   }
  },
  {
   tableName: 'marketplace_items',
   sequelize,
   indexes: [
    {
     fields: ['category']
    },
    {
     fields: ['sellerId']
    },
    {
     fields: ['rarity']
    },
    {
     fields: ['isActive']
    }
   ]
  }
 );

 return MarketplaceItem;
};