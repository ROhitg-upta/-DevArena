import bcrypt from 'bcryptjs';
import '../src/config/env.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { Hackathon } from '../src/models/Hackathon.js';
import { User } from '../src/models/User.js';
import { logger } from '../src/utils/logger.js';

const BCRYPT_SALT_ROUNDS = 12;

/**
 * Five realistic published demo hackathons aligned with the DevArena Hackathon schema.
 * Each event references a local 1600x900 WebP banner under /images/hackathons/.
 * Banner updates use $set so rerunning populates images without overwriting edited copy.
 */
const EXISTING_BANNER_UPDATES = [
  {
    slug: 'devarena-global-buildfest-2027',
    banner: { url: '/images/hackathons/devarena-global-buildfest.webp', publicId: null },
  },
];

const DEMO_HACKATHONS = [
  {
    slug: 'ai-build-sprint',
    title: 'AI Build Sprint',
    theme: 'AI & Machine Learning',
    description:
      'A high-intensity 48-hour online sprint challenging builders, researchers, and product engineers to ship applied AI tools, autonomous agents, and production-ready inference workflows. Teams present live demos evaluated against weighted innovation, technical depth, and real-world impact rubrics. Prize pool: INR 1,00,000.',
    mode: 'online',
    venue: '',
    registrationDeadline: new Date('2026-12-22T23:59:00.000Z'),
    startDate: new Date('2026-12-23T09:00:00.000Z'),
    endDate: new Date('2027-01-02T21:00:00.000Z'),
    prizePool: 100000,
    minTeamSize: 1,
    maxTeamSize: 4,
    status: 'published',
    banner: { url: '/images/hackathons/ai-build-sprint.webp', publicId: null },
    tags: ['ai', 'ml', 'agents', 'online'],
    rules: [
      'All core project code must be written during the official sprint window.',
      'Teams may contain 1 to 4 registered participants.',
      'Submit a public GitHub repository, live demo URL, and clear problem statement.',
      'Disclose any pre-trained open weights or third-party APIs used.',
    ],
  },
  {
    slug: 'open-source-frontier',
    title: 'Open Source Frontier',
    theme: 'Open Source & Developer Tools',
    description:
      'A beginner-friendly hackathon celebrating collaborative open-source software, documentation tooling, CLI utilities, and community-maintained packages. Mentors review PRs live and help first-time contributors ship clean, well-tested repositories under permissive licenses. Prize pool: INR 75,000.',
    mode: 'online',
    venue: '',
    registrationDeadline: new Date('2027-01-18T23:59:00.000Z'),
    startDate: new Date('2027-01-20T09:00:00.000Z'),
    endDate: new Date('2027-01-22T21:00:00.000Z'),
    prizePool: 75000,
    minTeamSize: 1,
    maxTeamSize: 4,
    status: 'published',
    banner: { url: '/images/hackathons/open-source-frontier.webp', publicId: null },
    tags: ['open-source', 'beginner-friendly', 'devtools', 'community'],
    rules: [
      'Projects must be released under an OSI-approved open-source license.',
      'Include a clear README, setup instructions, and contributing guide.',
      'Teams may contain 1 to 4 participants; solo builders are welcome.',
      'Follow the community code of conduct in all chat rooms and submissions.',
    ],
  },
  {
    slug: 'design-systems-challenge',
    title: 'Design Systems Challenge',
    theme: 'UI/UX & Frontend Engineering',
    description:
      'A craft-focused build challenge for frontend engineers and product designers to create accessible component libraries, interactive design tokens, and responsive motion-safe interfaces. Submissions are judged on keyboard accessibility, contrast hygiene, responsiveness, and visual polish. Prize pool: INR 50,000.',
    mode: 'hybrid',
    venue: 'DevArena Studio, Bengaluru & Live Online',
    registrationDeadline: new Date('2026-12-21T23:59:00.000Z'),
    startDate: new Date('2026-12-22T09:00:00.000Z'),
    endDate: new Date('2027-01-05T21:00:00.000Z'),
    prizePool: 50000,
    minTeamSize: 1,
    maxTeamSize: 4,
    status: 'published',
    banner: { url: '/images/hackathons/design-systems-challenge.webp', publicId: null },
    tags: ['design', 'uiux', 'frontend', 'accessibility'],
    rules: [
      'Deliver an interactive live preview covering mobile (360px) and desktop layouts.',
      'Document component states, keyboard navigation, and reduced-motion fallbacks.',
      'Teams must contain between 1 and 4 registered members.',
      'Provide a clean GitHub repository alongside screenshots of key flows.',
    ],
  },
  {
    slug: 'web3-builders-jam',
    title: 'Web3 Builders Jam',
    theme: 'Blockchain & Decentralized Apps',
    description:
      'An upcoming 48-hour jam focused on verifiable onchain apps, smart contract security, developer SDKs, and consumer-grade decentralized UX. Builders ship testnet deployments with readable transaction previews and thorough automated contract tests. Prize pool: INR 1,50,000.',
    mode: 'hybrid',
    venue: 'Innovation Hall, Hyderabad & Live Online',
    registrationDeadline: new Date('2027-02-04T23:59:00.000Z'),
    startDate: new Date('2027-02-06T09:00:00.000Z'),
    endDate: new Date('2027-02-08T21:00:00.000Z'),
    prizePool: 150000,
    minTeamSize: 1,
    maxTeamSize: 4,
    status: 'published',
    banner: { url: '/images/hackathons/web3-builders-jam.webp', publicId: null },
    tags: ['web3', 'blockchain', 'dapps', 'security'],
    rules: [
      'Deploy all smart contracts to a public testnet; never use mainnet funds.',
      'Include contract source verification or reproducible test scripts in the repo.',
      'Teams may contain 1 to 4 registered builders.',
      'Submissions must be finalized before the closing countdown hits zero.',
    ],
  },
  {
    slug: 'climate-tech-hack',
    title: 'Climate Tech Hack',
    theme: 'Sustainability & IoT',
    description:
      'A sustainability hackathon uniting software engineers, hardware tinkerers, and data scientists to build practical climate solutions — from smart energy telemetry and waste logistics to real-time air-quality dashboards and IoT sensor networks. Prize pool: INR 80,000.',
    mode: 'online',
    venue: '',
    registrationDeadline: new Date('2027-02-18T23:59:00.000Z'),
    startDate: new Date('2027-02-20T09:00:00.000Z'),
    endDate: new Date('2027-02-22T21:00:00.000Z'),
    prizePool: 80000,
    minTeamSize: 1,
    maxTeamSize: 4,
    status: 'published',
    banner: { url: '/images/hackathons/climate-tech-hack.webp', publicId: null },
    tags: ['climate', 'sustainability', 'iot', 'data'],
    rules: [
      'Solutions should target a measurable environmental or sustainability outcome.',
      'Simulated sensor datasets are welcome when clearly documented.',
      'Teams may contain 1 to 4 participants.',
      'Submit a live URL, GitHub repository, and concise impact breakdown.',
    ],
  },
];

