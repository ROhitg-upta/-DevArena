import { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import { SocketProvider } from '@/context/SocketContext';
import { ToastProvider } from '@/context/ToastContext';
import { TooltipProvider } from '@/components/ui/tooltip';
import { AppLayout } from '@/components/layout/AppLayout';
import { ErrorBoundary } from '@/components/layout/ErrorBoundary';
import { GuestRoute } from '@/components/auth/GuestRoute';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { RoleGuard } from '@/components/auth/RoleGuard';

const lazyNamed = (loader, name) =>
  lazy(() => loader().then((module) => ({ default: module[name] })));

const HomePage = lazyNamed(() => import('@/pages/HomePage'), 'HomePage');
const HackathonsPage = lazyNamed(() => import('@/pages/HackathonsPage'), 'HackathonsPage');
const HackathonDetailPage = lazyNamed(() => import('@/pages/HackathonDetailPage'), 'HackathonDetailPage');
const OrganizerDashboardPage = lazyNamed(() => import('@/pages/OrganizerDashboardPage'), 'OrganizerDashboardPage');
const CreateHackathonPage = lazyNamed(() => import('@/pages/CreateHackathonPage'), 'CreateHackathonPage');
const EditHackathonPage = lazyNamed(() => import('@/pages/EditHackathonPage'), 'EditHackathonPage');
const MyTeamPage = lazyNamed(() => import('@/pages/MyTeamPage'), 'MyTeamPage');
const OrganizerTeamsPage = lazyNamed(() => import('@/pages/OrganizerTeamsPage'), 'OrganizerTeamsPage');
const OrganizerSubmissionsPage = lazyNamed(() => import('@/pages/OrganizerSubmissionsPage'), 'OrganizerSubmissionsPage');
const SubmissionWorkspacePage = lazyNamed(() => import('@/pages/SubmissionWorkspacePage'), 'SubmissionWorkspacePage');
const ProjectDetailPage = lazyNamed(() => import('@/pages/ProjectDetailPage'), 'ProjectDetailPage');
const RubricBuilderPage = lazyNamed(() => import('@/pages/RubricBuilderPage'), 'RubricBuilderPage');
const JudgeManagementPage = lazyNamed(() => import('@/pages/JudgeManagementPage'), 'JudgeManagementPage');
const JudgeDashboardPage = lazyNamed(() => import('@/pages/JudgeDashboardPage'), 'JudgeDashboardPage');
const ScoringWorkspacePage = lazyNamed(() => import('@/pages/ScoringWorkspacePage'), 'ScoringWorkspacePage');
const LeaderboardPage = lazyNamed(() => import('@/pages/LeaderboardPage'), 'LeaderboardPage');
const OrganizerResultsPage = lazyNamed(() => import('@/pages/OrganizerResultsPage'), 'OrganizerResultsPage');
const OrganizerAnalyticsPage = lazyNamed(() => import('@/pages/OrganizerAnalyticsPage'), 'OrganizerAnalyticsPage');
const NotificationsPage = lazyNamed(() => import('@/pages/NotificationsPage'), 'NotificationsPage');
const AdminDashboardPage = lazyNamed(() => import('@/pages/AdminDashboardPage'), 'AdminDashboardPage');
const LoginPage = lazyNamed(() => import('@/pages/LoginPage'), 'LoginPage');
const RegisterPage = lazyNamed(() => import('@/pages/RegisterPage'), 'RegisterPage');
const ProfilePage = lazyNamed(() => import('@/pages/ProfilePage'), 'ProfilePage');
const NotFoundPage = lazyNamed(() => import('@/pages/NotFoundPage'), 'NotFoundPage');
const DesignSystemPage = import.meta.env.DEV
  ? lazyNamed(() => import('@/pages/DesignSystemPage'), 'DesignSystemPage')
  : null;

function PageFallback() {
  return (
    <div
      className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-12 sm:px-6 lg:px-8"
      aria-busy="true"
      aria-label="Loading page"
    >
      <div className="h-8 w-56 animate-pulse rounded-md bg-muted" />
      <div className="h-4 w-80 max-w-full animate-pulse rounded bg-muted/70" />
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="h-44 animate-pulse rounded-xl border border-border bg-muted/40" />
        <div className="h-44 animate-pulse rounded-xl border border-border bg-muted/40" />
        <div className="hidden h-44 animate-pulse rounded-xl border border-border bg-muted/40 lg:block" />
      </div>
    </div>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <ToastProvider>
          <TooltipProvider>
            <SocketProvider>
              <BrowserRouter>
                <Suspense fallback={<PageFallback />}>
                  <Routes>
                    <Route element={<AppLayout />}>
                      <Route index element={<HomePage />} />
                      {DesignSystemPage && (
                        <Route path="design-system" element={<DesignSystemPage />} />
                      )}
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
              </Suspense>
            </BrowserRouter>
          </SocketProvider>
        </TooltipProvider>
      </ToastProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
