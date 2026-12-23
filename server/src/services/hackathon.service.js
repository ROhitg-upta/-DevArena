import mongoose from 'mongoose';
import { Hackathon, PUBLIC_HACKATHON_STATUSES } from '../models/Hackathon.js';
import { ApiError } from '../utils/apiError.js';
import {
  assertValidImageFile,
  destroyImageSafely,
  uploadImageBuffer,
} from '../utils/cloudinaryUpload.js';

const ORGANIZER_PUBLIC_FIELDS = 'name avatar college githubUsername';
const MAX_SLUG_RETRIES = 5;
const EDITABLE_FIELDS = [
  'title',
  'description',
  'theme',
  'mode',
  'venue',
  'startDate',
  'endDate',
  'registrationDeadline',
  'minTeamSize',
  'maxTeamSize',
  'prizePool',
  'rules',
  'tags',
];

const getTimeframe = (startDate, endDate) => {
  const now = Date.now();
  const start = startDate ? new Date(startDate).getTime() : 0;
  const end = endDate ? new Date(endDate).getTime() : 0;
  if (!start || !end || now < start) return 'upcoming';
  if (now > end) return 'past';
  return 'live';
};

export const slugifyTitle = (title = '') => {
  const slug = String(title)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return slug || 'hackathon';
};

export const getRegistrationCount = async (hackathonId) => {
  const Registration = mongoose.models.Registration;
  if (!Registration) return 0;
  return Registration.countDocuments({
    hackathon: hackathonId,
    status: { $ne: 'cancelled' },
  });
};

export const serializeHackathon = (doc, registrationCount = 0) => {
  if (!doc) return null;
  const plain = typeof doc.toObject === 'function' ? doc.toObject({ virtuals: true }) : doc;
  const organizerRaw = plain.organizer;

  const organizer =
    organizerRaw && typeof organizerRaw === 'object' && organizerRaw.name
      ? {
          id: String(organizerRaw._id ?? organizerRaw.id),
          name: organizerRaw.name,
          avatar: {
            url: organizerRaw.avatar?.url ?? '',
            publicId: organizerRaw.avatar?.publicId ?? '',
          },
          college: organizerRaw.college ?? '',
          githubUsername: organizerRaw.githubUsername ?? '',
        }
      : String(organizerRaw?._id ?? organizerRaw ?? '');

  return {
    id: String(plain._id ?? plain.id),
    title: plain.title,
    slug: plain.slug,
    description: plain.description,
    theme: plain.theme,
    mode: plain.mode,
    venue: plain.venue ?? '',
    startDate: plain.startDate,
    endDate: plain.endDate,
    registrationDeadline: plain.registrationDeadline,
    minTeamSize: plain.minTeamSize ?? 1,
    maxTeamSize: plain.maxTeamSize ?? 4,
    prizePool: plain.prizePool ?? 0,
    banner: {
      url: plain.banner?.url ?? '',
      publicId: plain.banner?.publicId ?? '',
    },
    organizer,
    judges: Array.isArray(plain.judges)
      ? plain.judges.map((j) => String(j?._id ?? j))
      : [],
    status: plain.status,
    resultsPublished: Boolean(plain.resultsPublished),
    resultsPublishedAt: plain.resultsPublishedAt ?? null,
    rules: Array.isArray(plain.rules) ? plain.rules : [],
    tags: Array.isArray(plain.tags) ? plain.tags : [],
    registrationCount,
    timeframe: getTimeframe(plain.startDate, plain.endDate),
    createdAt: plain.createdAt ?? null,
    updatedAt: plain.updatedAt ?? null,
  };
};

export const generateUniqueSlug = async (title, excludeId = null) => {
  const baseSlug = slugifyTitle(title);
  let candidate = baseSlug;
  let suffix = 2;

  while (true) {
    const query = excludeId
      ? { slug: candidate, _id: { $ne: excludeId } }
      : { slug: candidate };
    const exists = await Hackathon.exists(query);
    if (!exists) return candidate;
    candidate = `${baseSlug}-${suffix}`;
    suffix += 1;
  }
};

export const assertOwnership = (hackathon, user) => {
  if (!user) {
    throw ApiError.unauthorized('Authentication required');
  }
  if (user.role === 'admin') return;
  const organizerId = String(hackathon.organizer?._id ?? hackathon.organizer);
  if (organizerId !== String(user.id)) {
    throw ApiError.forbidden('You do not have permission to manage this hackathon');
  }
};

export const findHackathonForManagement = async (id, user) => {
  const hackathon = await Hackathon.findById(id);
  if (!hackathon) {
    throw ApiError.notFound('Hackathon not found');
  }
  assertOwnership(hackathon, user);
  return hackathon;
};

