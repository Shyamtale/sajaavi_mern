import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { 
    type: String, 
    required: function() {
      return this.authProvider === 'local';
    } 
  },
  googleId: { type: String, default: null },
  authProvider: { type: String, default: 'local' },
  isAdmin: { type: Boolean, default: false },
  address: { type: String, default: '' },
  phone: { type: String, default: '' },
  savedAddresses: { type: Array, default: [] },
  resetPasswordToken: { type: String, default: null },
  resetPasswordExpires: { type: Date, default: null },
}, { timestamps: true });

const User = mongoose.models.User || mongoose.model('User', userSchema);
export default User;
