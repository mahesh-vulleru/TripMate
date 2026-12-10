import mongoose, { type Document, type Model, Schema } from 'mongoose';
import { createBaseSchemaOptions } from './baseSchemaOptions.js';

export const DESTINATION_CATEGORIES = [
  'cultural',
  'coastal',
  'mountain',
  'city',
  'wellness',
  'adventure',
] as const;

export const DESTINATION_TYPES = [
  'city',
  'island',
  'mountain',
  'coastal',
  'heritage',
  'nature',
] as const;

export const DESTINATION_BUDGETS = ['budget', 'moderate', 'premium'] as const;

export type DestinationCategory = (typeof DESTINATION_CATEGORIES)[number];
export type DestinationType = (typeof DESTINATION_TYPES)[number];
export type DestinationBudget = (typeof DESTINATION_BUDGETS)[number];

export interface IDestination {
  name: string;
  slug: string;
  country: string;
  location: string;
  description: string;
  category: DestinationCategory;
  type: DestinationType;
  budget: DestinationBudget;
  startingPrice: number;
  currency: string;
  rating: number;
  reviewCount: number;
  popularity: number;
  imageUrl: string;
  gallery: string[];
  highlights: string[];
  bestTimeToVisit: string;
  idealDuration: string;
  featured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IDestinationDocument extends IDestination, Document {}

const destinationSchema = new Schema<IDestinationDocument>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    country: { type: String, required: true, trim: true, index: true },
    location: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: { type: String, enum: DESTINATION_CATEGORIES, required: true, index: true },
    type: { type: String, enum: DESTINATION_TYPES, required: true, index: true },
    budget: { type: String, enum: DESTINATION_BUDGETS, required: true, index: true },
    startingPrice: { type: Number, required: true, min: 0 },
    currency: { type: String, required: true, default: 'USD', uppercase: true },
    rating: { type: Number, required: true, min: 0, max: 5 },
    reviewCount: { type: Number, required: true, min: 0 },
    popularity: { type: Number, required: true, min: 0 },
    imageUrl: { type: String, required: true },
    gallery: { type: [String], default: [] },
    highlights: { type: [String], default: [] },
    bestTimeToVisit: { type: String, required: true },
    idealDuration: { type: String, required: true },
    featured: { type: Boolean, default: false },
  },
  createBaseSchemaOptions<IDestinationDocument>()
);

destinationSchema.index({ name: 'text', country: 'text', location: 'text' });

export const Destination: Model<IDestinationDocument> =
  mongoose.models.Destination ??
  mongoose.model<IDestinationDocument>('Destination', destinationSchema);
