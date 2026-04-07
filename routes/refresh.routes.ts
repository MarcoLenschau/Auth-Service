import express, { Request, Response } from 'express';
import { createJwtToken, connectToDb } from '../utils/auth';
import { User } from '../models/user.model';
import mongoose from 'mongoose';

const router = express.Router();

router.post('/api/refresh', async (req: Request, res: Response) => {
    if (mongoose.connection.readyState !== 1) await connectToDb();
    const { email, refreshToken } = req.body;
    if (!email || !refreshToken) {
        return res.status(400).send('Bad Request: Missing email or refreshToken');
    }
    const user = await User.findOne({ email });
    if (!user || !user.refreshToken || user.refreshToken !== refreshToken) {
        return res.status(401).send('Unauthorized: Invalid refresh token');
    }
    const token = createJwtToken(user, process.env.EXPIRATION_TIME!);
    return res.status(200).send({ token });
});

export default router;
