import express from 'express';
import cors from 'cors';
import postsRouter from './routes/posts';
import usersRouter from './routes/users';
import commentsRouter from './routes/comments';
import marketplaceRouter from './routes/marketplace';
import likesRouter from './routes/likes';
import db from './models';
const app = express();
app.use('/uploads', express.static('uploads'));

app.use(cors());
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ limit: '20mb', extended: true }));
app.use('/posts', postsRouter);
app.use('/users', usersRouter);
app.use('/comments', commentsRouter);
app.use('/marketplace', marketplaceRouter);
app.use('/likes', likesRouter);

db.sequelize.sync().then(() => {
 app.listen(3001, () => {
  console.log("Server running");
 });
});