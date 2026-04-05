import type { Request, Response } from 'express';
import { createToken, createJwtToken, saveUserToDatabase, getHashedPeper, connectToDb } from "./utils/auth";
import mongoose from 'mongoose';
import { User } from "./models/user.model";

const app = require('express')();
const fs = require('fs');
const argon2 = require('argon2');

if (fs.existsSync('.env')) require('dotenv').config();

app.use(require('express').json());

app.listen(process.env.PORT, () => {
    console.log(`Auth Service is running on port ${process.env.PORT}`);
});

app.post("/api/register", async (req: Request, res: Response) => {
    if (!req.body || !req.body.username || !req.body.email || !req.body.password) {
        return res.status(400).send("Bad Request: Missing request body");
    }
    return saveUserToDatabase(req, res);
});

app.post("/api/login", async (req: Request, res: Response) => {
    if (mongoose.connection.readyState !== 1) await connectToDb();
    if (!req.body || !req.body.email || !req.body.password) {
        return res.status(400).send("Bad Request: Missing request body");
    }
    const user = await User.findOne({ email: req.body.email });
    if (!user) return res.status(401).send("Unauthorized: Wrong credentials");
    const hashedPeper = await getHashedPeper();
    const isValid = await require('argon2').verify(user.password, hashedPeper + req.body.password + hashedPeper);
    if (!isValid) return res.status(401).send("Unauthorized: Wrong credentials");
    const {token, refreshToken} = await createToken(user);
    return res.status(200).send({message: "Login successful", token, refreshToken});
});

app.post("/api/refresh", async (req: Request, res: Response) => {
    if (mongoose.connection.readyState !== 1) await connectToDb();
    const { email, refreshToken } = req.body;
    if (!email || !refreshToken) {
        return res.status(400).send("Bad Request: Missing email or refreshToken");
    }
    const user = await User.findOne({ email });
    if (!user || !user.refreshToken || user.refreshToken !== refreshToken) {
        return res.status(401).send("Unauthorized: Invalid refresh token");
    }
    const token = createJwtToken(user);
    return res.status(200).send({ token });
});


app.post("/api/logout", async (req: Request, res: Response) => {
    if (!req.body || !req.body.email) {
        return res.status(400).send("Bad Request: Missing request body");
    }
    if (mongoose.connection.readyState !== 1) await connectToDb();
    const user = await User.findOne({ email: req.body.email });
    if (!user) return res.status(404).send("User not found");
    user.refreshToken = "";
    await user.save();
    return res.status(200).send({message: "Logout successful. Tokens destroyed."});
});
