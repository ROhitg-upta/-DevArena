import { Router } from 'express';
import healthRoutes from './health.routes.js';
import authRoutes from './auth.routes.js';
import profileRoutes from './profile.routes.js';
import hackathonRoutes from './hackathon.routes.js';
import registrationRoutes from './registration.routes.js';
import teamRoutes, { hackathonTeamsRouter } from './team.routes.js';
import submissionRoutes, { hackathonSubmissionsRouter } from './submission.routes.js';
import rubricRoutes from './rubric.routes.js';
import judgingRoutes, { hackathonJudgesRouter } from './judging.routes.js';
import leaderboardRoutes from './leaderboard.routes.js';
import notificationRoutes from './notification.routes.js';
import announcementRoutes, {
  hackathonAnnouncementsRouter,
} from './announcement.routes.js';
import messageRoutes, { teamMessagesRouter } from './chat.routes.js';
import adminRoutes from './admin.routes.js';
import analyticsRoutes from './analytics.routes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/users', profileRoutes);
router.use('/hackathons', hackathonRoutes);
router.use('/hackathons', registrationRoutes);
router.use('/hackathons', hackathonTeamsRouter);
router.use('/hackathons', hackathonSubmissionsRouter);
router.use('/hackathons', rubricRoutes);
router.use('/hackathons', hackathonJudgesRouter);
router.use('/hackathons', leaderboardRoutes);
router.use('/hackathons', hackathonAnnouncementsRouter);
router.use('/hackathons', analyticsRoutes);
router.use('/teams', teamRoutes);
router.use('/teams', teamMessagesRouter);
router.use('/submissions', submissionRoutes);
router.use('/judge', judgingRoutes);
router.use('/notifications', notificationRoutes);
router.use('/announcements', announcementRoutes);
router.use('/messages', messageRoutes);
router.use('/admin', adminRoutes);

export default router;
