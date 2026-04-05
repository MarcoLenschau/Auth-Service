import type { Request, Response } from 'express';
import { User } from "../models/user.model";

const app = require('express')();
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const fs = require('fs');
const argon2 = require('argon2');
const peper = process.env.PEPER!;
const mongoose = require('mongoose');
let dbConnected = false;

const createJwtToken = (user: any) => {
    return jwt.sign({userId: user._id, email: user.email}, process.env.JWT_SECRET!, {expiresIn: process.env.EXPIRATION_TIME});
}

const createToken = async (user: any) => {
    const token = createJwtToken(user);
    const refreshToken = crypto.randomBytes(256).toString('hex');
    user.refreshToken = refreshToken;
    await user.save();
    return {token, refreshToken};
};

const connectToDb = async () => {
    if (!dbConnected) {
        try {
            await mongoose.connect(process.env.MONGO_URI!);
            dbConnected = true;
        } catch (err) {
            throw err;
        }
    }
};

const saveUserToDatabase = async (req: Request, res: Response) => {
    try {
        await connectToDb();
        const hashedPassword = await argon2.hash(peper + req.body.password + peper);
        const newUser = new User({
            username: req.body.username,
            email: req.body.email,
            password: hashedPassword
        });
        await newUser.save();
        return res.status(201).send("Created: User registered successfully");
    } catch (err: any) {
        return res.status(500).send("Internal Server Error");
    }
};


const getHashedPeper = async () => {
    return peper;
};

export { createToken, createJwtToken, saveUserToDatabase, getHashedPeper, connectToDb };