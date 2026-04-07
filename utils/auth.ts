import type { Request, Response } from 'express';
import { User } from "../models/user.model";

const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const argon2 = require('argon2');
const peper = process.env.PEPER!;
const mongoose = require('mongoose');
let dbConnected = false;

const createJwtToken = (user: any, expiresIn: string) => {
    return jwt.sign({userId: user._id, email: user.email, role: user.role || "USER"}, process.env.JWT_SECRET!, {expiresIn});
}

const createToken = async (user: any) => {
    const token = createJwtToken(user, process.env.EXPIRATION_TIME!);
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
            password: hashedPassword,
            role: req.body.role
        });
        await newUser.save();
        await sendEmailNotification(newUser);
        return res.status(201).send("Created: User registered successfully");
    } catch (err: any) {
        return res.status(500).send("Internal Server Error");
    }
};

/**
 * Sends an email notification to a newly registered user.
 *
 * @param newUser - An object containing the details of the new user. 
 *                  It is expected to have an `email` property.
 * @remarks This function sends a POST request to the email service API to send a welcome email.ed.
 * @throws Will throw an error if the fetch request fails.
 */
const sendEmailNotification = async (newUser: any) => {
    const serviceToken = createServiceToken();
    await fetch(`${process.env.EMAIL_SERVICE_URL}/api/email/send`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "token": serviceToken.toString()
        },
        body: JSON.stringify({
            to: newUser.email,
            subject: "Welcome to our service",
            text: "Thank you for registering!"
        })
    });
};

/**
 * Generates a service token with a short expiration time.
 * The token is created using a predefined payload containing the service ID, 
 * the administrator's email (retrieved from environment variables), and an admin role.
 * 
 * @returns {string} A JWT token valid for 1 minute.
 */
const createServiceToken = () => createJwtToken({_id: "service", email: process.env.ADMIN_EMAIL!, role: "ADMIN"}, "1m");

export { createToken, createJwtToken, saveUserToDatabase, connectToDb };