export const getHackathonBySlug = async (slug, viewer = null) => {
  const hackathon = await Hackathon.findOne({ slug }).populate(
    'organizer',
    ORGANIZER_PUBLIC_FIELDS
  );

  if (!hackathon) {
    throw ApiError.notFound('Hackathon not found');
  }

  if (hackathon.status === 'draft') {
    const isAdmin = viewer?.role === 'admin';
    const isOwner =
      viewer && String(hackathon.organizer?._id ?? hackathon.organizer) === String(viewer.id);
    if (!isAdmin && !isOwner) {
      throw ApiError.notFound('Hackathon not found');
    }
  }

  const registrationCount = await getRegistrationCount(hackathon._id);
  return serializeHackathon(hackathon, registrationCount);
};

export const createHackathon = async (payload, user) => {
  let hackathon = null;

  for (let attempt = 0; attempt < MAX_SLUG_RETRIES; attempt += 1) {
    const slug = await generateUniqueSlug(payload.title);
    try {
      hackathon = await Hackathon.create({
        title: payload.title,
        slug,
        description: payload.description,
        theme: payload.theme,
        mode: payload.mode,
        venue: payload.mode === 'online' ? '' : payload.venue,
        startDate: payload.startDate,
        endDate: payload.endDate,
        registrationDeadline: payload.registrationDeadline,
        minTeamSize: payload.minTeamSize,
        maxTeamSize: payload.maxTeamSize,
        prizePool: payload.prizePool,
        rules: payload.rules,
        tags: payload.tags,
        organizer: user.id,
        status: 'draft',
      });
      break;
    } catch (error) {
      if (error?.code === 11000 && error?.keyPattern?.slug && attempt < MAX_SLUG_RETRIES - 1) {
        continue;
      }
      throw error;
    }
  }

  await hackathon.populate('organizer', ORGANIZER_PUBLIC_FIELDS);
  return serializeHackathon(hackathon, 0);
};

const escapeRegex = (value = '') =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const buildSortSpec = (sort = 'newest') => {
  switch (sort) {
    case 'startDate':
      return { startDate: 1, createdAt: -1 };
    case 'prizePool':
      return { prizePool: -1, createdAt: -1 };
    case 'newest':
    default:
      return { createdAt: -1 };
  }
};

const applyCommonListFilters = (filter, query = {}) => {
  if (query.mode) {
    filter.mode = query.mode;
  }

  if (query.search) {
    const safePattern = new RegExp(escapeRegex(query.search), 'i');
    filter.$or = [
      { title: safePattern },
      { theme: safePattern },
      { tags: safePattern },
    ];
  }

  const now = new Date();
  if (query.timeframe === 'upcoming') {
    filter.startDate = { $gt: now };
    if (!query.status) {
      filter.status = filter.status
        ? { $in: PUBLIC_HACKATHON_STATUSES.filter((s) => s !== 'cancelled') }
        : { $ne: 'cancelled' };
    }
  } else if (query.timeframe === 'live') {
    filter.startDate = { $lte: now };
    filter.endDate = { $gte: now };
    if (!query.status) {
      filter.status = filter.status
        ? { $in: PUBLIC_HACKATHON_STATUSES.filter((s) => s !== 'cancelled') }
        : { $ne: 'cancelled' };
    }
  } else if (query.timeframe === 'past') {
    filter.endDate = { $lt: now };
  }

  return filter;
};

const executePaginatedList = async (filter, query = {}) => {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(24, Math.max(1, Number(query.limit) || 12));
  const skip = (page - 1) * limit;
  const sort = buildSortSpec(query.sort);

  const [docs, total] = await Promise.all([
    Hackathon.find(filter)
      .populate('organizer', ORGANIZER_PUBLIC_FIELDS)
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Hackathon.countDocuments(filter),
  ]);

  const hackathons = await Promise.all(
    docs.map(async (doc) => serializeHackathon(doc, await getRegistrationCount(doc._id)))
  );

  return {
    hackathons,
    pagination: {
      total,
      page,
      limit,
      totalPages: total === 0 ? 0 : Math.ceil(total / limit),
    },
  };
};

export const listPublicHackathons = async (query = {}) => {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(24, Math.max(1, Number(query.limit) || 12));

  if (query.status === 'draft') {
    return {
      hackathons: [],
      pagination: { total: 0, page, limit, totalPages: 0 },
    };
  }

  const filter = {
    status: query.status ? query.status : { $in: PUBLIC_HACKATHON_STATUSES },
  };

  applyCommonListFilters(filter, query);
  return executePaginatedList(filter, query);
};

export const listMyHackathons = async (query = {}, user) => {
  const filter = { organizer: user.id };
  if (query.status) {
    filter.status = query.status;
  }

  applyCommonListFilters(filter, query);
  return executePaginatedList(filter, query);
};

