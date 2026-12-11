import bcrypt from 'bcryptjs';
import mongoose, { type Document, type Model, Schema } from 'mongoose';
import { createBaseSchemaOptions } from './baseSchemaOptions.js';

export type UserRole =
  | 'user'
  | 'partner'
  | 'admin'
  | 'hotel_partner'
  | 'transport_partner'
  | 'travel_agent'
  | 'customer_support'
  | 'content_manager';

export interface IUser {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  avatarUrl?: string;
  isActive: boolean;
  savedDestinationIds: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

export interface IUserDocument extends IUser, Document {
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const userSchema = new Schema<IUserDocument>(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [80, 'Name cannot exceed 80 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false,
    },
    role: {
      type: String,
      enum: [
        'user',
        'partner',
        'admin',
        'hotel_partner',
        'transport_partner',
        'travel_agent',
        'customer_support',
        'content_manager',
      ],
      default: 'user',
      index: true,
    },
    avatarUrl: {
      type: String,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    savedDestinationIds: {
      type: [{ type: Schema.Types.ObjectId, ref: 'Destination' }],
      default: [],
    },
  },
  createBaseSchemaOptions<IUserDocument>()
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function (
  candidatePassword: string
): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password);
};

export const User: Model<IUserDocument> =
  mongoose.models.User ?? mongoose.model<IUserDocument>('User', userSchema);
