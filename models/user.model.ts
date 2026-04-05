import mongoose, { Model } from "mongoose";

interface IUser {
  username: string;
  email: string;
  password?: string;
  provider?: 'local' | 'google' | 'apple' | 'github';
  providerId?: string;
  createdAt?: Date;
  updatedAt?: Date;
  refreshToken?: string;
}

const userSchema = new mongoose.Schema<IUser>({
  username: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String },
  provider: { type: String, enum: ['local', 'google', 'apple', 'github'], default: 'local' },
  providerId: { type: String },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  refreshToken: { type: String },
});

const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", userSchema);

export { User };