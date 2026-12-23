import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import { SocketProvider } from '@/context/SocketContext';
import { ToastProvider } from '@/context/ToastContext';
import { AppLayout } from '@/components/layout/AppLayout';
import { GuestRoute } from '@/components/auth/GuestRoute';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { RoleGuard } from '@/components/auth/RoleGuard';
import { HomePage } from '@/pages/HomePage';
import { HackathonsPage } from '@/pages/HackathonsPage';
import { HackathonDetailPage } from '@/pages/HackathonDetailPage';
import { OrganizerDashboardPage } from '@/pages/OrganizerDashboardPage';
import { CreateHackathonPage } from '@/pages/CreateHackathonPage';
import { EditHackathonPage } from '@/pages/EditHackathonPage';
import { MyTeamPage } from '@/pages/MyTeamPage';
import { OrganizerTeamsPage } from '@/pages/OrganizerTeamsPage';
import { OrganizerSubmissionsPage } from '@/pages/OrganizerSubmissionsPage';
import { SubmissionWorkspacePage } from '@/pages/SubmissionWorkspacePage';
import { ProjectDetailPage } from '@/pages/ProjectDetailPage';
import { RubricBuilderPage } from '@/pages/RubricBuilderPage';
import { JudgeManagementPage } from '@/pages/JudgeManagementPage';
import { JudgeDashboardPage } from '@/pages/JudgeDashboardPage';
import { ScoringWorkspacePage } from '@/pages/ScoringWorkspacePage';
import { LeaderboardPage } from '@/pages/LeaderboardPage';
import { OrganizerResultsPage } from '@/pages/OrganizerResultsPage';
import { OrganizerAnalyticsPage } from '@/pages/OrganizerAnalyticsPage';
import { NotificationsPage } from '@/pages/NotificationsPage';
import { AdminDashboardPage } from '@/pages/AdminDashboardPage';
import { LoginPage } from '@/pages/LoginPage';
import { RegisterPage } from '@/pages/RegisterPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { NotFoundPage } from '@/pages/NotFoundPage';

export function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <SocketProvider>
          <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<HomePage />} />
            <Route path="hackathons" element={<HackathonsPage />} />
            <Route path="hackathons/:slug" element={<HackathonDetailPage />} />
            <Route path="hackathons/:hackathonId/leaderboard" element={<LeaderboardPage />} />
            <Route path="projects/:id" element={<ProjectDetailPage />} />

            <Route element={<GuestRoute />}>
              <Route path="login" element={<LoginPage />} />
              <Route path="register" element={<RegisterPage />} />
            </Route>

            <Route element={<ProtectedRoute />}>
              <Route path="profile" element={<ProfilePage />} />
              <Route path="notifications" element={<NotificationsPage />} />
              <Route path="teams" element={<MyTeamPage />} />
              <Route path="submissions/new" element={<SubmissionWorkspacePage />} />
              <Route path="submissions/:id/edit" element={<SubmissionWorkspacePage />} />
              <Route
                path="dashboard/hackathons"
                element={
                  <RoleGuard allowedRoles={['organizer']}>
                    <OrganizerDashboardPage />
                  </RoleGuard>
                }
              />
              <Route
                path="dashboard/hackathons/:hackathonId/teams"
                element={
                  <RoleGuard allowedRoles={['organizer']}>
                    <OrganizerTeamsPage />
                  </RoleGuard>
                }
              />
              <Route
                path="dashboard/hackathons/:hackathonId/submissions"
                element={
                  <RoleGuard allowedRoles={['organizer']}>
                    <OrganizerSubmissionsPage />
                  </RoleGuard>
                }
              />
              <Route
                path="dashboard/hackathons/:hackathonId/rubric"
                element={
                  <RoleGuard allowedRoles={['organizer']}>
                    <RubricBuilderPage />
                  </RoleGuard>
                }
              />
              <Route
                path="dashboard/hackathons/:hackathonId/judges"
                element={
                  <RoleGuard allowedRoles={['organizer']}>
                    <JudgeManagementPage />
                  </RoleGuard>
                }
              />
              <Route
                path="dashboard/hackathons/:hackathonId/results"
                element={
                  <RoleGuard allowedRoles={['organizer']}>
                    <OrganizerResultsPage />
                  </RoleGuard>
                }
              />
              <Route
                path="dashboard/hackathons/:hackathonId/analytics"
                element={
                  <RoleGuard allowedRoles={['organizer']}>
                    <OrganizerAnalyticsPage />
                  </RoleGuard>
                }
              />
              <Route
                path="judge"
                element={
                  <RoleGuard allowedRoles={['judge']}>
                    <JudgeDashboardPage />
                  </RoleGuard>
                }
              />
              <Route
                path="judge/submissions/:submissionId"
                element={
                  <RoleGuard allowedRoles={['judge']}>
                    <ScoringWorkspacePage />
                  </RoleGuard>
                }
              />
              <Route
                path="dashboard/hackathons/new"
                element={
                  <RoleGuard allowedRoles={['organizer']}>
                    <CreateHackathonPage />
                  </RoleGuard>
                }
              />
              <Route
                path="dashboard/hackathons/:slug/edit"
                element={
                  <RoleGuard allowedRoles={['organizer']}>
                    <EditHackathonPage />
                  </RoleGuard>
                }
              />
              <Route
                path="admin"
                element={
                  <RoleGuard allowedRoles={['admin']}>
                    <AdminDashboardPage />
                  </RoleGuard>
                }
              />
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Route>
          </Routes>
          </BrowserRouter>
        </SocketProvider>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
