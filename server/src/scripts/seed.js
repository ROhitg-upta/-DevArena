import 'dotenv/config';
import { connectDB, disconnectDB } from '../config/db.js';
import { Announcement } from '../models/Announcement.js';
import { Hackathon } from '../models/Hackathon.js';
import { JudgeAssignment } from '../models/JudgeAssignment.js';
import { Registration } from '../models/Registration.js';
import { DEFAULT_RUBRIC_CRITERIA, Rubric } from '../models/Rubric.js';
import { Score, calculateWeightedTotal } from '../models/Score.js';
import { Submission } from '../models/Submission.js';
import { Team } from '../models/Team.js';
import { User } from '../models/User.js';
import { logger } from '../utils/logger.js';

const DEMO_PASSWORD = process.env.SEED_DEMO_PASSWORD || 'DevArena@2026';

const upsertUser = async ({ name, email, role, bio, college, githubUsername }) => {
  let user = await User.findOne({ email });
  if (!user) {
    user = await User.create({
      name,
      email,
      password: DEMO_PASSWORD,
      role,
      bio: bio || '',
      college: college || '',
      githubUsername: githubUsername || '',
      isVerified: true,
      isActive: true,
    });
  }
  return user;
};

const runSeed = async () => {
  if (!process.env.MONGODB_URI) {
    logger.error('seed_missing_uri', {
      message: 'MONGODB_URI is required to run the seed script.',
    });
    process.exit(1);
  }

  await connectDB();

  try {
    const admin = await upsertUser({
      name: 'DevArena Admin',
      email: 'admin@devarena.dev',
      role: 'admin',
      bio: 'Platform administrator and moderator.',
    });
    const organizer = await upsertUser({
      name: 'Riya Sharma',
      email: 'organizer@devarena.dev',
      role: 'organizer',
      bio: 'Lead organizer for DevArena global hackathons.',
      college: 'DevArena HQ',
    });
    const judge = await upsertUser({
      name: 'Arjun Mehta',
      email: 'judge@devarena.dev',
      role: 'judge',
      bio: 'Staff engineer evaluating full-stack and AI builds.',
      college: 'DevArena Jury',
    });
    const alex = await upsertUser({
      name: 'Alex Patel',
      email: 'alex@devarena.dev',
      role: 'participant',
      college: 'IIT Delhi',
      githubUsername: 'alexpatel',
    });
    const priya = await upsertUser({
      name: 'Priya Nair',
      email: 'priya@devarena.dev',
      role: 'participant',
      college: 'NIT Surathkal',
      githubUsername: 'priyanair',
    });
    const sam = await upsertUser({
      name: 'Sam Verma',
      email: 'sam@devarena.dev',
      role: 'participant',
      college: 'BITS Pilani',
      githubUsername: 'samverma',
    });
    const maya = await upsertUser({
      name: 'Maya Rao',
      email: 'maya@devarena.dev',
      role: 'participant',
      college: 'IIIT Hyderabad',
      githubUsername: 'mayarao',
    });

    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;
    const slug = 'devarena-global-buildfest-2027';

    let hackathon = await Hackathon.findOne({ slug });
    if (!hackathon) {
      hackathon = await Hackathon.create({
        title: 'DevArena Global Buildfest 2027',
        slug,
        description:
          'A 48-hour global hackathon bringing together builders, designers, and engineers to ship production-ready developer tools, AI workflows, and real-time collaborative software. Demo day features live judging with weighted rubrics and instant leaderboards.',
        theme: 'Developer Tools & Applied AI',
        mode: 'online',
        startDate: new Date(now + 10 * dayMs),
        endDate: new Date(now + 12 * dayMs),
        registrationDeadline: new Date(now + 9 * dayMs),
        minTeamSize: 1,
        maxTeamSize: 4,
        prizePool: 15000,
        banner: {
          url: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1600&q=80',
          publicId: '',
        },
        organizer: organizer._id,
        judges: [judge._id],
        status: 'published',
        rules: [
          'All core project code must be written during the hackathon window.',
          'Teams must contain between 1 and 4 registered participants.',
          'Include a working public GitHub repository and live deployment URL.',
          'Respect the community code of conduct and disclose any pre-existing templates.',
        ],
        tags: ['ai', 'fullstack', 'realtime', 'devtools'],
      });
    }

    const participants = [alex, priya, sam, maya];
    for (let i = 0; i < participants.length; i += 1) {
      const p = participants[i];
      await Registration.findOneAndUpdate(
        { user: p._id, hackathon: hackathon._id },
        {
          $setOnInsert: {
            user: p._id,
            hackathon: hackathon._id,
            status: 'registered',
            registeredAt: new Date(now - (participants.length - i) * dayMs),
          },
        },
        { upsert: true, returnDocument: 'after' }
      );
    }

    const ensureTeam = async ({ name, leader, members, inviteCode }) => {
      let team = await Team.findOne({ hackathon: hackathon._id, nameLower: name.toLowerCase() });
      if (!team) {
        team = await Team.create({
          name,
          nameLower: name.toLowerCase(),
          hackathon: hackathon._id,
          leader: leader._id,
          inviteCode,
          maxSize: hackathon.maxTeamSize,
          status: 'locked',
          members: members.map((m, idx) => ({
            user: m._id,
            joinedAt: new Date(now - 2 * dayMs + idx * 3600000),
            role: idx === 0 ? 'co-leader' : 'member',
          })),
        });
      }
      await Registration.updateMany(
        { hackathon: hackathon._id, user: { $in: members.map((m) => m._id) } },
        { $set: { team: team._id } }
      );
      return team;
    };

    const teamA = await ensureTeam({
      name: 'PulseLabs',
      leader: alex,
      members: [alex, priya],
      inviteCode: 'PLSLB1',
    });
    const teamB = await ensureTeam({
      name: 'OrbitSync',
      leader: sam,
      members: [sam, maya],
      inviteCode: 'ORBTS2',
    });

    const ensureSubmission = async ({ team, submitter, title, tagline, techStack, repo, live }) => {
      let sub = await Submission.findOne({ team: team._id, hackathon: hackathon._id });
      if (!sub) {
        sub = await Submission.create({
          hackathon: hackathon._id,
          team: team._id,
          submittedBy: submitter._id,
          title,
          tagline,
          description:
            `${title} is a production-ready hackathon build demonstrating real-time collaboration, strict API validation, clean architecture, and a responsive mobile-first experience built for rapid team execution.`,
          problemStatement:
            'Engineering teams lose hours switching between issue trackers, chat rooms, and CI status dashboards during high-stakes releases.',
          solution:
            `${title} unifies live event telemetry, actionable workflows, and collaborative chat in a single focused workspace backed by Express, MongoDB, and Socket.io.`,
          techStack,
          githubUrl: repo,
          liveUrl: live,
          status: 'submitted',
          submittedAt: new Date(now - 3600000),
        });
      }
      return sub;
    };

    const subA = await ensureSubmission({
      team: teamA,
      submitter: alex,
      title: 'PulseWatch Live',
      tagline: 'Real-time incident rooms with AI triage summaries.',
      techStack: ['React', 'Node.js', 'Socket.io', 'MongoDB', 'Tailwind CSS'],
      repo: 'https://github.com/devarena-demo/pulsewatch-live',
      live: 'https://pulsewatch-demo.vercel.app',
    });
    const subB = await ensureSubmission({
      team: teamB,
      submitter: sam,
      title: 'OrbitBoard',
      tagline: 'Collaborative sprint canvas synced over WebSockets.',
      techStack: ['React', 'Express', 'MongoDB', 'Redis', 'TypeScript'],
      repo: 'https://github.com/devarena-demo/orbitboard',
      live: 'https://orbitboard-demo.vercel.app',
    });

    let rubric = await Rubric.findOne({ hackathon: hackathon._id });
    if (!rubric) {
      rubric = await Rubric.create({
        hackathon: hackathon._id,
        criteria: DEFAULT_RUBRIC_CRITERIA,
        isPublished: true,
        createdBy: organizer._id,
      });
    }

    await JudgeAssignment.findOneAndUpdate(
      { hackathon: hackathon._id, judge: judge._id },
      {
        $setOnInsert: {
          hackathon: hackathon._id,
          judge: judge._id,
          assignedBy: organizer._id,
          status: 'accepted',
          assignAllSubmissions: true,
        },
      },
      { upsert: true, returnDocument: 'after' }
    );

    const ensureScore = async (submission, rawValues, feedback) => {
      const existing = await Score.findOne({ submission: submission._id, judge: judge._id });
      if (existing) return existing;
      const scores = rubric.criteria.map((criterion, idx) => ({
        criterionId: criterion._id,
        value: Math.min(criterion.maxScore, rawValues[idx] ?? 8),
        comment: '',
      }));
      return Score.create({
        hackathon: hackathon._id,
        submission: submission._id,
        judge: judge._id,
        scores,
        weightedTotal: calculateWeightedTotal(rubric.criteria, scores),
        feedback,
        status: 'submitted',
        submittedAt: new Date(),
      });
    };

    await ensureScore(subA, [9, 9, 8, 9, 8], 'Crisp realtime UX and solid architectural layering.');
    await ensureScore(subB, [8, 8, 9, 8, 8], 'Clean interface and well-scoped collaborative workflow.');

    const existingAnnouncement = await Announcement.findOne({ hackathon: hackathon._id });
    if (!existingAnnouncement) {
      await Announcement.create({
        hackathon: hackathon._id,
        author: organizer._id,
        title: 'Welcome to DevArena Global Buildfest 2027!',
        body: 'Team chat, live announcements, and judging workspaces are now open. Review the rules card before submitting your final project.',
        pinned: true,
      });
    }

    logger.info('seed_complete', {
      admin: admin.email,
      organizer: organizer.email,
      judge: judge.email,
      participants: participants.map((p) => p.email),
      hackathon: hackathon.slug,
      teams: [teamA.name, teamB.name],
      submissions: [subA.title, subB.title],
    });
  } finally {
    await disconnectDB();
  }
};

runSeed().catch((error) => {
  logger.error('seed_failed', { message: error?.message || String(error) });
  process.exit(1);
});
