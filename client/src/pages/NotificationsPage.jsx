import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Bell, CheckCheck, RefreshCw } from 'lucide-react';
import {
  listNotificationsApi,
  markAllNotificationsReadApi,
  markNotificationReadApi,
} from '@/api/notification.api';
import { useSocket } from '@/context/SocketContext';
import { useToast } from '@/context/ToastContext';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/hackathons/EmptyState';
import { Pagination } from '@/components/hackathons/Pagination';

const TYPE_LABEL = {
  announcement: 'Announcement',
  team_invite: 'Team Invite',
  member_joined: 'Team Joined',
  member_left: 'Team Update',
  submission_status: 'Submission',
  score_published: 'Score',
  results_published: 'Results',
  disqualified: 'Disqualified',
  system: 'System',
};

export function NotificationsPage() {
  const { setUnreadCount, lastNotification } = useSocket();
  const navigate = useNavigate();
  const toast = useToast();

  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [state, setState] = useState({
    loading: true,
    error: '',
    notifications: [],
    unreadCount: 0,
    pagination: null,
  });

  const loadNotifications = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: '' }));
    try {
      const response = await listNotificationsApi({
        unread: filter === 'unread' ? 'true' : undefined,
        page,
        limit: 15,
      });
      const data = response.data || {};
      setState({
        loading: false,
        error: '',
        notifications: data.notifications || [],
        unreadCount: Number(data.unreadCount || 0),
        pagination: data.pagination || null,
      });
      if (typeof data.unreadCount === 'number') {
        setUnreadCount(data.unreadCount);
      }
    } catch (err) {
      setState({
        loading: false,
        error: err.message || 'Could not load notifications.',
        notifications: [],
        unreadCount: 0,
        pagination: null,
      });
    }
  }, [filter, page, setUnreadCount]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  useEffect(() => {
    if (lastNotification && page === 1) {
      loadNotifications();
    }
  }, [lastNotification, page, loadNotifications]);

  const handleItemClick = async (item) => {
    if (!item.isRead) {
      try {
        const res = await markNotificationReadApi(item.id);
        setState((prev) => ({
          ...prev,
          unreadCount: res.data?.unreadCount ?? Math.max(0, prev.unreadCount - 1),
          notifications: prev.notifications.map((n) =>
            n.id === item.id ? { ...n, isRead: true, readAt: new Date().toISOString() } : n
          ),
        }));
        if (typeof res.data?.unreadCount === 'number') {
          setUnreadCount(res.data.unreadCount);
        }
      } catch {
        // Still allow navigation
      }
    }
    if (item.link) {
      navigate(item.link);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsReadApi();
      setState((prev) => ({
        ...prev,
        unreadCount: 0,
        notifications: prev.notifications.map((n) => ({ ...n, isRead: true })),
      }));
      setUnreadCount(0);
      toast.success('All notifications marked as read.');
    } catch (err) {
      toast.error(err.message || 'Could not mark notifications as read.');
    }
  };

  return (
    <div className="animate-page-in mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Notifications</h1>
          <p className="text-sm text-muted-foreground">
            Real-time updates for your teams, submissions, and hackathons.
          </p>
        </div>

        {state.unreadCount > 0 && (
          <Button variant="outline" size="sm" onClick={handleMarkAllRead}>
            <CheckCheck className="h-4 w-4" />
            Mark all read ({state.unreadCount})
          </Button>
        )}
      </div>

      <div className="flex items-center gap-2 border-b border-border pb-3">
        {[
          { value: 'all', label: 'All' },
          { value: 'unread', label: 'Unread' },
        ].map((tab) => (
          <Button
            key={tab.value}
            size="sm"
            variant={filter === tab.value ? 'default' : 'ghost'}
            onClick={() => {
              setFilter(tab.value);
              setPage(1);
            }}
          >
            {tab.label}
          </Button>
        ))}
      </div>

      {state.loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-xl border border-border bg-muted/50" />
          ))}
        </div>
      ) : state.error ? (
        <EmptyState
          icon={AlertCircle}
          title="Could not load notifications"
          description={state.error}
          action={
            <Button variant="outline" onClick={loadNotifications}>
              <RefreshCw className="h-4 w-4" />
              Retry
            </Button>
          }
        />
      ) : state.notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title={filter === 'unread' ? 'No unread notifications' : 'No notifications yet'}
          description="You will see announcements, team changes, and judging updates here."
        />
      ) : (
        <>
          <Card className="overflow-hidden">
            <ul className="divide-y divide-border">
              {state.notifications.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleItemClick(item)}
                    className={cn(
                      'flex w-full flex-col gap-1.5 px-4 py-4 text-left transition-colors hover:bg-accent/60 sm:px-5 cursor-pointer',
                      !item.isRead && 'bg-primary/5'
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {!item.isRead && (
                          <span className="h-2 w-2 rounded-full bg-primary shrink-0" aria-hidden="true" />
                        )}
                        <span className="text-sm font-semibold text-foreground">{item.title}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="text-[10px]">
                          {TYPE_LABEL[item.type] || item.type}
                        </Badge>
                        <span className="text-xs text-muted-foreground tabular-nums">
                          {item.createdAt
                            ? new Date(item.createdAt).toLocaleString(undefined, {
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              })
                            : ''}
                        </span>
                      </div>
                    </div>
                    {item.body && (
                      <p className="text-sm leading-relaxed text-muted-foreground">{item.body}</p>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          </Card>

          <Pagination pagination={state.pagination} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
