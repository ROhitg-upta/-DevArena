import { Hackathon } from '../models/Hackathon.js';
import { JudgeAssignment } from '../models/JudgeAssignment.js';
import { Registration } from '../models/Registration.js';
import { Rubric } from '../models/Rubric.js';
import { Score } from '../models/Score.js';
import { Submission } from '../models/Submission.js';
import { Team } from '../models/Team.js';
import { ApiError } from '../utils/apiError.js';
import { createNotificationsBulk } from './notification.service.js';
import { assertHackathonOrganizerOrAdmin } from './rubric.service.js';

const idOf = (value) => String(value?._id ?? value ?? '');

const round2 = (num) => Math.round((Number(num) + Number.EPSILON) * 100) / 100;

export const computeLeaderboardEntries = async (hackathonId) => {
  const [submittedSubs, submittedScores, teams, rubric] = await Promise.all([
    Submission.find({ hackathon: hackathonId, status: 'submitted' }),
    Score.find({ hackathon: hackathonId, status: 'submitted' }),
    Team.find({ hackathon: hackathonId }),
    Rubric.findOne({ hackathon: hackathonId }),
  ]);

  const teamMap = new Map(teams.map((t) => [idOf(t), t]));
  const scoresBySubmission = new Map();

  for (const score of submittedScores) {
    const subId = idOf(score.submission);
    const list = scoresBySubmission.get(subId) || [];
    list.push(score);
    scoresBySubmission.set(subId, list);
  }

  const criteria = rubric?.criteria || [];

  const rankedRaw = submittedSubs.map((sub) => {
    const subId = idOf(sub);
    const team = teamMap.get(idOf(sub.team));
    const subScores = scoresBySubmission.get(subId) || [];
    const judgesCount = subScores.length;

    const averageScore =
      judgesCount > 0
        ? round2(
            subScores.reduce((sum, s) => sum + Number(s.weightedTotal || 0), 0) /
              judgesCount
          )
        : 0;

    // Criterion-level averages (anonymous across judges; zero judge identity/email exposed)
    const criteriaAverages = criteria.map((criterion) => {
      const cid = idOf(criterion._id ?? criterion.id);
      const values = subScores
        .map((s) => (s.scores || []).find((entry) => idOf(entry.criterionId) === cid))
        .filter(Boolean)
        .map((entry) => Number(entry.value));
      const avg = values.length > 0 ? round2(values.reduce((a, b) => a + b, 0) / values.length) : 0;
      return {
        criterionId: cid,
        name: criterion.name,
        maxScore: Number(criterion.maxScore),
        weight: Number(criterion.weight),
        average: avg,
      };
    });

    return {
      submission: {
        id: subId,
        title: sub.title,
        tagline: sub.tagline ?? '',
        techStack: Array.isArray(sub.techStack) ? sub.techStack : [],
        thumbnail: {
          url: sub.thumbnail?.url ?? '',
          publicId: sub.thumbnail?.publicId ?? '',
        },
        submittedAt: sub.submittedAt ?? sub.createdAt ?? null,
      },
      team: {
        id: idOf(sub.team),
        name: team?.name || 'Team',
        memberCount: Array.isArray(team?.members) ? team.members.length : 0,
      },
      averageScore,
      judgesCount,
      criteriaAverages,
    };
  });

  // Sort: averageScore DESC -> judgesCount DESC -> earlier submittedAt ASC
  rankedRaw.sort((a, b) => {
    if (b.averageScore !== a.averageScore) {
      return b.averageScore - a.averageScore;
    }
    if (b.judgesCount !== a.judgesCount) {
      return b.judgesCount - a.judgesCount;
    }
    const timeA = a.submission.submittedAt
      ? new Date(a.submission.submittedAt).getTime()
      : Number.MAX_SAFE_INTEGER;
    const timeB = b.submission.submittedAt
      ? new Date(b.submission.submittedAt).getTime()
      : Number.MAX_SAFE_INTEGER;
    return timeA - timeB;
  });

  const leaderboard = rankedRaw.map((item, index) => ({
    rank: index + 1,
    ...item,
  }));

  const scoredEntries = leaderboard.filter((entry) => entry.judgesCount > 0);
  const overallAverage =
    scoredEntries.length > 0
      ? round2(
          scoredEntries.reduce((sum, entry) => sum + entry.averageScore, 0) /
            scoredEntries.length
        )
      : 0;

  return {
    leaderboard,
    summary: {
      totalSubmissions: leaderboard.length,
      scoredSubmissions: scoredEntries.length,
      unscoredSubmissions: leaderboard.length - scoredEntries.length,
      totalSubmittedScores: submittedScores.length,
      averageScore: overallAverage,
      topScore: scoredEntries[0]?.averageScore ?? 0,
    },
  };
};

