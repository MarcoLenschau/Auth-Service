import express, { Request, Response } from 'express';
import { createToken, getHashedPeper, connectToDb } from '../utils/auth';
import { User } from '../models/user.model';
import mongoose from 'mongoose';

const router = express.Router();

router.post('/api/login', async (req: Request, res: Response) => {
    if (mongoose.connection.readyState !== 1) await connectToDb();
    if (!req.body || !req.body.email || !req.body.password) {
        return res.status(400).send('Bad Request: Missing request body');
    }
    const user = await User.findOne({ email: req.body.email });
    if (!user) return res.status(401).send('Unauthorized: Wrong credentials');
    const hashedPeper = await getHashedPeper();
    const passwordToCheck = hashedPeper + req.body.password + hashedPeper;
    const isValid = await require('argon2').verify(user.password, passwordToCheck);
    if (!isValid) return res.status(401).send('Unauthorized: Wrong credentials');
    if (user.twoFactorEnabled) {
        const otp = req.body.otp;
        if (!otp) return res.status(401).send('Unauthorized: Two-factor authentication is enabled for this account.');
        const speakeasy = require('speakeasy');
        const verified = speakeasy.totp.verify({secret: user.twoFactorSecret, encoding: 'base32', token: otp, window: 1});
        if (!verified) return res.status(401).send('Unauthorized: Invalid OTP code');
    }
    const { token, refreshToken } = await createToken(user);
    return res.status(200).send({message: "Login successful", token, refreshToken});
});

export default router;
