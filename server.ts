import type { Request, Response } from 'express';
import { User } from "./models/user.model";

const app = require('express')();
const fs = require('fs');
const argon2 = require('argon2');
const mongoose = require('mongoose');

if (fs.existsSync('.env')) require('dotenv').config();

app.use(require('express').json());

app.listen(process.env.PORT, () => {
    console.log(`Auth Service is running on port ${process.env.PORT}`);
});

app.post("/api/register", async (req: Request, res: Response) => {
    if (!req.body || !req.body.username || !req.body.email || !req.body.password) {
        return missingRequestBody(res);
    }
    return saveUserToDatabase(req, res);
});

app.post("/api/login", (req: Request, res: Response) => {
    if (!req.body || !req.body.email || !req.body.password) {
        return missingRequestBody(res);
    }
}); 

app.post("/api/logout", (req: Request, res: Response) => {
    if (!req.body || !req.body.email || !req.body.password) {
        return missingRequestBody(res);
    }
}); 


const missingRequestBody = (res: Response) => {
    return res.status(400).send("Bad Request: Missing request body");
};

let dbConnected = false;

const connectToDb = async () => {
    if (!dbConnected) {
        try {
            await mongoose.connect(process.env.MONGO_URI!);
            dbConnected = true;
            console.log('MongoDB connected');
        } catch (err) {
            console.error('MongoDB connection error:', err);
            throw err;
        }
    }
};

const saveUserToDatabase = async (req: Request, res: Response) => {
    try {
        await connectToDb();
        const hashedPeper = await argon2.hash(process.env.PEPER!);
        const hashedPassword = await argon2.hash(hashedPeper + req.body.password + hashedPeper);
        const newUser = new User({
            username: req.body.username,
            email: req.body.email,
            password: hashedPassword
        });
        await newUser.save();
        return res.status(201).send("User registered successfully");
    } catch (err: any) {
        console.error('Error in saveUserToDatabase:', err);
        return res.status(500).send("Internal Server Error");
    }
};