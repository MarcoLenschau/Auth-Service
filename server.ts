import express from 'express';
import cors from 'cors';
import otpRoutes from './routes/otp.routes';
import registerRoutes from './routes/register.routes';
import loginRoutes from './routes/login.routes';
import verifyRoutes from './routes/verify.routes';
import refreshRoutes from './routes/refresh.routes';
import logoutRoutes from './routes/logout.routes';
import fs from 'fs';

const app = express();
app.use(cors());
app.use(express.json());
app.use(otpRoutes);
app.use(registerRoutes);
app.use(loginRoutes);
app.use(refreshRoutes);
app.use(verifyRoutes);
app.use(logoutRoutes);

if (fs.existsSync('.env')) require('dotenv').config();

app.listen(process.env.AUTH_SERVICE_PORT, () => console.log(`Auth Service is running on port ${process.env.AUTH_SERVICE_PORT}`));
