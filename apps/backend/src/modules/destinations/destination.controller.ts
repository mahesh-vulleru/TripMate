import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import { Destination } from '../../models/Destination.js';
import { User } from '../../models/User.js';
import { AppError } from '../../utils/AppError.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import type { DestinationListQuery } from './destination.schema.js';

const SORT_FIELDS: Record<DestinationListQuery['sort'], Record<string, 1 | -1>> = {
  popularity: { popularity: -1, rating: -1 },
  'price-low': { startingPrice: 1, popularity: -1 },
  'price-high': { startingPrice: -1, popularity: -1 },
  rating: { rating: -1, reviewCount: -1 },
};

function serializeDestination(destination: {
  _id: unknown;
  id?: string;
  [key: string]: unknown;
}) {
  const { _id, ...rest } = destination;
  return { id: destination.id ?? String(_id), ...rest };
}

export async function listDestinations(req: Request, res: Response): Promise<Response> {
  const query = req.query as unknown as DestinationListQuery;
  const filter: Record<string, unknown> = {};

  if (query.search) {
    const searchPattern = new RegExp(query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { name: searchPattern },
      { country: searchPattern },
      { location: searchPattern },
    ];
  }
  if (query.country) filter.country = query.country;
  if (query.location) filter.location = query.location;
  if (query.featured !== undefined) filter.featured = query.featured === 'true';
  if (query.category) filter.category = query.category;
  if (query.budget) filter.budget = query.budget;
  if (query.type) filter.type = query.type;

  const skip = (query.page - 1) * query.limit;
  const [items, total, countries, locations] = await Promise.all([
    Destination.find(filter)
      .sort(SORT_FIELDS[query.sort])
      .skip(skip)
      .limit(query.limit)
      .lean(),
    Destination.countDocuments(filter),
    Destination.distinct('country'),
    Destination.distinct('location'),
  ]);

  const totalPages = Math.ceil(total / query.limit);
  return sendSuccess(
    res,
    {
      items: items.map(serializeDestination),
      filters: {
        countries: (countries as string[]).sort((a, b) => a.localeCompare(b)),
        locations: (locations as string[]).sort((a, b) => a.localeCompare(b)),
      },
    },
    'Destinations retrieved',
    200,
    {
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages,
        hasMore: query.page < totalPages,
      },
    }
  );
}

export async function getDestination(req: Request, res: Response): Promise<Response> {
  const destination = await Destination.findOne({ slug: req.params.slug }).lean();
  if (!destination) {
    throw new AppError('Destination not found', 404, 'DESTINATION_NOT_FOUND');
  }

  return sendSuccess(res, serializeDestination(destination), 'Destination retrieved');
}

export async function getWishlist(req: Request, res: Response): Promise<Response> {
  if (req.user?.isDemo) {
    return sendSuccess(res, { destinationIds: [] }, 'Wishlist retrieved');
  }

  const user = await User.findById(req.user?.sub).select('savedDestinationIds').lean();
  if (!user) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  }

  return sendSuccess(
    res,
    {
      destinationIds: (user.savedDestinationIds ?? []).map(String),
    },
    'Wishlist retrieved'
  );
}

export async function addToWishlist(req: Request, res: Response): Promise<Response> {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new AppError('Invalid destination identifier', 400, 'INVALID_DESTINATION_ID');
  }

  const destination = await Destination.findById(req.params.id).select('_id').lean();
  if (!destination) {
    throw new AppError('Destination not found', 404, 'DESTINATION_NOT_FOUND');
  }

  const user = await User.findByIdAndUpdate(
    req.user?.sub,
    { $addToSet: { savedDestinationIds: destination._id } },
    { new: true, runValidators: true }
  )
    .select('savedDestinationIds')
    .lean();
  if (!user) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  }

  return sendSuccess(
    res,
    { destinationIds: (user.savedDestinationIds ?? []).map(String) },
    'Destination saved',
    201
  );
}

export async function removeFromWishlist(req: Request, res: Response): Promise<Response> {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new AppError('Invalid destination identifier', 400, 'INVALID_DESTINATION_ID');
  }

  const user = await User.findByIdAndUpdate(
    req.user?.sub,
    { $pull: { savedDestinationIds: req.params.id } },
    { new: true, runValidators: true }
  )
    .select('savedDestinationIds')
    .lean();
  if (!user) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  }

  return sendSuccess(
    res,
    { destinationIds: (user.savedDestinationIds ?? []).map(String) },
    'Destination removed from wishlist'
  );
}