export const updateHackathon = async (id, payload, user) => {
  const hackathon = await findHackathonForManagement(id, user);

  if (hackathon.status === 'cancelled' || hackathon.status === 'completed') {
    throw ApiError.badRequest(`Cannot edit a ${hackathon.status} hackathon`);
  }

  const titleChanged =
    payload.title !== undefined && payload.title.trim() !== hackathon.title;

  for (const field of EDITABLE_FIELDS) {
    if (payload[field] !== undefined) {
      hackathon[field] = payload[field];
    }
  }

  if (hackathon.mode === 'online') {
    hackathon.venue = '';
  }

  if (titleChanged && hackathon.status === 'draft') {
    hackathon.slug = await generateUniqueSlug(hackathon.title, hackathon._id);
  }

  await hackathon.save();
  await hackathon.populate('organizer', ORGANIZER_PUBLIC_FIELDS);

  const registrationCount = await getRegistrationCount(hackathon._id);
  return serializeHackathon(hackathon, registrationCount);
};

export const publishHackathon = async (id, user) => {
  const hackathon = await findHackathonForManagement(id, user);

  if (hackathon.status !== 'draft') {
    throw ApiError.badRequest(`Only draft hackathons can be published (current: ${hackathon.status})`);
  }

  const missing = [];
  if (!hackathon.banner?.url) {
    missing.push('banner image');
  }
  if (!Array.isArray(hackathon.rules) || hackathon.rules.length === 0) {
    missing.push('at least one rule');
  }
  if (!hackathon.startDate || !hackathon.endDate || !hackathon.registrationDeadline) {
    missing.push('complete schedule dates');
  } else {
    if (hackathon.registrationDeadline >= hackathon.startDate) {
      missing.push('registration deadline before start date');
    }
    if (hackathon.endDate <= hackathon.startDate) {
      missing.push('end date after start date');
    }
    if (hackathon.endDate <= new Date()) {
      missing.push('end date in the future');
    }
  }
  if ((hackathon.mode === 'offline' || hackathon.mode === 'hybrid') && !hackathon.venue?.trim()) {
    missing.push('venue for offline/hybrid mode');
  }

  if (missing.length > 0) {
    throw ApiError.badRequest(`Cannot publish hackathon. Missing or invalid: ${missing.join(', ')}.`);
  }

  hackathon.status = 'published';
  await hackathon.save();
  await hackathon.populate('organizer', ORGANIZER_PUBLIC_FIELDS);

  const registrationCount = await getRegistrationCount(hackathon._id);
  return serializeHackathon(hackathon, registrationCount);
};

export const cancelHackathon = async (id, user) => {
  const hackathon = await findHackathonForManagement(id, user);

  if (hackathon.status === 'cancelled') {
    throw ApiError.badRequest('Hackathon is already cancelled');
  }
  if (hackathon.status === 'completed') {
    throw ApiError.badRequest('Cannot cancel a completed hackathon');
  }

  hackathon.status = 'cancelled';
  await hackathon.save();
  await hackathon.populate('organizer', ORGANIZER_PUBLIC_FIELDS);

  const registrationCount = await getRegistrationCount(hackathon._id);
  return serializeHackathon(hackathon, registrationCount);
};

export const deleteHackathon = async (id, user) => {
  const hackathon = await findHackathonForManagement(id, user);

  const registrationCount = await getRegistrationCount(hackathon._id);
  if (registrationCount > 0) {
    throw ApiError.conflict(
      'Cannot delete a hackathon with active registrations. Cancel it instead.'
    );
  }

  const bannerPublicId = hackathon.banner?.publicId || '';
  await hackathon.deleteOne();
  await destroyImageSafely(bannerPublicId, 'hackathon banner');
};

export const updateHackathonBanner = async (id, file, user) => {
  assertValidImageFile(file, 'Banner image');

  const hackathon = await findHackathonForManagement(id, user);
  const oldPublicId = hackathon.banner?.publicId || '';

  const uploaded = await uploadImageBuffer(file.buffer, {
    folder: 'devarena/banners',
    transformation: [
      { width: 1600, height: 900, crop: 'limit' },
      { quality: 'auto', fetch_format: 'auto' },
    ],
  });

  const newBanner = {
    url: uploaded.secure_url,
    publicId: uploaded.public_id,
  };

  try {
    hackathon.banner = newBanner;
    await hackathon.save();
  } catch (error) {
    await destroyImageSafely(newBanner.publicId, 'hackathon banner');
    throw error;
  }

  if (oldPublicId) {
    await destroyImageSafely(oldPublicId, 'hackathon banner');
  }

  await hackathon.populate('organizer', ORGANIZER_PUBLIC_FIELDS);
  const registrationCount = await getRegistrationCount(hackathon._id);
  return serializeHackathon(hackathon, registrationCount);
};
