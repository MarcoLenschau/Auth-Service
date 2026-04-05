import express from 'express';
import speakeasy from 'speakeasy';
import qrcode from 'qrcode';
import { User } from '../models/user.model';
import { connectToDb } from '../utils/auth';

const router = express.Router();

router.post('/api/otp/setup', async (req, res) => {
  await connectToDb();
  const { username, email } = req.body as { username?: string; email?: string };
  if (!username && !email) return res.status(400).json({error: 'Username or email required'});
  let user = null;
  if (email) {
    user = await User.findOne({ email });
  }
  if (!user && username) {
    user = await User.findOne({ username });
  }
  if (!user) return res.status(404).json({error: 'User not found (OTP-Setup)'});
  const secret = speakeasy.generateSecret({length: 20, name: `Auth-Service (${user.username || user.email})`, issuer: 'Auth-Service'});
  user.twoFactorSecret = secret.base32;
  user.twoFactorEnabled = false;
  await user.save();
  const otpauthUrl = secret.otpauth_url;
  const qr = otpauthUrl ? await qrcode.toDataURL(otpauthUrl) : null;
  res.json({ secret: secret.base32, otpauthUrl, qr });
});

router.post('/api/otp/verify', (req, res) => {
  connectToDb().then(() => {
    const { username, email, token } = req.body as { username?: string; email?: string; token: string };
    let userPromise = null;
    if (email) {
      userPromise = User.findOne({ email });
    } else if (username) {
      userPromise = User.findOne({ username });
    }
    (userPromise || Promise.resolve(null)).then(async user => {
      if (!user) return res.status(404).json({ error: 'User not found (OTP-Verify)' });
      if (!user.twoFactorSecret) return res.status(400).json({ error: 'No OTP setup for user' });
      const verified = speakeasy.totp.verify({secret: user.twoFactorSecret, encoding: 'base32', token, window: 0});
      if (verified && !user.twoFactorEnabled) {
        user.twoFactorEnabled = true;
        await user.save();
      }
      res.json({ verified });
    });
  });
});

export default router;
