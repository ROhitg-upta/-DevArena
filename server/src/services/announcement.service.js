import { tryGetIO } from '../config/socket.js';
import { Announcement } from '../models/Announcement.js';
import { Hackathon } from '../models/Hackathon.js';
import { JudgeAssignment } from '../models/JudgeAssignment.js';
import { Registration } from '../models/Registration.js';
import { ApiError } from '../utils/apiError.js';
import { hackathonRoom } from '../sockets/index.js';
import { createNotificationsBulk } from './notification.service.js';
import { assertHackathonOrganizerOrAdmin } from './rubric.service.js';

const AUTHOR_PUBLIC_FIELDS = 'name avatar role';
const idOf = (value) => String(value?._id ?? value ?? '');

export const serializeAnnouncement = (doc) => {
  if (!doc) return null;
  const plain = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  const authorRaw = plain.author;

  const author =
    authorRaw && typeof authorRaw === 'object' && authorRaw.name
      ? {
          id: idOf(authorRaw),
          name: authorRaw.name,
          role: authorRaw.role,
          avatar: {
            url: authorRaw.avatar?.url ?? '',
            publicId: authorRaw.avatar?.publicId ?? '',
          },
        }
      : idOf(authorRaw);

  return {
    id: idOf(plain._id ?? plain.id),
    hackathon: idOf(plain.hackathon),
    author,
    title: plain.title,
    body: plain.body,
    pinned: Boolean(plain.pinned),
    createdAt: plain.createdAt ?? null,
    updatedAt: plain.updatedAt ?? null,
  };
};

export const listHackathonAnnouncements = async (hackathonId, viewer = null) => {
  const hackathon = await Hackathon.findById(hackathonId);
  if (!hackathon) {
    throw ApiError.notFound('Hackathon not found');
  }

  const isAdmin = viewer?.role === 'admin';
  const isOwner = viewer && idOf(hackathon.organizer) === idOf(viewer.id);
  if (hackathon.status === 'draft' && !isAdmin && !isOwner) {
    throw ApiError.notFound('Hackathon not found');
  }

  const docs = await Announcement.find({ hackathon: hackathonId })
    .populate('author', AUTHOR_PUBLIC_FIELDS)
    .sort({ pinned: -1, createdAt: -1 });

  return docs.map(serializeAnnouncement);
};

export const createAnnouncement = async (hackathonId, payload, user) => {
  const hackathon = await assertHackathonOrganizerOrAdmin(hackathonId, user);

  const announcement = await Announcement.create({
    hackathon: hackathonId,
    author: user.id,
    title: payload.title,
    body: payload.body,
    pinned: Boolean(payload.pinned),
  });

  await announcement.populate('author', AUTHOR_PUBLIC_FIELDS);
  const serialized = serializeAnnouncement(announcement);

  const io = tryGetIO();
  if (io) {
    io.to(hackathonRoom(hackathonId)).emit('announcement:created', {
      announcement: serialized,
    });
  }

  // Notify registered participants and assigned judges (excluding the author)
  const [registrations, judgeAssignments] = await Promise.all([
    Registration.find({ hackathon: hackathonId, status: { $ne: 'cancelled' } }),
    JudgeAssignment.find({ hackathon: hackathonId, status: { $ne: 'declined' } }),
  ]);

  const recipientIds = [
    ...registrations.map((r) => idOf(r.user)),
    ...judgeAssignments.map((j) => idOf(j.judge)),
  ].filter((uid) => uid && uid !== idOf(user.id));

  await createNotificationsBulk(recipientIds, {
    type: 'announcement',
    title: `${hackathon.title}: ${serialized.title}`,
    body: serialized.body.slice(0, 160),
    link: `/hackathons/${hackathon.slug}#announcements`,
  });

  return serialized;
};

export const updateAnnouncement = async (announcementId, payload, user) => {
  const announcement = await Announcement.findById(announcementId);
  if (!announcement) {
    throw ApiError.notFound('Announcement not found');
  }

  await assertHackathonOrganizerOrAdmin(idOf(announcement.hackathon), user);

  if (payload.title !== undefined) announcement.title = payload.title;
  if (payload.body !== undefined) announcement.body = payload.body;
  if (payload.pinned !== undefined) announcement.pinned = payload.pinned;

  await announcement.save();
  await announcement.populate('author', AUTHOR_PUBLIC_FIELDS);
  const serialized = serializeAnnouncement(announcement);

  const io = tryGetIO();
  if (io) {
    io.to(hackathonRoom(announcement.hackathon)).emit('announcement:updated', {
      announcement: serialized,
    });
  }

  return serialized;
};

export const deleteAnnouncement = async (announcementId, user) => {
  const announcement = await Announcement.findById(announcementId);
  if (!announcement) {
    throw ApiError.notFound('Announcement not found');
  }

  await assertHackathonOrganizerOrAdmin(idOf(announcement.hackathon), user);

  const hackathonId = idOf(announcement.hackathon);
  await announcement.deleteOne();

  const io = tryGetIO();
  if (io) {
    io.to(hackathonRoom(hackathonId)).emit('announcement:deleted', {
      id: idOf(announcementId),
      hackathonId,
    });
  }
};