export const getHackathonLeaderboard = async (hackathonId, viewer = null) => {
  const hackathon = await Hackathon.findById(hackathonId);
  if (!hackathon) {
    throw ApiError.notFound('Hackathon not found');
  }

  const isAdmin = viewer?.role === 'admin';
  const isOwner = viewer && idOf(hackathon.organizer) === idOf(viewer.id);
  const resultsPublished = Boolean(hackathon.resultsPublished);

  if (!resultsPublished && !isAdmin && !isOwner) {
    throw ApiError.forbidden('Leaderboard results have not been published yet');
  }

  const { leaderboard, summary } = await computeLeaderboardEntries(hackathonId);

  return {
    hackathon: {
      id: idOf(hackathon),
      title: hackathon.title,
      slug: hackathon.slug,
      theme: hackathon.theme,
      status: hackathon.status,
      resultsPublished,
      resultsPublishedAt: hackathon.resultsPublishedAt ?? null,
    },
    resultsPublished,
    resultsPublishedAt: hackathon.resultsPublishedAt ?? null,
    summary,
    leaderboard,
  };
};

const escapeCsvCell = (rawValue) => {
  let str = String(rawValue ?? '');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
};

export const publishHackathonResults = async (hackathonId, user) => {
  const hackathon = await assertHackathonOrganizerOrAdmin(hackathonId, user);

  if (!hackathon.resultsPublished) {
    hackathon.resultsPublished = true;
    hackathon.resultsPublishedAt = new Date();
    await hackathon.save();

    const [registrations, judgeAssignments] = await Promise.all([
      Registration.find({ hackathon: hackathonId, status: { $ne: 'cancelled' } }),
      JudgeAssignment.find({ hackathon: hackathonId, status: { $ne: 'declined' } }),
    ]);
    const recipients = [
      ...registrations.map((r) => idOf(r.user)),
      ...judgeAssignments.map((j) => idOf(j.judge)),
    ];
    await createNotificationsBulk(recipients, {
      type: 'results_published',
      title: `Results published: ${hackathon.title}`,
      body: 'Official rankings are now live on the leaderboard!',
      link: `/hackathons/${idOf(hackathon)}/leaderboard`,
    });
  }

  const { leaderboard, summary } = await computeLeaderboardEntries(hackathonId);

  return {
    hackathon: {
      id: idOf(hackathon),
      title: hackathon.title,
      slug: hackathon.slug,
      theme: hackathon.theme,
      status: hackathon.status,
      resultsPublished: true,
      resultsPublishedAt: hackathon.resultsPublishedAt,
    },
    resultsPublished: true,
    resultsPublishedAt: hackathon.resultsPublishedAt,
    summary,
    leaderboard,
  };
};

export const buildLeaderboardCsv = async (hackathonId, user) => {
  const hackathon = await assertHackathonOrganizerOrAdmin(hackathonId, user);
  const { leaderboard } = await computeLeaderboardEntries(hackathonId);

  const header = ['Rank', 'Team', 'Project', 'Average Score', 'Judges Scored', 'Submitted At'];
  const rows = leaderboard.map((entry) => [
    entry.rank,
    entry.team.name,
    entry.submission.title,
    entry.averageScore.toFixed(2),
    entry.judgesCount,
    entry.submission.submittedAt ? new Date(entry.submission.submittedAt).toISOString() : '',
  ]);

  const csvLines = [
    header.join(','),
    ...rows.map((cells) => cells.map(escapeCsvCell).join(',')),
  ];

  const safeSlug = String(hackathon.slug || 'hackathon')
    .replace(/[^a-z0-9-_]/gi, '-')
    .toLowerCase();

  return {
    filename: `${safeSlug}-leaderboard.csv`,
    csv: csvLines.join('\r\n'),
  };
};
