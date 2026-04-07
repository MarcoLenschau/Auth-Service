import express, { Request, Response } from "express";
import jwt from "jsonwebtoken";

const router = express.Router();

router.post('/api/verify', async (req: Request, res: Response) => {
    if (!req.headers["token"]) {
        return res.status(400).send("Bad Request: Missing token header");
    }
    try {
        const decoded = jwt.verify(req.headers["token"].toString(), process.env.JWT_SECRET!);
        return res.status(200).json(decoded);
    }
    catch (err) {
        return res.status(401).send("Unauthorized: Invalid token");
    }
});

export default router;