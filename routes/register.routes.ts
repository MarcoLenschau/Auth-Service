import express, { Request, Response } from 'express';
import { saveUserToDatabase } from '../utils/auth';

const router = express.Router();

router.post('/api/register', async (req: Request, res: Response) => {
    if (!req.body || !req.body.username || !req.body.email || !req.body.password || !req.body.role) {
        return res.status(400).send('Bad Request: Missing request body');
    }
    return saveUserToDatabase(req, res);
});

export default router;
