import mongoose from 'mongoose';
import { Hackathon, PUBLIC_HACKATHON_STATUSES } from '../models/Hackathon.js';

const ORGANIZER_PUBLIC_FIELDS = 'name avatar college githubUsername';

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
    status: { $ne: 'withdrawn' },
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
    rules: Array.isArray(plain.rules) ? plain.rules : [],
    tags: Array.isArray(plain.tags) ? plain.tags : [],
    registrationCount,
    timeframe: getTimeframe(plain.startDate, plain.endDate),
    createdAt: plain.createdAt ?? null,
    updatedAt: plain.updatedAt ?? null,
  };
};

export const createHackathon = async (payload, user) => {
  const hackathon = await Hackathon.create({
    title: payload.title,
    slug: slugifyTitle(payload.title),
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

  await hackathon.populate('organizer', ORGANIZER_PUBLIC_FIELDS);
  return serializeHackathon(hackathon, 0);
};

export const listPublicHackathons = async (query = {}) => {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(24, Math.max(1, Number(query.limit) || 12));
  const skip = (page - 1) * limit;

  if (query.status === 'draft') {
    return {
      hackathons: [],
      pagination: { total: 0, page, limit, totalPages: 0 },
    };
  }

  const filter = {
    status: query.status
      ? query.status
      : { $in: PUBLIC_HACKATHON_STATUSES },
  };

  if (query.mode) {
    filter.mode = query.mode;
  }

  const [docs, total] = await Promise.all([
    Hackathon.find(filter)
      .populate('organizer', ORGANIZER_PUBLIC_FIELDS)
      .sort({ createdAt: -1 })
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

export const listMyHackathons = async (query = {}, user) => {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(24, Math.max(1, Number(query.limit) || 12));
  const skip = (page - 1) * limit;

  const filter = { organizer: user.id };
  if (query.status) filter.status = query.status;
  if (query.mode) filter.mode = query.mode;

  const [docs, total] = await Promise.all([
    Hackathon.find(filter)
      .populate('organizer', ORGANIZER_PUBLIC_FIELDS)
      .sort({ createdAt: -1 })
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
