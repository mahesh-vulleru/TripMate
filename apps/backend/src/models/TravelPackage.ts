import mongoose, { type Document, type Model, Schema } from 'mongoose';
import { DESTINATION_CATEGORIES, type DestinationCategory } from './Destination.js';
import { createBaseSchemaOptions } from './baseSchemaOptions.js';

export interface ITravelPackage {
  title: string;
  slug: string;
  destinationSlugs: string[];
  destinations: string[];
  description: string;
  duration: string;
  durationDays: number;
  price: number;
  currency: string;
  category: DestinationCategory;
  imageUrl: string;
  highlights: string[];
  includedServices: string[];
  featured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ITravelPackageDocument extends ITravelPackage, Document {}

const travelPackageSchema = new Schema<ITravelPackageDocument>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    destinationSlugs: { type: [String], required: true },
    destinations: { type: [String], required: true },
    description: { type: String, required: true, trim: true },
    duration: { type: String, required: true },
    durationDays: { type: Number, required: true, min: 1, index: true },
    price: { type: Number, required: true, min: 0 },
    currency: { type: String, required: true, default: 'USD', uppercase: true },
    category: { type: String, enum: DESTINATION_CATEGORIES, required: true, index: true },
    imageUrl: { type: String, required: true },
    highlights: { type: [String], default: [] },
    includedServices: { type: [String], default: [] },
    featured: { type: Boolean, default: false, index: true },
  },
  createBaseSchemaOptions<ITravelPackageDocument>()
);

travelPackageSchema.index({ title: 'text', destinations: 'text', description: 'text' });

export const TravelPackage: Model<ITravelPackageDocument> =
  mongoose.models.TravelPackage ??
  mongoose.model<ITravelPackageDocument>('TravelPackage', travelPackageSchema);
