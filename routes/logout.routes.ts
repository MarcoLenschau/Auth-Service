import express, { Request, Response } from 'express';
import { connectToDb } from '../utils/auth';
import { User } from '../models/user.model';
import mongoose from 'mongoose';

const router = express.Router();

router.post('/api/logout', async (req: Request, res: Response) => {
    if (!req.body || !req.body.email) {
        return res.status(400).send('Bad Request: Missing request body');
    }
    if (mongoose.connection.readyState !== 1) await connectToDb();
    const user = await User.findOne({ email: req.body.email });
    if (!user) return res.status(404).send('User not found');
    user.refreshToken = '';
    await user.save();
    return res.status(200).send({ message: 'Logout successful. Tokens destroyed.' });
});

export default router;