const resolveOrganizer = async () => {
  const existingOrganizer = await User.findOne({ role: 'organizer' }).sort({ createdAt: 1 });
  if (existingOrganizer) {
    return existingOrganizer;
  }

  const email = process.env.SEED_ORGANIZER_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ORGANIZER_PASSWORD;

  if (!email || !password) {
    logger.warn('demo_seed_no_organizer', {
      message:
        'No existing organizer user found and SEED_ORGANIZER_EMAIL / SEED_ORGANIZER_PASSWORD are not set. Skipping demo hackathon seeding.',
    });
    return null;
  }

  if (password.length < 8) {
    logger.warn('demo_seed_weak_password', {
      message:
        'SEED_ORGANIZER_PASSWORD must be at least 8 characters. Skipping organizer creation.',
    });
    return null;
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
  await User.updateOne(
    { email },
    {
      $setOnInsert: {
        name: 'Demo Organizer',
        email,
        password: passwordHash,
        role: 'organizer',
        bio: 'Default organizer account created by demo seed.',
        isVerified: true,
        isActive: true,
      },
    },
    { upsert: true }
  );

  return User.findOne({ email });
};

const runDemoSeed = async () => {
  if (process.env.NODE_ENV === 'production' && process.env.ALLOW_DEMO_SEED !== 'true') {
    console.error(
      'Refusing to run demo seed in production. Set ALLOW_DEMO_SEED=true only if you explicitly intend to seed production.'
    );
    process.exit(1);
  }

  if (!process.env.MONGODB_URI) {
    console.error('MONGODB_URI is required to run demo seed.');
    process.exit(1);
  }

  await connectDB();

  try {
    const organizer = await resolveOrganizer();
    if (!organizer) {
      return;
    }

    let created = 0;
    let skipped = 0;
    let bannersUpdated = 0;

    for (const item of DEMO_HACKATHONS) {
      const { banner, ...insertFields } = item;
      const result = await Hackathon.updateOne(
        { slug: item.slug },
        {
          $setOnInsert: {
            ...insertFields,
            organizer: organizer._id,
            judges: [],
            resultsPublished: false,
            resultsPublishedAt: null,
          },
          $set: {
            banner,
          },
        },
        { upsert: true }
      );

      if (result.upsertedCount > 0) {
        created += 1;
      } else {
        skipped += 1;
      }
      if (result.modifiedCount > 0) {
        bannersUpdated += 1;
      }
    }

    for (const existing of EXISTING_BANNER_UPDATES) {
      const result = await Hackathon.updateOne(
        { slug: existing.slug },
        { $set: { banner: existing.banner } }
      );
      if (result.modifiedCount > 0) {
        bannersUpdated += 1;
      }
    }

    const totalPublished = await Hackathon.countDocuments({ status: 'published' });

    console.log(
      JSON.stringify(
        {
          status: 'ok',
          created,
          skipped,
          bannersUpdated,
          totalPublished,
          seededSlugs: DEMO_HACKATHONS.map((h) => h.slug),
        },
        null,
        2
      )
    );
  } finally {
    await disconnectDB();
  }
};

runDemoSeed().catch((error) => {
  logger.error('demo_seed_failed', { message: error?.message || String(error) });
  process.exit(1);
});
