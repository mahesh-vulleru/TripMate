import mongoose, { type Document, type Model, Schema, Types } from 'mongoose';
import { createBaseSchemaOptions } from './baseSchemaOptions.js';

export interface ITrip {
  userId: Types.ObjectId;
  title: string;
  destination: string;
  startDate: Date;
  endDate: Date;
}

export interface ITripDocument extends ITrip, Document {}

const tripSchema = new Schema<ITripDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    destination: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 120,
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
  },
  createBaseSchemaOptions<ITripDocument>()
);

tripSchema.index({ userId: 1, startDate: 1 });

export const Trip: Model<ITripDocument> =
  mongoose.models.Trip ?? mongoose.model<ITripDocument>('Trip', tripSchema);
