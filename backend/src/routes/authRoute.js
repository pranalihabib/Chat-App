import express from 'express';
import {
  login,
  signup,
  logout,
  updateProfile,
} from '../controllers/authController.js';
import {protectRoute} from '../middlewares/authMiddleware.js';

const router = express.Router();

router.post('/login', login);
router.post('/signup', signup);
router.post('/logout', logout);
router.post('/update-profile', protectRoute, updateProfile);

export default router;
