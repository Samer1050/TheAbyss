import express from 'express';
import { validateToken } from '../middlewares/validateToken';
import db from '../models';

const router = express.Router();

// Get likes for a specific post
router.get('/post/:postId', async (req, res) => {
 try {
  const postId = parseInt(req.params.postId);

  const likes = await db.Likes.findAll({
   where: { postId }
  });

  const count = likes.length;

  res.json({
   count,
   likes: likes.map((like: any) => ({
    id: like.id,
    userId: like.userId,
    likeType: like.likeType,
    createdAt: like.createdAt
   }))
  });
 } catch (error) {
  console.error('Error fetching likes:', error);
  res.status(500).json({ error: 'Failed to fetch likes' });
 }
});

// Add a like to a post
router.post('/', validateToken, async (req: any, res) => {
 try {
  const { postId, likeType = 'like' } = req.body;
  const userId = req.user.id;

  // Check if post exists
  const post = await db.Post.findByPk(postId);
  if (!post) {
   return res.status(404).json({ error: 'Post not found' });
  }

  // Check if user already liked this post
  const existingLike = await db.Likes.findOne({
   where: { userId, postId }
  });

  if (existingLike) {
   return res.status(400).json({ error: 'You have already liked this post' });
  }

  // Create the like
  const like = await db.Likes.create({
   userId,
   postId,
   likeType
  });

  res.status(201).json({
   message: 'Post liked successfully',
   like: {
    id: like.id,
    userId: like.userId,
    postId: like.postId,
    likeType: like.likeType,
    createdAt: like.createdAt
   }
  });
 } catch (error) {
  console.error('Error creating like:', error);
  res.status(500).json({ error: 'Failed to like post' });
 }
});

// Remove a like from a post
router.delete('/post/:postId', validateToken, async (req: any, res) => {
 try {
  const postId = parseInt(req.params.postId);
  const userId = req.user.id;

  const like = await db.Likes.findOne({
   where: { userId, postId }
  });

  if (!like) {
   return res.status(404).json({ error: 'Like not found' });
  }

  await like.destroy();

  res.json({ message: 'Post unliked successfully' });
 } catch (error) {
  console.error('Error removing like:', error);
  res.status(500).json({ error: 'Failed to unlike post' });
 }
});

// Get all likes by a user
router.get('/user/:userId', async (req, res) => {
 try {
  const userId = parseInt(req.params.userId);

  const likes = await db.Likes.findAll({
   where: { userId },
   order: [['createdAt', 'DESC']]
  });

  res.json(likes);
 } catch (error) {
  console.error('Error fetching user likes:', error);
  res.status(500).json({ error: 'Failed to fetch user likes' });
 }
});

export default router;