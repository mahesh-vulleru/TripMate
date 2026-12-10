import type { Request, Response } from 'express';
import { TravelPackage } from '../../models/TravelPackage.js';
import { AppError } from '../../utils/AppError.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import type { PackageListQuery } from './package.schema.js';

const SORT_FIELDS: Record<PackageListQuery['sort'], Record<string, 1 | -1>> = {
  featured: { featured: -1, price: 1 },
  'price-low': { price: 1 },
  'price-high': { price: -1 },
  duration: { durationDays: 1, price: 1 },
};

function serializePackage(travelPackage: { _id: unknown; id?: string; [key: string]: unknown }) {
  const { _id, ...rest } = travelPackage;
  return { id: travelPackage.id ?? String(_id), ...rest };
}

export async function listPackages(req: Request, res: Response): Promise<Response> {
  const query = req.query as unknown as PackageListQuery;
  const filter: Record<string, unknown> = {};
  if (query.category) filter.category = query.category;
  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    filter.price = {
      ...(query.minPrice !== undefined ? { $gte: query.minPrice } : {}),
      ...(query.maxPrice !== undefined ? { $lte: query.maxPrice } : {}),
    };
  }
  if (query.search) {
    const pattern = new RegExp(query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { title: pattern }, { destinations: pattern }, { description: pattern },
    ];
  }
  const skip = (query.page - 1) * query.limit;
  const [items, total, categories] = await Promise.all([
    TravelPackage.find(filter).sort(SORT_FIELDS[query.sort]).skip(skip).limit(query.limit).lean(),
    TravelPackage.countDocuments(filter),
    TravelPackage.distinct('category'),
  ]);
  const totalPages = Math.ceil(total / query.limit);
  return sendSuccess(res, {
    items: items.map(serializePackage),
    filters: { categories: (categories as string[]).sort((a, b) => a.localeCompare(b)) },
  }, 'Travel packages retrieved', 200, {
    pagination: { page: query.page, limit: query.limit, total, totalPages, hasMore: query.page < totalPages },
  });
}

export async function getPackage(req: Request, res: Response): Promise<Response> {
  const travelPackage = await TravelPackage.findOne({ slug: req.params.slug }).lean();
  if (!travelPackage) throw new AppError('Travel package not found', 404, 'PACKAGE_NOT_FOUND');
  return sendSuccess(res, serializePackage(travelPackage), 'Travel package retrieved');
}
