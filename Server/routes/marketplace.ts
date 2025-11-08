import express from 'express';
import db from '../models';
import { validateToken } from '../middlewares/validateToken';
import { Op } from 'sequelize';

const router = express.Router();

const MarketplaceItems = db.MarketplaceItem;
const Users = db.User;
const Emails = db.Email;
const OwnedItems = db.OwnedItem;


router.get('/', async (req, res) => {
  try {
    const { category, search, sortBy, rarity, page = 1, limit = 20 } = req.query;

    const whereConditions: any = {
      isActive: true
    };

    if (category && category !== 'all') {
      whereConditions.category = category;
    }

    if (rarity && rarity !== 'all') {
      whereConditions.rarity = rarity;
    }

    if (search && typeof search === 'string') {
      const searchTerm = `%${search.toLowerCase()}%`;
      whereConditions[Op.or] = [
        db.sequelize.where(
          db.sequelize.fn('LOWER', db.sequelize.col('title')),
          Op.like,
          searchTerm
        ),
        db.sequelize.where(
          db.sequelize.fn('LOWER', db.sequelize.col('description')),
          Op.like,
          searchTerm
        ),
        db.sequelize.where(
          db.sequelize.fn('LOWER', db.sequelize.col('tags')),
          Op.like,
          searchTerm
        )
      ];

    }



    // Build order conditions
    let orderConditions: any = [['createdAt', 'DESC']];

    if (sortBy === 'price') {
      orderConditions = [['price', 'ASC']];
    } else if (sortBy === 'rarity') {
      // Custom rarity order: mythic > legendary > rare > uncommon > common
      orderConditions = [
        [db.sequelize.literal(`CASE 
          WHEN rarity = 'mythic' THEN 1
          WHEN rarity = 'legendary' THEN 2
          WHEN rarity = 'rare' THEN 3
          WHEN rarity = 'uncommon' THEN 4
          WHEN rarity = 'common' THEN 5
          ELSE 6
        END`), 'ASC']
      ];
    }

    const offset = (Number(page) - 1) * Number(limit);

    const items = await MarketplaceItems.findAndCountAll({
      where: whereConditions,
      order: orderConditions,
      limit: Number(limit),
      offset: offset,
      include: [
        {
          model: Users,
          as: 'sellerUser',
          attributes: ['username', 'id']
        }
      ]
    });

    // Transform the data to match frontend expectations
    const transformedItems = items.rows.map((item: any) => ({
      id: item.id,
      title: item.title,
      description: item.description,
      price: parseFloat(item.price),
      category: item.category,
      seller: item.seller,
      sellerId: item.sellerId,
      image: item.image,
      rarity: item.rarity,
      tags: item.tags ? JSON.parse(item.tags) : [],
      createdAt: item.createdAt,
      updatedAt: item.updatedAt
    }));

    res.json({
      items: transformedItems,
      totalCount: items.count,
      currentPage: Number(page),
      totalPages: Math.ceil(items.count / Number(limit))
    });

  } catch (error) {
    console.error('Error fetching marketplace items:', error);
    res.status(500).json({ error: 'Failed to fetch marketplace items' });
  }
});

// Get user's owned items
router.get('/owned', validateToken, async (req, res) => {
  try {
    const userId = (req as any).user.id;

    const ownedItems = await OwnedItems.findAll({
      where: { userId: userId },
      include: [
        {
          model: MarketplaceItems,
          as: 'item',
          attributes: ['id', 'title', 'description', 'category', 'rarity', 'image', 'tags']
        }
      ],
      order: [['purchaseDate', 'DESC']]
    });

    const transformedItems = ownedItems.map((ownership: any) => ({
      ownershipId: ownership.id,
      purchasePrice: parseFloat(ownership.purchasePrice),
      purchaseDate: ownership.purchaseDate,
      item: {
        id: ownership.item.id,
        title: ownership.item.title,
        description: ownership.item.description,
        category: ownership.item.category,
        rarity: ownership.item.rarity,
        image: ownership.item.image,
        tags: ownership.item.tags ? JSON.parse(ownership.item.tags) : []
      }
    }));

    res.json({ ownedItems: transformedItems });

  } catch (error) {
    console.error('Error fetching owned items:', error);
    res.status(500).json({ error: 'Failed to fetch owned items' });
  }
});

