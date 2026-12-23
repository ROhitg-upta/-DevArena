import { JudgeAssignment } from '../models/JudgeAssignment.js';
import { Registration } from '../models/Registration.js';
import { Score } from '../models/Score.js';
import { Submission } from '../models/Submission.js';
import { Team } from '../models/Team.js';
import { assertHackathonOrganizerOrAdmin } from './rubric.service.js';

const idOf = (value) => String(value?._id ?? value ?? '');

const toDayKey = (dateValue) => {
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
};

const resolveDateWindow = ({ range = '30d', from, to } = {}) => {
  const now = new Date();
  let start = null;
  let end = to ? new Date(to) : now;

  if (from) {
    start = new Date(from);
  } else if (range === '7d') {
    start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  } else if (range === '30d') {
    start = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  } else if (range === '90d') {
    start = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
  }

  return { start, end };
};

const roundPercent = (part, total) => {
  if (!total || total <= 0) return 0;
  return Math.min(100, Math.round((part / total) * 1000) / 10);
};

const buildScoreBuckets = (submittedScores = []) => {
  const buckets = [
    { bucket: '0–20', min: 0, max: 20, count: 0 },
    { bucket: '21–40', min: 20, max: 40, count: 0 },
    { bucket: '41–60', min: 40, max: 60, count: 0 },
    { bucket: '61–80', min: 60, max: 80, count: 0 },
    { bucket: '81–100', min: 80, max: 100, count: 0 },
  ];

  for (const score of submittedScores) {
    const val = Number(score.weightedTotal || 0);
    if (val <= 20) buckets[0].count += 1;
    else if (val <= 40) buckets[1].count += 1;
    else if (val <= 60) buckets[2].count += 1;
    else if (val <= 80) buckets[3].count += 1;
    else buckets[4].count += 1;
  }

  return buckets.map(({ bucket, count }) => ({ bucket, count }));
};

export const getHackathonAnalytics = async (hackathonId, query = {}, user) => {
  const hackathon = await assertHackathonOrganizerOrAdmin(hackathonId, user);
  const { start, end } = resolveDateWindow(query);

  const [registrations, teams, submissions, assignments, scores] = await Promise.all([
    Registration.find({ hackathon: hackathonId, status: { $ne: 'cancelled' } }),
    Team.find({ hackathon: hackathonId }),
    Submission.find({ hackathon: hackathonId }),
    JudgeAssignment.find({ hackathon: hackathonId, status: { $ne: 'declined' } }).populate(
      'judge',
      'name'
    ),
    Score.find({ hackathon: hackathonId, status: 'submitted' }),
  ]);

  const submittedProjects = submissions.filter((s) => s.status === 'submitted');
  const disqualifiedProjects = submissions.filter((s) => s.status === 'disqualified');

  // Filter registrations into the selected date window for the timeline chart
  const countsByDay = new Map();
  let priorCount = 0;

  const sortedRegs = [...registrations].sort(
    (a, b) =>
      new Date(a.registeredAt || a.createdAt || 0).getTime() -
      new Date(b.registeredAt || b.createdAt || 0).getTime()
  );

  for (const reg of sortedRegs) {
    const ts = new Date(reg.registeredAt || reg.createdAt || 0);
    if (Number.isNaN(ts.getTime())) continue;
    if (start && ts < start) {
      priorCount += 1;
      continue;
    }
    if (end && ts > end) continue;
    const key = toDayKey(ts);
    if (key) {
      countsByDay.set(key, (countsByDay.get(key) || 0) + 1);
    }
  }

  let runningTotal = priorCount;
  const registrationsOverTime = [...countsByDay.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, count]) => {
      runningTotal += count;
      return { date, count, cumulative: runningTotal };
    });

  // Top tech stacks (from non-disqualified submissions)
  const techCounts = new Map();
  for (const sub of submissions) {
    if (sub.status === 'disqualified' || !Array.isArray(sub.techStack)) continue;
    for (const raw of sub.techStack) {
      const cleaned = String(raw || '').trim();
      if (!cleaned) continue;
      const key = cleaned.toLowerCase();
      const entry = techCounts.get(key) || { name: cleaned, count: 0 };
      entry.count += 1;
      techCounts.set(key, entry);
    }
  }
  const topTechStacks = [...techCounts.values()]
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    .slice(0, 10);

  // Judge completion progress
  const submittedIds = new Set(submittedProjects.map((s) => idOf(s)));
  const scoredByJudge = new Map();
  for (const score of scores) {
    const jid = idOf(score.judge);
    if (!scoredByJudge.has(jid)) scoredByJudge.set(jid, new Set());
    scoredByJudge.get(jid).add(idOf(score.submission));
  }

  let totalExpectedScores = 0;
  let totalCompletedScores = 0;

  const judgeProgress = assignments.map((assignment) => {
    const judgeId = idOf(assignment.judge);
    const judgeName =
      assignment.judge && typeof assignment.judge === 'object'
        ? assignment.judge.name
        : 'Judge';

    const targetIds = assignment.assignAllSubmissions
      ? [...submittedIds]
      : (assignment.assignedSubmissions || []).map(idOf).filter((id) => submittedIds.has(id));

    const scoredSet = scoredByJudge.get(judgeId) || new Set();
    const scoredCount = targetIds.filter((sid) => scoredSet.has(sid)).length;
    const targetCount = targetIds.length;

    totalExpectedScores += targetCount;
    totalCompletedScores += scoredCount;

    return {
      judgeId,
      name: judgeName,
      status: assignment.status,
      scoredCount,
      targetCount,
      completionPercent: roundPercent(scoredCount, targetCount),
    };
  });

  const avgScore =
    scores.length > 0
      ? Math.round(
          (scores.reduce((sum, s) => sum + Number(s.weightedTotal || 0), 0) / scores.length +
            Number.EPSILON) *
            100
        ) / 100
      : 0;

  return {
    hackathon: {
      id: idOf(hackathon),
      title: hackathon.title,
      slug: hackathon.slug,
      status: hackathon.status,
      startDate: hackathon.startDate,
      endDate: hackathon.endDate,
      registrationDeadline: hackathon.registrationDeadline,
    },
    dateRange: {
      range: query.range || '30d',
      from: start ? start.toISOString() : null,
      to: end ? end.toISOString() : null,
    },
    summary: {
      totalRegistrations: registrations.length,
      teamsFormed: teams.length,
      totalSubmissions: submissions.length,
      submittedProjects: submittedProjects.length,
      disqualifiedProjects: disqualifiedProjects.length,
      submissionRate: roundPercent(submittedProjects.length, teams.length),
      judgesAssigned: assignments.length,
      totalExpectedScores,
      completedScores: totalCompletedScores,
      judgeCompletionRate: roundPercent(totalCompletedScores, totalExpectedScores),
      averageScore: avgScore,
    },
    registrationsOverTime,
    scoreDistribution: buildScoreBuckets(scores),
    judgeProgress,
    topTechStacks,
  };
};
