import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  username: String,
  role: { type: String, enum: ['user', 'parent', 'admin'], default: 'user' },
  subscription: {
    tier: { type: String, enum: ['free', 'supporter', 'plus', 'pro'], default: 'free' },
    status: String,
    stripeCustomerId: String,
    stripeSubscriptionId: String,
  },
  profile: {
    age: Number,
    country: String,
    language: String,
    timezone: String,
  },
  preferences: {
    notifications: Boolean,
    emailAlerts: Boolean,
    theme: String,
  },
  emergencyContacts: [{
    name: String,
    phone: String,
    relationship: String,
  }],
  parentalControls: {
    enabled: Boolean,
    parentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    restrictions: [String],
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: Date,
  lastLoginAt: Date,
});

export default mongoose.model('User', userSchema);