// Get single marketplace item by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const item = await MarketplaceItems.findOne({
      where: {
        id: id,
        isActive: true
      },
      include: [
        {
          model: Users,
          as: 'sellerUser',
          attributes: ['username', 'id']
        }
      ]
    });

    if (!item) {
      return res.status(404).json({ error: 'Marketplace item not found' });
    }

    // Transform the data
    const transformedItem = {
      id: item.id,
      title: item.title,
      description: item.description,
      price: parseFloat(item.price),
      category: item.category,
      seller: item.seller,
      sellerId: item.sellerId,
      image: item.image,
      rarity: item.rarity,
      tags: item.tags ? JSON.parse(item.tags) : [],
      createdAt: item.createdAt,
      updatedAt: item.updatedAt
    };

    res.json(transformedItem);

  } catch (error) {
    console.error('Error fetching marketplace item:', error);
    res.status(500).json({ error: 'Failed to fetch marketplace item' });
  }
});

// Create new marketplace item (requires authentication)
router.post('/', validateToken, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const username = (req as any).user.username;

    const { title, description, price, category, image, rarity, tags } = req.body;

    // Validation
    if (!title || !description || !price || !category) {
      return res.status(400).json({
        error: 'Title, description, price, and category are required'
      });
    }

    if (title.trim().length < 3 || title.trim().length > 100) {
      return res.status(400).json({
        error: 'Title must be between 3 and 100 characters'
      });
    }

    if (description.trim().length < 10 || description.trim().length > 1000) {
      return res.status(400).json({
        error: 'Description must be between 10 and 1000 characters'
      });
    }

    if (price <= 0) {
      return res.status(400).json({ error: 'Price must be greater than 0' });
    } const validCategories = ['digital', 'physical', 'service', 'rare'];
    if (!validCategories.includes(category)) {
      return res.status(400).json({ error: 'Invalid category' });
    }

    const validRarities = ['common', 'uncommon', 'rare', 'legendary', 'mythic'];
    if (rarity && !validRarities.includes(rarity)) {
      return res.status(400).json({ error: 'Invalid rarity' });
    }

    const newItem = await MarketplaceItems.create({
      title,
      description,
      price,
      category,
      seller: username,
      sellerId: userId,
      image: image || null,
      rarity: rarity || 'common',
      tags: tags ? JSON.stringify(tags) : '',
      isActive: true
    });

    // Transform response
    const transformedItem = {
      id: newItem.id,
      title: newItem.title,
      description: newItem.description,
      price: parseFloat(newItem.price),
      category: newItem.category,
      seller: newItem.seller,
      sellerId: newItem.sellerId,
      image: newItem.image,
      rarity: newItem.rarity,
      tags: newItem.tags ? JSON.parse(newItem.tags) : [],
      createdAt: newItem.createdAt,
      updatedAt: newItem.updatedAt
    };

    res.status(201).json(transformedItem);

  } catch (error: any) {
    console.error('Error creating marketplace item:', error);

    // Handle Sequelize validation errors
    if (error.name === 'SequelizeValidationError') {
      const validationErrors = error.errors.map((err: any) => {
        if (err.validatorKey === 'len') {
          if (err.path === 'title') {
            return 'Title must be between 3 and 100 characters';
          } else if (err.path === 'description') {
            return 'Description must be between 10 and 1000 characters';
          }
        }
        return err.message;
      });

      return res.status(400).json({
        error: validationErrors.join(', ')
      });
    }

    res.status(500).json({ error: 'Failed to create marketplace item' });
  }
});

