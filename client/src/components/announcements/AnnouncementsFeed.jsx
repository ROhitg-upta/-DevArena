import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Loader2,
  Megaphone,
  Pencil,
  Pin,
  PinOff,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import {
  createAnnouncementApi,
  deleteAnnouncementApi,
  listAnnouncementsApi,
  updateAnnouncementApi,
} from '@/api/announcement.api';
import { useSocket } from '@/context/SocketContext';
import { useToast } from '@/context/ToastContext';
import { cn } from '@/lib/utils';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ConfirmDialog } from '@/components/hackathons/ConfirmDialog';

const sortAnnouncements = (items = []) =>
  [...items].sort((a, b) => {
    if (Boolean(a.pinned) !== Boolean(b.pinned)) {
      return a.pinned ? -1 : 1;
    }
    return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
  });

const formatTimestamp = (value) => {
  if (!value) return '';
  return new Date(value).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const getInitials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'OR';

const validateDraft = ({ title, body }) => {
  const errors = {};
  const cleanTitle = title.trim();
  const cleanBody = body.trim();
  if (cleanTitle.length < 3 || cleanTitle.length > 120) {
    errors.title = 'Title must be between 3 and 120 characters.';
  }
  if (cleanBody.length < 5 || cleanBody.length > 2000) {
    errors.body = 'Message must be between 5 and 2000 characters.';
  }
  return errors;
};

export function AnnouncementsFeed({ hackathon, canManage = false }) {
  const hackathonId = hackathon?.id;
  const { socket, isConnected, reconnectTick } = useSocket();
  const toast = useToast();

  const [state, setState] = useState({ loading: true, error: '', items: [] });

  const [composerOpen, setComposerOpen] = useState(false);
  const [draft, setDraft] = useState({ title: '', body: '', pinned: false });
  const [draftErrors, setDraftErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const [editingId, setEditingId] = useState('');
  const [editDraft, setEditDraft] = useState({ title: '', body: '', pinned: false });
  const [editErrors, setEditErrors] = useState({});
  const [savingEdit, setSavingEdit] = useState(false);

  const [togglingPinId, setTogglingPinId] = useState('');
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadAnnouncements = useCallback(async () => {
    if (!hackathonId) return;
    setState((prev) => ({ ...prev, loading: true, error: '' }));
    try {
      const response = await listAnnouncementsApi(hackathonId);
      setState({
        loading: false,
        error: '',
        items: sortAnnouncements(response.data?.announcements || []),
      });
    } catch (err) {
      setState({
        loading: false,
        error: err.message || 'Could not load announcements.',
        items: [],
      });
    }
  }, [hackathonId]);

  useEffect(() => {
    loadAnnouncements();
  }, [loadAnnouncements]);

  useEffect(() => {
    if (!socket || !hackathonId || !isConnected) return undefined;

    socket.emit('hackathon:join', { hackathonId }, () => {
      // Non-members stay on REST updates; registered participants/judges/organizers get live pushes
    });

    const handleCreated = ({ announcement } = {}) => {
      if (!announcement || String(announcement.hackathon) !== String(hackathonId)) return;
      setState((prev) => {
        if (prev.items.some((item) => item.id === announcement.id)) return prev;
        return {
          ...prev,
          items: sortAnnouncements([announcement, ...prev.items]),
        };
      });
    };

    const handleUpdated = ({ announcement } = {}) => {
      if (!announcement || String(announcement.hackathon) !== String(hackathonId)) return;
      setState((prev) => ({
        ...prev,
        items: sortAnnouncements(
          prev.items.map((item) => (item.id === announcement.id ? announcement : item))
        ),
      }));
    };

    const handleDeleted = ({ id, hackathonId: targetId } = {}) => {
      if (!id || (targetId && String(targetId) !== String(hackathonId))) return;
      setState((prev) => ({
        ...prev,
        items: prev.items.filter((item) => item.id !== id),
      }));
    };

    socket.on('announcement:created', handleCreated);
    socket.on('announcement:updated', handleUpdated);
    socket.on('announcement:deleted', handleDeleted);

    return () => {
      socket.emit('hackathon:leave', { hackathonId });
      socket.off('announcement:created', handleCreated);
      socket.off('announcement:updated', handleUpdated);
      socket.off('announcement:deleted', handleDeleted);
    };
  }, [socket, hackathonId, isConnected, reconnectTick]);

  // Refresh feed only when socket reconnects after mount to catch missed announcements
  const lastReconnectTickRef = useRef(reconnectTick);
  useEffect(() => {
    if (reconnectTick > lastReconnectTickRef.current) {
      lastReconnectTickRef.current = reconnectTick;
      if (reconnectTick > 1) {
        loadAnnouncements();
      }
    }
  }, [reconnectTick, loadAnnouncements]);

  const handleCreate = async (event) => {
    event.preventDefault();
    const errors = validateDraft(draft);
    if (Object.keys(errors).length > 0) {
      setDraftErrors(errors);
      return;
    }

    setSubmitting(true);
    setDraftErrors({});
    try {
      const response = await createAnnouncementApi(hackathonId, {
        title: draft.title.trim(),
        body: draft.body.trim(),
        pinned: draft.pinned,
      });
      const created = response.data?.announcement;
      if (created) {
        setState((prev) => ({
          ...prev,
          items: prev.items.some((item) => item.id === created.id)
            ? prev.items
            : sortAnnouncements([created, ...prev.items]),
        }));
      }
      setDraft({ title: '', body: '', pinned: false });
      setComposerOpen(false);
      toast.success('Announcement posted.');
    } catch (err) {
      toast.error(err.message || 'Could not post announcement.');
    } finally {
      setSubmitting(false);
    }
  };

  const startEditing = (item) => {
    setEditingId(item.id);
    setEditDraft({ title: item.title, body: item.body, pinned: Boolean(item.pinned) });
    setEditErrors({});
  };

  const cancelEditing = () => {
    setEditingId('');
    setEditErrors({});
  };

  const handleSaveEdit = async (event) => {
    event.preventDefault();
    const errors = validateDraft(editDraft);
    if (Object.keys(errors).length > 0) {
      setEditErrors(errors);
      return;
    }

    setSavingEdit(true);
    setEditErrors({});
    try {
      const response = await updateAnnouncementApi(editingId, {
        title: editDraft.title.trim(),
        body: editDraft.body.trim(),
        pinned: editDraft.pinned,
      });
      const updated = response.data?.announcement;
      if (updated) {
        setState((prev) => ({
          ...prev,
          items: sortAnnouncements(
            prev.items.map((item) => (item.id === updated.id ? updated : item))
          ),
        }));
      }
      setEditingId('');
      toast.success('Announcement updated.');
    } catch (err) {
      toast.error(err.message || 'Could not update announcement.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleTogglePin = async (item) => {
    setTogglingPinId(item.id);
    try {
      const response = await updateAnnouncementApi(item.id, { pinned: !item.pinned });
      const updated = response.data?.announcement;
      if (updated) {
        setState((prev) => ({
          ...prev,
          items: sortAnnouncements(
            prev.items.map((row) => (row.id === updated.id ? updated : row))
          ),
        }));
      }
      toast.success(updated?.pinned ? 'Announcement pinned.' : 'Announcement unpinned.');
    } catch (err) {
      toast.error(err.message || 'Could not update pin state.');
    } finally {
      setTogglingPinId('');
    }
  };

  const handleConfirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await deleteAnnouncementApi(toDelete.id);
      setState((prev) => ({
        ...prev,
        items: prev.items.filter((item) => item.id !== toDelete.id),
      }));
      setToDelete(null);
      toast.success('Announcement deleted.');
    } catch (err) {
      toast.error(err.message || 'Could not delete announcement.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Card id="announcements" className="scroll-mt-20">
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <CardTitle className="flex items-center gap-2">
            <Megaphone className="h-4 w-4 text-primary" />
            Announcements
          </CardTitle>
          <CardDescription>
            Live organizer updates pinned to the top for participants and judges.
          </CardDescription>
        </div>

        {canManage && (
          <Button
            size="sm"
            variant={composerOpen ? 'outline' : 'default'}
            onClick={() => {
              setComposerOpen((prev) => !prev);
              setDraftErrors({});
            }}
            className="w-full sm:w-auto"
          >
            {composerOpen ? (
              <>
                <X className="h-4 w-4" />
                Cancel
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                Post update
              </>
            )}
          </Button>
        )}
      </CardHeader>

      <CardContent className="space-y-4">
        {canManage && composerOpen && (
          <form
            onSubmit={handleCreate}
            className="space-y-3 rounded-lg border border-border bg-muted/30 p-4"
            noValidate
          >
            <div className="space-y-1.5">
              <Label htmlFor="announcement-title">Title</Label>
              <Input
                id="announcement-title"
                value={draft.title}
                onChange={(e) => {
                  setDraft((prev) => ({ ...prev, title: e.target.value }));
                  if (draftErrors.title) setDraftErrors((prev) => ({ ...prev, title: '' }));
                }}
                placeholder="e.g., Submission deadline extended by 2 hours"
                maxLength={120}
                aria-invalid={Boolean(draftErrors.title)}
              />
              {draftErrors.title && (
                <p className="text-xs text-destructive" role="alert">
                  {draftErrors.title}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="announcement-body">Message</Label>
                <span className="text-[11px] text-muted-foreground tabular-nums">
                  {draft.body.length}/2000
                </span>
              </div>
              <Textarea
                id="announcement-body"
                value={draft.body}
                onChange={(e) => {
                  setDraft((prev) => ({ ...prev, body: e.target.value }));
                  if (draftErrors.body) setDraftErrors((prev) => ({ ...prev, body: '' }));
                }}
                placeholder="Share clear timing, judging instructions, or venue updates..."
                maxLength={2000}
                rows={4}
                aria-invalid={Boolean(draftErrors.body)}
              />
              {draftErrors.body && (
                <p className="text-xs text-destructive" role="alert">
                  {draftErrors.body}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-foreground">
                <input
                  type="checkbox"
                  checked={draft.pinned}
                  onChange={(e) => setDraft((prev) => ({ ...prev, pinned: e.target.checked }))}
                  className="h-4 w-4 rounded border-input accent-primary"
                />
                <span>Pin to top of feed</span>
              </label>

              <Button type="submit" size="sm" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Posting...
                  </>
                ) : (
                  <>
                    <Megaphone className="h-4 w-4" />
                    Publish announcement
                  </>
                )}
              </Button>
            </div>
          </form>
        )}

        {state.loading ? (
          <div className="space-y-3" aria-label="Loading announcements">
            {Array.from({ length: 2 }).map((_, index) => (
              <div
                key={index}
                className="h-24 animate-pulse rounded-lg border border-border bg-muted/40"
              />
            ))}
          </div>
        ) : state.error ? (
          <div className="flex flex-col items-center gap-3 rounded-lg border border-border bg-muted/20 px-4 py-8 text-center">
            <AlertCircle className="h-6 w-6 text-destructive" />
            <p className="text-sm text-muted-foreground">{state.error}</p>
            <Button variant="outline" size="sm" onClick={loadAnnouncements}>
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </Button>
          </div>
        ) : state.items.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border px-4 py-8 text-center">
            <Megaphone className="mx-auto mb-2 h-6 w-6 text-muted-foreground/60" />
            <p className="text-sm font-medium text-foreground">No announcements yet</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {canManage
                ? 'Post an update to notify registered participants and assigned judges.'
                : 'Organizer updates will appear here in real time.'}
            </p>
          </div>
        ) : (
          <ul className="space-y-3" aria-live="polite">
            {state.items.map((item) => {
              const author = typeof item.author === 'object' ? item.author : null;
              const isEditing = editingId === item.id;

              return (
                <li
                  key={item.id}
                  className={cn(
                    'rounded-lg border p-4 transition-colors',
                    item.pinned ? 'border-primary/40 bg-primary/5' : 'border-border bg-card'
                  )}
                >
                  {isEditing ? (
                    <form onSubmit={handleSaveEdit} className="space-y-3" noValidate>
                      <div className="space-y-1.5">
                        <Label htmlFor={`edit-title-${item.id}`}>Title</Label>
                        <Input
                          id={`edit-title-${item.id}`}
                          value={editDraft.title}
                          onChange={(e) => {
                            setEditDraft((prev) => ({ ...prev, title: e.target.value }));
                            if (editErrors.title) {
                              setEditErrors((prev) => ({ ...prev, title: '' }));
                            }
                          }}
                          maxLength={120}
                          aria-invalid={Boolean(editErrors.title)}
                        />
                        {editErrors.title && (
                          <p className="text-xs text-destructive" role="alert">
                            {editErrors.title}
                          </p>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor={`edit-body-${item.id}`}>Message</Label>
                        <Textarea
                          id={`edit-body-${item.id}`}
                          value={editDraft.body}
                          onChange={(e) => {
                            setEditDraft((prev) => ({ ...prev, body: e.target.value }));
                            if (editErrors.body) {
                              setEditErrors((prev) => ({ ...prev, body: '' }));
                            }
                          }}
                          maxLength={2000}
                          rows={4}
                          aria-invalid={Boolean(editErrors.body)}
                        />
                        {editErrors.body && (
                          <p className="text-xs text-destructive" role="alert">
                            {editErrors.body}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-foreground">
                          <input
                            type="checkbox"
                            checked={editDraft.pinned}
                            onChange={(e) =>
                              setEditDraft((prev) => ({ ...prev, pinned: e.target.checked }))
                            }
                            className="h-4 w-4 rounded border-input accent-primary"
                          />
                          <span>Pinned</span>
                        </label>

                        <div className="flex flex-wrap gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={cancelEditing}
                            disabled={savingEdit}
                          >
                            Cancel
                          </Button>
                          <Button type="submit" size="sm" disabled={savingEdit}>
                            {savingEdit ? (
                              <>
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                Saving...
                              </>
                            ) : (
                              'Save changes'
                            )}
                          </Button>
                        </div>
                      </div>
                    </form>
                  ) : (
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            {item.pinned && (
                              <Badge variant="default" className="gap-1 py-0 text-[10px]">
                                <Pin className="h-2.5 w-2.5" />
                                Pinned
                              </Badge>
                            )}
                            <h3 className="break-words text-sm font-semibold text-foreground sm:text-base">
                              {item.title}
                            </h3>
                          </div>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                            {author && (
                              <span className="inline-flex items-center gap-1.5">
                                <Avatar
                                  src={author.avatar?.url}
                                  alt={author.name}
                                  fallback={getInitials(author.name)}
                                  className="h-4 w-4 text-[9px]"
                                />
                                <span>{author.name}</span>
                              </span>
                            )}
                            <span>{formatTimestamp(item.createdAt)}</span>
                          </div>
                        </div>

                        {canManage && (
                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              disabled={togglingPinId === item.id}
                              onClick={() => handleTogglePin(item)}
                              aria-label={item.pinned ? 'Unpin announcement' : 'Pin announcement'}
                              title={item.pinned ? 'Unpin' : 'Pin'}
                            >
                              {togglingPinId === item.id ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : item.pinned ? (
                                <PinOff className="h-3.5 w-3.5" />
                              ) : (
                                <Pin className="h-3.5 w-3.5" />
                              )}
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => startEditing(item)}
                              aria-label="Edit announcement"
                              title="Edit"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                              onClick={() => setToDelete(item)}
                              aria-label="Delete announcement"
                              title="Delete"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        )}
                      </div>

                      <p className="whitespace-pre-line break-words text-sm leading-relaxed text-muted-foreground">
                        {item.body}
                      </p>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete announcement?"
        description={
          toDelete
            ? `Permanently delete "${toDelete.title}"? Participants will no longer see it in this feed.`
            : ''
        }
        confirmLabel="Delete"
        variant="destructive"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onClose={() => setToDelete(null)}
      />
    </Card>
  );
}
