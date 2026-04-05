import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  username: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String },
  provider: { type: String, enum: ['local', 'google', 'apple', 'github'], default: 'local' },
  providerId: { type: String },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  refreshTokens: [{ type: String }],
}, {
  versionKey: false
});

const User = mongoose.models.User || mongoose.model('User', userSchema);

export { User };
