import type { SchemaOptions } from 'mongoose';

/**
 * Shared Mongoose schema options for consistent timestamps and JSON serialization.
 * Strips internal `__v` and exposes `id` alongside `_id`.
 */
export function createBaseSchemaOptions<T>(): SchemaOptions<T> {
  return {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (_doc, ret: Record<string, unknown>) => {
        ret.id = ret._id?.toString();
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      versionKey: false,
    },
  };
}
