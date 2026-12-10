import mongoose, { type Document, type Model, Schema, Types } from 'mongoose';
import { createBaseSchemaOptions } from './baseSchemaOptions.js';

export interface IItineraryDay {
  date: string;
  title: string;
  activities: string[];
}

export interface ITrip {
  userId: Types.ObjectId;
  destination: string;
  startDate: string;
  endDate: string;
  interests: string[];
  pace: 'relaxed' | 'balanced' | 'packed';
  budget: 'budget' | 'moderate' | 'premium';
  travelers: number;
  summary: string;
  days: IItineraryDay[];
}

export interface ITripDocument extends ITrip, Document {}

const itineraryDaySchema = new Schema<IItineraryDay>(
  {
    date: { type: String, required: true },
    title: { type: String, required: true, trim: true, maxlength: 100 },
    activities: {
      type: [{ type: String, trim: true, maxlength: 180 }],
      required: true,
    },
  },
  { _id: false }
);

const tripSchema = new Schema<ITripDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    destination: { type: String, required: true, trim: true, maxlength: 120 },
    startDate: { type: String, required: true },
    endDate: { type: String, required: true },
    interests: { type: [{ type: String, trim: true }], required: true },
    pace: { type: String, enum: ['relaxed', 'balanced', 'packed'], required: true },
    budget: { type: String, enum: ['budget', 'moderate', 'premium'], required: true },
    travelers: { type: Number, min: 1, max: 12, required: true },
    summary: { type: String, required: true, trim: true, maxlength: 600 },
    days: { type: [itineraryDaySchema], required: true },
  },
  createBaseSchemaOptions<ITripDocument>()
);

tripSchema.index({ userId: 1, createdAt: -1 });

export const Trip: Model<ITripDocument> =
  mongoose.models.Trip ?? mongoose.model<ITripDocument>('Trip', tripSchema);
