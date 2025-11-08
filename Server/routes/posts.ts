import express from 'express';
import db from '../models';
import { validateToken } from '../middlewares/validateToken';
import multer from 'multer';

const router = express.Router();
const upload = multer({ dest: 'uploads/' });

// GET /posts - fetch all posts
router.get('/', async (req, res) => {
 try {
  const posts = await db.Post.findAll({
   include: [
    {
     model: db.Email,
     attributes: ['profilePic'],
     required: false,
     where: { userId: db.Sequelize.col('Post.userId') }
    }
   ],
   order: [['createdAt', 'DESC']]
  });
  const postsWithPic = posts.map((post: any) => ({
   ...post.toJSON(),
   profilePic: post.Email?.profilePic || 'https://www.gravatar.com/avatar?d=mp'
  }));
  res.json(postsWithPic);
 } catch (error) {
  console.log(error);
  res.status(500).json({ error: 'Failed to process request' });
 }
});

router.post('/', validateToken, upload.fields([
 { name: 'image', maxCount: 1 },
 { name: 'video', maxCount: 1 }
]), async (req, res) => {
 try {
  const { title, content } = req.body;
  const userId = (req as any).user.id;
  const username = (req as any).user.username;
  const imageFile = req.files && (req.files as any).image ? (req.files as any).image[0] : null;
  const videoFile = req.files && (req.files as any).video ? (req.files as any).video[0] : null;
  const image = imageFile ? imageFile.filename : null;
  const video = videoFile ? videoFile.filename : null;
  const newPost = await db.Post.create({ title, content, image, video, userId, username });
  res.status(201).json(newPost);
 } catch (error) {
  console.log(error);
  res.status(500).json({ error: 'Failed to create post' });
 }
});

router.get('/mine', validateToken, async (req, res) => {
 try {
  const userId = (req as any).user.id;
  const posts = await db.Post.findAll({ where: { userId: userId } });
  res.json(posts);
 } catch (error) {
  res.status(500).json({ error: 'Failed to process request' });
 }
});


router.delete('/:id', validateToken, async (req, res) => {
 const postId = req.params.id;
 const userId = (req as any).user.id;

 try {
  const post = await db.Post.findByPk(postId);
  console.log('Delete request:', { postId, userId, post }); // Add this line
  if (!post) {
   return res.status(404).json({ error: 'Post not found' });
  }
  if (post.userId !== userId) {
   return res.status(403).json({ error: 'Unauthorized' });
  }
  // Delete all likes for this post first
  await db.Likes.destroy({ where: { postId } });
  await post.destroy();
  res.status(204).send();
 } catch (error) {
  console.error('Delete error:', error); // Add this line
  res.status(500).json({ error: 'Failed to process request' });
 }
});

router.get('/:id', async (req, res) => {
 try {
  const postId = req.params.id;
  const post = await db.Post.findByPk(postId);
  if (!post) {
   return res.status(404).json({ error: 'Post not found' });
  }
  res.json(post);
 } catch (error) {
  res.status(500).json({ error: 'Failed to process request' });
 }
});



export default router;
