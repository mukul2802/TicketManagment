import express from 'express';
import { getAllUsers, getUserById, loginUser, registerUser, updateUser } from '../controllers/authControllers.js';

const router = express.Router();


router.post('/users/register', registerUser);
router.post('/users/login', loginUser);
router.get('/users', getAllUsers);
router.patch('/users/:id', updateUser);
router.get('/users/:id', getUserById);

export default router;