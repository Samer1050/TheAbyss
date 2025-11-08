import express from 'express';
import db from '../models';
import { validateToken } from '../middlewares/validateToken';


const router = express.Router();



router.get('/:postId', async (req, res) => {
 const { postId } = req.params;
 try {
  const comments = await db.Comment.findAll({ where: { postId } });
  res.json(comments);
 } catch (error) {
  console.error(error);
 }
});
router.get('/', async (req, res) => {
 try {
  const comments = await db.Comment.findAll();
  res.json(comments);
 } catch (error) {
  console.error(error);
  res.status(500).json({ error: 'Internal server error' });
 }
});
router.post('/', validateToken, async (req, res) => {
 const { postId, text } = req.body;
 const username = (req as any).user.username;
 try {
  const newComment = await db.Comment.create({
   postId,
   text,
   username
  });
  res.status(201).json(newComment);
 } catch (error) {
  console.error(error);
 }
});




// Edit a comment
router.put('/:id', validateToken, async (req, res) => {
 const commentId = req.params.id;
 const username = (req as any).user.username;
 const { text } = req.body;
 try {
  const comment = await db.Comment.findByPk(commentId);
  if (!comment) {
   return res.status(404).json({ error: 'Comment not found' });
  }
  if (comment.username !== username) {
   return res.status(403).json({ error: 'You can only edit your own comments' });
  }
  comment.text = text;
  await comment.save();
  res.json(comment);
 } catch (error) {
  console.error(error);
  res.status(500).json({ error: 'Internal server error' });
 }
});

router.delete('/:id', validateToken, async (req, res) => {
 const commentId = req.params.id;
 const username = (req as any).user.username;

 try {
  const comment = await db.Comment.findByPk(commentId);
  if (!comment) {
   return res.status(404).json({ error: 'Comment not found' });
  }
  await comment.destroy();
  res.status(204).send();
 } catch (error) {
  console.error(error);
  res.status(500).json({ error: 'Internal server error' });
 }
});

export default router;