// Update marketplace item (only by seller)
router.put('/:id', validateToken, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const { id } = req.params;
    const { title, description, price, category, image, rarity, tags, isActive } = req.body;

    const item = await MarketplaceItems.findOne({
      where: { id: id }
    });

    if (!item) {
      return res.status(404).json({ error: 'Marketplace item not found' });
    }

    if (item.sellerId !== userId) {
      return res.status(403).json({ error: 'You can only edit your own items' });
    }

    // Update fields
    const updateData: any = {};
    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (price !== undefined) updateData.price = price;
    if (category !== undefined) updateData.category = category;
    if (image !== undefined) updateData.image = image;
    if (rarity !== undefined) updateData.rarity = rarity;
    if (tags !== undefined) updateData.tags = JSON.stringify(tags);
    if (isActive !== undefined) updateData.isActive = isActive;

    await MarketplaceItems.update(updateData, {
      where: { id: id }
    });

    // Get updated item
    const updatedItem = await MarketplaceItems.findByPk(id);

    const transformedItem = {
      id: updatedItem.id,
      title: updatedItem.title,
      description: updatedItem.description,
      price: parseFloat(updatedItem.price),
      category: updatedItem.category,
      seller: updatedItem.seller,
      sellerId: updatedItem.sellerId,
      image: updatedItem.image,
      rarity: updatedItem.rarity,
      tags: updatedItem.tags ? JSON.parse(updatedItem.tags) : [],
      createdAt: updatedItem.createdAt,
      updatedAt: updatedItem.updatedAt
    };

    res.json(transformedItem);

  } catch (error) {
    console.error('Error updating marketplace item:', error);
    res.status(500).json({ error: 'Failed to update marketplace item' });
  }
});

// Delete marketplace item (only by seller)
router.delete('/:id', validateToken, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const { id } = req.params;

    const item = await MarketplaceItems.findOne({
      where: { id: id }
    });

    if (!item) {
      return res.status(404).json({ error: 'Marketplace item not found' });
    }

    if (item.sellerId !== userId) {
      return res.status(403).json({ error: 'You can only delete your own items' });
    }

    // Soft delete by setting isActive to false
    await MarketplaceItems.update(
      { isActive: false },
      { where: { id: id } }
    );

    res.json({ message: 'Marketplace item deleted successfully' });

  } catch (error) {
    console.error('Error deleting marketplace item:', error);
    res.status(500).json({ error: 'Failed to delete marketplace item' });
  }
});

// Get marketplace items by seller
router.get('/seller/:sellerId', async (req, res) => {
  try {
    const { sellerId } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const offset = (Number(page) - 1) * Number(limit);

    const items = await MarketplaceItems.findAndCountAll({
      where: {
        sellerId: sellerId,
        isActive: true
      },
      order: [['createdAt', 'DESC']],
      limit: Number(limit),
      offset: offset,
      include: [
        {
          model: Users,
          as: 'sellerUser',
          attributes: ['username', 'id']
        }
      ]
    });

    const transformedItems = items.rows.map((item: any) => ({
      id: item.id,
      title: item.title,
      description: item.description,
      price: parseFloat(item.price),
      category: item.category,
      seller: item.seller,
      sellerId: item.sellerId,
      image: item.image,
      rarity: item.rarity,
      tags: item.tags ? JSON.parse(item.tags) : [],
      createdAt: item.createdAt,
      updatedAt: item.updatedAt
    }));

    res.json({
      items: transformedItems,
      totalCount: items.count,
      currentPage: Number(page),
      totalPages: Math.ceil(items.count / Number(limit))
    });

  } catch (error) {
    console.error('Error fetching seller items:', error);
    res.status(500).json({ error: 'Failed to fetch seller items' });
  }
});

router.post('/acquire', validateToken, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const { itemId } = req.body;

    // Check if item exists
    const item = await MarketplaceItems.findOne({ where: { id: itemId, isActive: true } });
    if (!item) {
      return res.status(404).json({ error: 'Item not found' });
    }
    const user = await Users.findByPk(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    if (parseFloat(user.balance.toString()) < parseFloat(item.price.toString())) {
      return res.status(400).json({ error: 'Insufficient balance' });
    }

    // Check if user already owns this item
    const existingOwnership = await OwnedItems.findOne({
      where: { userId: userId, itemId: itemId }
    });
    if (existingOwnership) {
      return res.status(400).json({ error: 'You already own this item' });
    }

    // Deduct balance and create ownership record
    user.balance -= parseFloat(item.price);
    await user.save();

    // Create owned item record
    await OwnedItems.create({
      userId: userId,
      itemId: itemId,
      purchasePrice: parseFloat(item.price.toString()),
      purchaseDate: new Date()
    });

    // Mark item as sold
    item.isActive = false;
    await item.save();

    res.json({
      message: 'Item acquired successfully',
      newBalance: parseFloat(user.balance.toString())
    });
  } catch (error) {
    console.error('Error acquiring item:', error);
    res.status(500).json({ error: 'Failed to acquire item' });
  }
});

export default router;