import express from 'express';
import db from '../models';
import { validateToken } from '../middlewares/validateToken';
import bcrypt from 'bcrypt';
import { sign } from 'jsonwebtoken';
import { Op } from 'sequelize';

const router = express.Router();

const Users = db.User;
const Emails = db.Email;


router.get('/profile', validateToken, async (req, res) => {
 const userId = (req as any).user.id;
 const username = (req as any).user.username;
 try {
  // Get user's email/profile data
  const userProfile = await Emails.findOne({
   where: {
    userId: userId
   }
  });

  // Get user's balance
  let balance = 0;
  try {
   const user = await Users.findByPk(userId);
   balance = user && user.balance !== undefined ? user.balance : 0;
  } catch (balanceError) {
   console.log('Balance field might not exist yet:', balanceError);
   balance = 0;
  }


  if (!userProfile) {
   const response = {
    email: '',
    profilePic: 'https://www.gravatar.com/avatar?d=mp',
    username: username,
    balance: balance
   };

   return res.json(response);
  }

  const response = {
   id: userId,
   email: userProfile.email,
   profilePic: userProfile.profilePic || 'https://www.gravatar.com/avatar?d=mp',
   username: username,
   balance: balance
  };

  res.json(response);
 } catch (err) {
  console.log(err);
  res.json({ error: "Failed to retrieve profile" });
 }
});

router.post('/register', async (req, res) => {
 const { username, password } = req.body;
 try {
  const hash = await bcrypt.hash(password, 10);
  await Users.create({
   username: username,
   password: hash,
  });
  res.json("User created");
 } catch (err) {
  console.log(err);
  res.status(500).json({ error: "Registration failed" });
 }
});

router.get('/search', validateToken, async (req, res) => {
 const query = req.query.query as string;
 try {
  const users = await Users.findAll({
   where: {
    username: {
     [Op.like]: `%${query}%`
    }
   },
   include: [
    {
     model: Emails,
     as: 'email',
     attributes: ['email', 'profilePic'],
    },
    {
     model: db.Post,
     as: 'posts',
     attributes: ['id', 'title', 'content', 'createdAt', 'image', 'video'],
    }
   ]
  });
  res.json(users);
 } catch (err) {
  console.log(err);
  res.status(500).json({ err });
 }
});

router.post('/updateProfile', validateToken, async (req, res) => {
 const userId = (req as any).user.id;
 const { email, profilePic } = req.body;

 try {
  // Find the user's email record by userId
  let record = await Emails.findOne({ where: { userId } });
  // If updating, check if the new email is already used by another user
  if (email) {
   const emailExists = await Emails.findOne({ where: { email } });
   if (emailExists && emailExists.userId !== userId) {
    return res.json({ error: "Email already in use" });
   }
  }
  if (!record) {
   // Create new record if not found
   await Emails.create({ userId, email: email || '', profilePic: profilePic || 'https://www.gravatar.com/avatar?d=mp' });
   return res.json("Profile created");
  }
  // Update both email and profilePic for this user
  await record.update({ email: email || record.email, profilePic: profilePic || record.profilePic });
  res.json("Profile updated");
 } catch (err) {
  console.log(err);
  res.json({ error: "Profile update failed", details: (err as any).message });
 }
});


router.post('/login', async (req, res) => {
 const { username, password } = req.body;

 try {
  const user = await Users.findOne({
   where: {
    username: username,
   }
  })
  if (!user) {
   return res.status(400).json({ error: "User not found" });
  }

  const match = await bcrypt.compare(password, user.password);
  if (!match) {
   return res.status(400).json({ error: "Wrong Username and Password Combination" });
  }

  const accessToken = sign(
   { username: user.username, id: user.id },
   "importantsecret"
  );

  res.json({ token: accessToken, username: user.username, id: user.id });

 } catch (err) {
  console.log(err);
  res.status(500).json({ error: "Login failed" });
 }
});

// Get user balance
router.get('/balance', validateToken, async (req, res) => {
 const userId = (req as any).user.id;
 try {
  const user = await Users.findByPk(userId);
  if (!user) {
   return res.status(404).json({ error: "User not found" });
  }
  const balance = user.balance !== undefined ? user.balance : 0;
  res.json({ balance: balance });
 } catch (err) {
  console.log(err);
  res.json({ balance: 0 }); // Return 0 if balance field doesn't exist yet
 }
});

// Update user balance (for marketplace transactions)
router.post('/balance/update', validateToken, async (req, res) => {
 const userId = (req as any).user.id;
 const { amount, operation } = req.body; // operation: 'add' or 'subtract'

 try {
  const user = await Users.findByPk(userId);
  if (!user) {
   return res.status(404).json({ error: "User not found" });
  }

  let newBalance;
  if (operation === 'add') {
   newBalance = parseFloat(user.balance.toString()) + parseFloat(amount);
  } else if (operation === 'subtract') {
   newBalance = parseFloat(user.balance.toString()) - parseFloat(amount);
   if (newBalance < 0) {
    return res.status(400).json({ error: "Insufficient balance" });
   }
  } else {
   return res.status(400).json({ error: "Invalid operation. Use 'add' or 'subtract'" });
  }

  await user.update({ balance: newBalance });

  console.log(`User ${userId} balance updated from ${user.balance} to ${newBalance}`);

  res.json({
   success: true,
   newBalance: newBalance,
   message: `Balance updated successfully`
  });
 } catch (err) {
  console.log(err);
  res.status(500).json({ error: "Failed to update balance" });
 }
});

// Validate user session and return user info
router.get('/auth', validateToken, async (req, res) => {
 try {
  const userId = (req as any).user.id;
  const username = (req as any).user.username;

  // Get user's email/profile data
  const userProfile = await Emails.findOne({
   where: {
    userId: userId
   }
  });

  // Get user's balance
  let balance = 0;
  try {
   const user = await Users.findByPk(userId);
   balance = user && user.balance !== undefined ? user.balance : 0;
  } catch (balanceError) {
   console.log('Balance field might not exist yet:', balanceError);
   balance = 0;
  }

  const response = {
   id: userId,
   username: username,
   email: userProfile?.email || '',
   avatar: userProfile?.profilePic || 'https://www.gravatar.com/avatar?d=mp',
   balance: balance,
   authenticated: true
  };

  res.json(response);
 } catch (error) {
  console.error('Auth validation error:', error);
  res.status(401).json({
   error: 'Invalid or expired token',
   authenticated: false
  });
 }
});

export default router;
