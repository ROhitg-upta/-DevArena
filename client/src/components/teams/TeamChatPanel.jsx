import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  Ban,
  Check,
  Loader2,
  MessageSquare,
  Pencil,
  RefreshCw,
  RotateCcw,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { deleteMessageApi, editMessageApi, listTeamMessagesApi } from '@/api/chat.api';
import { useAuth } from '@/hooks/useAuth';
import { useSocket } from '@/context/SocketContext';
import { useToast } from '@/context/ToastContext';
import { cn } from '@/lib/utils';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/hackathons/ConfirmDialog';
import { ConnectionStatus } from '@/components/layout/ConnectionStatus';

const PAGE_LIMIT = 30;
const GROUP_WINDOW_MS = 5 * 60 * 1000;
const EDIT_WINDOW_MS = 10 * 60 * 1000;
const TYPING_EMIT_THROTTLE_MS = 1200;
const TYPING_IDLE_STOP_MS = 2500;
const TYPING_EXPIRE_MS = 4500;

const idOf = (value) => String(value?.id ?? value?._id ?? value ?? '');

const getInitials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'TM';

const formatTime = (value) => {
  if (!value) return '';
  return new Date(value).toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  });
};

const formatDayLabel = (value) => {
  if (!value) return '';
  const date = new Date(value);
  const now = new Date();
  if (date.toDateString() === now.toDateString()) return 'Today';
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
};

const mergeMessages = (existing = [], incoming = []) => {
  const byKey = new Map();
  for (const item of existing) {
    const key = item.id || item.clientMessageId;
    if (key) byKey.set(key, item);
  }
  for (const item of incoming) {
    // Reconcile optimistic message when matching clientMessageId or real id arrives
    if (item.clientMessageId) {
      byKey.delete(item.clientMessageId);
    }
    const key = item.id || item.clientMessageId;
    if (key) byKey.set(key, item);
  }
  return [...byKey.values()].sort(
    (a, b) => new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime()
  );
};

const formatTypingText = (names = []) => {
  if (names.length === 0) return '';
  if (names.length === 1) return `${names[0]} is typing...`;
  if (names.length === 2) return `${names[0]} and ${names[1]} are typing...`;
  return `${names[0]} and ${names.length - 1} others are typing...`;
};

const canEditMessage = (msg, currentUserId, nowMs) => {
  if (!msg || msg.isDeleted || msg.isOptimistic || msg.failed) return false;
  if (idOf(msg.sender) !== idOf(currentUserId)) return false;
  const age = nowMs - new Date(msg.createdAt || 0).getTime();
  return age >= 0 && age <= EDIT_WINDOW_MS;
};

export function TeamChatPanel({ team, onPresenceChange, onRemoved }) {
  const teamId = team?.id;
  const { user } = useAuth();
  const { socket, isConnected, reconnectTick } = useSocket();
  const toast = useToast();

  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [oldestCursor, setOldestCursor] = useState(null);
  const [error, setError] = useState('');
  const [removedReason, setRemovedReason] = useState('');

  const [draft, setDraft] = useState('');
  const [composerError, setComposerError] = useState('');
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typingByUser, setTypingByUser] = useState({});
  const [unreadBelow, setUnreadBelow] = useState(0);
  const [isNearBottom, setIsNearBottom] = useState(true);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const [editingId, setEditingId] = useState('');
  const [editDraft, setEditDraft] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const listRef = useRef(null);
  const isNearBottomRef = useRef(true);
  const messagesRef = useRef(messages);
  const lastTypingEmitRef = useRef(0);
  const stopTypingTimerRef = useRef(null);
  const lastReconnectTickRef = useRef(reconnectTick);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    const timer = setInterval(() => {
      setNowMs(Date.now());
      // Drop expired typing indicators if a peer disconnected silently
      setTypingByUser((prev) => {
        const now = Date.now();
        let changed = false;
        const next = {};
        for (const [uid, entry] of Object.entries(prev)) {
          if (now - entry.updatedAt < TYPING_EXPIRE_MS) {
            next[uid] = entry;
          } else {
            changed = true;
          }
        }
        return changed ? next : prev;
      });
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const scrollToBottom = useCallback((behavior = 'smooth') => {
    const el = listRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior });
    setUnreadBelow(0);
    setIsNearBottom(true);
    isNearBottomRef.current = true;
  }, []);

  const loadInitialMessages = useCallback(async () => {
    if (!teamId) return;
    setLoading(true);
    setError('');
    setRemovedReason('');
    setOnlineUsers([]);
    setTypingByUser({});
    setUnreadBelow(0);

    try {
      const response = await listTeamMessagesApi(teamId, { limit: PAGE_LIMIT });
      const data = response.data || {};
      setMessages(data.messages || []);
      setHasMore(Boolean(data.hasMore));
      setOldestCursor(data.nextCursor || null);
      requestAnimationFrame(() => scrollToBottom('auto'));
    } catch (err) {
      if (err?.status === 403 || err?.response?.status === 403) {
        setRemovedReason(err.message || 'You no longer have access to this team chat.');
      } else {
        setError(err.message || 'Could not load team messages.');
      }
      setMessages([]);
    } finally {
      setLoading(false);
    }
  }, [teamId, scrollToBottom]);

  useEffect(() => {
    loadInitialMessages();
  }, [loadInitialMessages]);

  const loadOlderMessages = useCallback(async () => {
    if (!teamId || loadingOlder || !hasMore || !oldestCursor || removedReason) return;
    const container = listRef.current;
    const prevScrollHeight = container?.scrollHeight || 0;
    const prevScrollTop = container?.scrollTop || 0;

    setLoadingOlder(true);
    try {
      const response = await listTeamMessagesApi(teamId, {
        before: oldestCursor,
        limit: PAGE_LIMIT,
      });
      const data = response.data || {};
      const older = data.messages || [];
      setHasMore(Boolean(data.hasMore));
      setOldestCursor(data.nextCursor || null);
      if (older.length > 0) {
        setMessages((prev) => mergeMessages(older, prev));
        requestAnimationFrame(() => {
          if (listRef.current) {
            const delta = listRef.current.scrollHeight - prevScrollHeight;
            listRef.current.scrollTop = prevScrollTop + delta;
          }
        });
      }
    } catch (err) {
      toast.error(err.message || 'Could not load older messages.');
    } finally {
      setLoadingOlder(false);
    }
  }, [teamId, loadingOlder, hasMore, oldestCursor, removedReason, toast]);

  const syncMissedMessages = useCallback(async () => {
    if (!teamId || removedReason) return;
    const realMessages = messagesRef.current.filter((m) => !m.isOptimistic && !m.failed && m.id);
    if (realMessages.length === 0) {
      await loadInitialMessages();
      return;
    }
    const lastId = realMessages[realMessages.length - 1].id;

    const applySynced = (incoming = []) => {
      if (incoming.length === 0) return;
      setMessages((prev) => mergeMessages(prev, incoming));
      if (isNearBottomRef.current) {
        requestAnimationFrame(() => scrollToBottom('smooth'));
      } else {
        setUnreadBelow((count) => count + incoming.length);
      }
    };

    if (socket?.connected) {
      socket.emit('chat:sync', { teamId, after: lastId }, (ack) => {
        if (ack?.ok) {
          applySynced(ack.messages || []);
        } else if (ack?.code === 'FORBIDDEN') {
          setRemovedReason(ack.error || 'You are no longer a member of this team.');
          onRemoved?.(teamId);
        }
      });
      return;
    }

    try {
      const response = await listTeamMessagesApi(teamId, { after: lastId, limit: 50 });
      applySynced(response.data?.messages || []);
    } catch (err) {
      if (err?.status === 403 || err?.response?.status === 403) {
        setRemovedReason(err.message || 'You are no longer a member of this team.');
        onRemoved?.(teamId);
      }
    }
  }, [teamId, removedReason, socket, loadInitialMessages, scrollToBottom, onRemoved]);

  useEffect(() => {
    if (!socket || !teamId || !isConnected || removedReason) return undefined;

    socket.emit('team:join', { teamId }, (ack) => {
      if (ack && !ack.ok && ack.code === 'FORBIDDEN') {
        setRemovedReason(ack.error || 'You are no longer a member of this team.');
        onRemoved?.(teamId);
      }
    });

    const handleIncomingMessage = ({ message, clientMessageId } = {}) => {
      if (!message || idOf(message.team) !== idOf(teamId)) return;
      const incoming = clientMessageId ? { ...message, clientMessageId } : message;
      const isMine = idOf(message.sender) === idOf(user?.id);

      setMessages((prev) => {
        const alreadyExists = prev.some(
          (item) =>
            item.id === incoming.id ||
            (clientMessageId && item.clientMessageId === clientMessageId)
        );
        const next = mergeMessages(
          prev.filter((item) => !(clientMessageId && item.clientMessageId === clientMessageId)),
          [incoming]
        );
        if (!alreadyExists && !isMine && !isNearBottomRef.current) {
          setUnreadBelow((count) => count + 1);
        }
        return next;
      });

      if (isMine || isNearBottomRef.current) {
        requestAnimationFrame(() => scrollToBottom('smooth'));
      }
    };

    const handleUpdatedMessage = ({ message } = {}) => {
      if (!message || idOf(message.team) !== idOf(teamId)) return;
      setMessages((prev) => prev.map((item) => (item.id === message.id ? message : item)));
    };

    const handleDeletedMessage = ({ id, teamId: targetTeamId, deletedAt } = {}) => {
      if (!id || (targetTeamId && idOf(targetTeamId) !== idOf(teamId))) return;
      setMessages((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, body: '', isDeleted: true, deletedAt: deletedAt || new Date().toISOString() } : item
        )
      );
      setEditingId((curr) => (curr === id ? '' : curr));
    };

    const handleTyping = ({ teamId: targetTeamId, userId, name, isTyping } = {}) => {
      if (idOf(targetTeamId) !== idOf(teamId) || idOf(userId) === idOf(user?.id)) return;
      setTypingByUser((prev) => {
        if (!isTyping) {
          if (!prev[userId]) return prev;
          const next = { ...prev };
          delete next[userId];
          return next;
        }
        return {
          ...prev,
          [userId]: { name: name || 'Teammate', updatedAt: Date.now() },
        };
      });
    };

    const handlePresence = ({ teamId: targetTeamId, onlineUsers: users = [], onlineUserIds = [] } = {}) => {
      if (idOf(targetTeamId) !== idOf(teamId)) return;
      setOnlineUsers(users);
      onPresenceChange?.(onlineUserIds);
    };

    const handleRemoved = ({ teamId: targetTeamId } = {}) => {
      if (idOf(targetTeamId) !== idOf(teamId)) return;
      setRemovedReason('You were removed from this team and can no longer access team chat.');
      setOnlineUsers([]);
      setTypingByUser({});
      onPresenceChange?.([]);
      onRemoved?.(teamId);
      toast.error('You were removed from this team.');
    };

    socket.on('chat:message', handleIncomingMessage);
    socket.on('chat:message:updated', handleUpdatedMessage);
    socket.on('chat:message:deleted', handleDeletedMessage);
    socket.on('chat:typing', handleTyping);
    socket.on('team:presence', handlePresence);
    socket.on('team:removed', handleRemoved);

    return () => {
      socket.emit('team:leave', { teamId });
      socket.off('chat:message', handleIncomingMessage);
      socket.off('chat:message:updated', handleUpdatedMessage);
      socket.off('chat:message:deleted', handleDeletedMessage);
      socket.off('chat:typing', handleTyping);
      socket.off('team:presence', handlePresence);
      socket.off('team:removed', handleRemoved);
    };
  }, [
    socket,
    teamId,
    isConnected,
    removedReason,
    user?.id,
    scrollToBottom,
    onPresenceChange,
    onRemoved,
    toast,
  ]);

  // Sync missed messages only when socket reconnects after initial mount
  useEffect(() => {
    if (reconnectTick > lastReconnectTickRef.current) {
      lastReconnectTickRef.current = reconnectTick;
      if (reconnectTick > 1) {
        syncMissedMessages();
      }
    }
  }, [reconnectTick, syncMissedMessages]);

  useEffect(
    () => () => {
      if (stopTypingTimerRef.current) clearTimeout(stopTypingTimerRef.current);
    },
    []
  );

  const emitTyping = useCallback(
    (isTyping) => {
      if (!socket?.connected || !teamId || removedReason) return;
      socket.emit('chat:typing', { teamId, isTyping });
    },
    [socket, teamId, removedReason]
  );

  const handleDraftChange = (event) => {
    const value = event.target.value;
    setDraft(value);
    if (composerError) setComposerError('');

    const now = Date.now();
    if (value.trim() && now - lastTypingEmitRef.current > TYPING_EMIT_THROTTLE_MS) {
      lastTypingEmitRef.current = now;
      emitTyping(true);
    }

    if (stopTypingTimerRef.current) clearTimeout(stopTypingTimerRef.current);
    if (value.trim()) {
      stopTypingTimerRef.current = setTimeout(() => {
        emitTyping(false);
      }, TYPING_IDLE_STOP_MS);
    } else {
      emitTyping(false);
    }
  };

  const dispatchMessage = useCallback(
    (body, clientMessageId) => {
      if (!socket?.connected) {
        setMessages((prev) =>
          prev.map((item) =>
            item.clientMessageId === clientMessageId
              ? {
                  ...item,
                  isOptimistic: false,
                  failed: true,
                  errorMessage: 'Offline — reconnect and retry.',
                }
              : item
          )
        );
        return;
      }

      socket.emit('chat:send', { teamId, body, clientMessageId }, (ack) => {
        if (ack?.ok && ack.message) {
          const confirmed = { ...ack.message, clientMessageId };
          setMessages((prev) =>
            mergeMessages(
              prev.filter((item) => item.clientMessageId !== clientMessageId),
              [confirmed]
            )
          );
          return;
        }

        const reason = ack?.error || 'Failed to send message.';
        if (ack?.code === 'FORBIDDEN') {
          setRemovedReason(reason);
          setMessages((prev) => prev.filter((item) => item.clientMessageId !== clientMessageId));
          onRemoved?.(teamId);
          return;
        }

        setMessages((prev) =>
          prev.map((item) =>
            item.clientMessageId === clientMessageId
              ? { ...item, isOptimistic: false, failed: true, errorMessage: reason }
              : item
          )
        );
      });
    },
    [socket, teamId, onRemoved]
  );

  const handleSend = (event) => {
    event?.preventDefault();
    if (removedReason) return;
    const trimmed = draft.trim();
    if (!trimmed) return;
    if (trimmed.length > 1000) {
      setComposerError('Messages must be at most 1000 characters.');
      return;
    }

    const clientMessageId = `tmp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const optimistic = {
      id: '',
      clientMessageId,
      team: teamId,
      sender: {
        id: user?.id,
        name: user?.name || 'You',
        avatar: user?.avatar,
      },
      body: trimmed,
      editedAt: null,
      deletedAt: null,
      isDeleted: false,
      createdAt: new Date().toISOString(),
      isOptimistic: true,
      failed: false,
      errorMessage: '',
    };

    setMessages((prev) => [...prev, optimistic]);
    setDraft('');
    setComposerError('');
    emitTyping(false);
    if (stopTypingTimerRef.current) clearTimeout(stopTypingTimerRef.current);
    requestAnimationFrame(() => scrollToBottom('smooth'));

    dispatchMessage(trimmed, clientMessageId);
  };

  const handleRetryMessage = (msg) => {
    if (!msg?.clientMessageId) return;
    setMessages((prev) =>
      prev.map((item) =>
        item.clientMessageId === msg.clientMessageId
          ? { ...item, isOptimistic: true, failed: false, errorMessage: '' }
          : item
      )
    );
    dispatchMessage(msg.body, msg.clientMessageId);
  };

  const handleDiscardFailed = (clientMessageId) => {
    setMessages((prev) => prev.filter((item) => item.clientMessageId !== clientMessageId));
  };

  const handleScroll = () => {
    const el = listRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const nearBottom = distanceFromBottom < 80;
    isNearBottomRef.current = nearBottom;
    setIsNearBottom(nearBottom);
    if (nearBottom) {
      setUnreadBelow(0);
    }
    if (el.scrollTop < 60 && hasMore && !loadingOlder && !loading) {
      loadOlderMessages();
    }
  };

  const startEdit = (msg) => {
    setEditingId(msg.id);
    setEditDraft(msg.body);
  };

  const handleSaveEdit = async (event) => {
    event.preventDefault();
    const trimmed = editDraft.trim();
    if (!trimmed || trimmed.length > 1000) {
      toast.error('Message must be between 1 and 1000 characters.');
      return;
    }

    setSavingEdit(true);
    try {
      const response = await editMessageApi(editingId, trimmed);
      const updated = response.data?.message;
      if (updated) {
        setMessages((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      }
      setEditingId('');
      toast.success('Message updated.');
    } catch (err) {
      toast.error(err.message || 'Could not edit message.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      const response = await deleteMessageApi(toDelete.id);
      const updated = response.data?.message;
      setMessages((prev) =>
        prev.map((item) =>
          item.id === toDelete.id
            ? updated || { ...item, body: '', isDeleted: true, deletedAt: new Date().toISOString() }
            : item
        )
      );
      setToDelete(null);
      toast.success('Message deleted.');
    } catch (err) {
      toast.error(err.message || 'Could not delete message.');
    } finally {
      setDeleting(false);
    }
  };

  const typingNames = useMemo(
    () => Object.values(typingByUser).map((entry) => entry.name),
    [typingByUser]
  );

  const onlineSet = useMemo(
    () => new Set(onlineUsers.map((entry) => idOf(entry.id))),
    [onlineUsers]
  );

  const decoratedMessages = useMemo(() => {
    let lastDay = '';
    let prevSenderId = '';
    let prevTime = 0;

    return messages.map((msg) => {
      const senderId = idOf(msg.sender);
      const time = new Date(msg.createdAt || 0).getTime();
      const dayLabel = formatDayLabel(msg.createdAt);
      const showDayDivider = dayLabel && dayLabel !== lastDay;
      const isGrouped =
        !showDayDivider && senderId === prevSenderId && time - prevTime < GROUP_WINDOW_MS;

      lastDay = dayLabel;
      prevSenderId = senderId;
      prevTime = time;

      return { msg, dayLabel, showDayDivider, isGrouped };
    });
  }, [messages]);

  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex flex-col gap-2 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 space-y-0.5">
          <CardTitle className="flex items-center gap-2 text-lg">
            <MessageSquare className="h-4 w-4 shrink-0 text-primary" />
            <span className="truncate">Team Chat</span>
          </CardTitle>
          <CardDescription className="truncate">
            Private real-time channel for {team?.name || 'your team'}.
          </CardDescription>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ConnectionStatus />
          {!removedReason && (
            <Badge variant="secondary" className="gap-1.5 text-xs tabular-nums">
              <span
                className={cn(
                  'h-2 w-2 rounded-full',
                  onlineUsers.length > 0 ? 'bg-emerald-500' : 'bg-muted-foreground/50'
                )}
                aria-hidden="true"
              />
              {onlineUsers.length} online
            </Badge>
          )}
        </div>
      </CardHeader>

      <CardContent className="p-0">
        {removedReason ? (
          <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
            <Ban className="h-7 w-7 text-destructive" />
            <p className="text-sm font-medium text-foreground">Chat access removed</p>
            <p className="max-w-sm text-xs text-muted-foreground">{removedReason}</p>
          </div>
        ) : (
          <div className="relative flex flex-col">
            <div
              ref={listRef}
              onScroll={handleScroll}
              role="log"
              aria-live="polite"
              aria-label="Team chat messages"
              className="h-[min(56dvh,420px)] overflow-y-auto overscroll-contain px-3 py-3 sm:px-4"
            >
              {loading ? (
                <div className="space-y-3 py-2" aria-label="Loading chat messages">
                  {Array.from({ length: 4 }).map((_, index) => (
                    <div
                      key={index}
                      className={cn(
                        'flex gap-2.5',
                        index % 2 === 1 && 'flex-row-reverse'
                      )}
                    >
                      <div className="h-7 w-7 shrink-0 animate-pulse rounded-full bg-muted" />
                      <div className="h-11 w-2/3 max-w-[260px] animate-pulse rounded-lg bg-muted" />
                    </div>
                  ))}
                </div>
              ) : error ? (
                <div className="flex h-full flex-col items-center justify-center gap-3 px-4 text-center">
                  <AlertCircle className="h-6 w-6 text-destructive" />
                  <p className="text-sm text-muted-foreground">{error}</p>
                  <Button variant="outline" size="sm" onClick={loadInitialMessages}>
                    <RefreshCw className="h-3.5 w-3.5" />
                    Retry
                  </Button>
                </div>
              ) : (
                <>
                  {hasMore && (
                    <div className="mb-3 flex justify-center">
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={loadingOlder}
                        onClick={loadOlderMessages}
                        className="h-7 text-xs text-muted-foreground"
                      >
                        {loadingOlder ? (
                          <>
                            <Loader2 className="h-3 w-3 animate-spin" />
                            Loading earlier...
                          </>
                        ) : (
                          'Load older messages'
                        )}
                      </Button>
                    </div>
                  )}

                  {messages.length === 0 ? (
                    <div className="flex h-full flex-col items-center justify-center gap-2 px-4 text-center">
                      <MessageSquare className="h-7 w-7 text-muted-foreground/50" />
                      <p className="text-sm font-medium text-foreground">Start the conversation</p>
                      <p className="max-w-xs text-xs text-muted-foreground">
                        Share repo links, assign tasks, and coordinate your hackathon submission.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      {decoratedMessages.map(({ msg, dayLabel, showDayDivider, isGrouped }) => {
                        const sender = typeof msg.sender === 'object' ? msg.sender : null;
                        const senderId = idOf(msg.sender);
                        const isMine = senderId === idOf(user?.id);
                        const key = msg.id || msg.clientMessageId;
                        const isEditing = editingId && editingId === msg.id;
                        const editable = canEditMessage(msg, user?.id, nowMs);
                        const deletable = isMine && !msg.isDeleted && !msg.isOptimistic && !msg.failed;
                        const isSenderOnline = onlineSet.has(senderId);

                        return (
                          <div key={key}>
                            {showDayDivider && (
                              <div className="my-3 flex items-center gap-3">
                                <span className="h-px flex-1 bg-border" />
                                <span className="text-[11px] font-medium text-muted-foreground">
                                  {dayLabel}
                                </span>
                                <span className="h-px flex-1 bg-border" />
                              </div>
                            )}

                            <div
                              className={cn(
                                'animate-message-in group flex gap-2.5',
                                isMine ? 'flex-row-reverse' : 'flex-row',
                                isGrouped ? 'mt-0.5' : 'mt-3'
                              )}
                            >
                              {!isGrouped ? (
                                <div className="relative h-7 w-7 shrink-0">
                                  <Avatar
                                    src={sender?.avatar?.url}
                                    alt={sender?.name}
                                    fallback={getInitials(sender?.name)}
                                    className="h-7 w-7 text-[10px]"
                                  />
                                  {!isMine && isSenderOnline && (
                                    <span
                                      className="absolute right-0 bottom-0 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-card"
                                      title="Online"
                                    />
                                  )}
                                </div>
                              ) : (
                                <div className="w-7 shrink-0" aria-hidden="true" />
                              )}

                              <div
                                className={cn(
                                  'flex min-w-0 max-w-[82%] flex-col sm:max-w-[74%]',
                                  isMine ? 'items-end' : 'items-start'
                                )}
                              >
                                {!isGrouped && (
                                  <div
                                    className={cn(
                                      'mb-0.5 flex items-center gap-1.5 text-[11px] text-muted-foreground',
                                      isMine && 'flex-row-reverse'
                                    )}
                                  >
                                    <span className="truncate font-medium text-foreground">
                                      {isMine ? 'You' : sender?.name || 'Member'}
                                    </span>
                                    <span className="shrink-0 tabular-nums">
                                      {formatTime(msg.createdAt)}
                                    </span>
                                  </div>
                                )}

                                {isEditing ? (
                                  <form
                                    onSubmit={handleSaveEdit}
                                    className="w-full min-w-[200px] space-y-1.5 rounded-lg border border-border bg-background p-2"
                                  >
                                    <textarea
                                      value={editDraft}
                                      onChange={(e) => setEditDraft(e.target.value)}
                                      maxLength={1000}
                                      rows={2}
                                      autoFocus
                                      onKeyDown={(e) => {
                                        if (e.key === 'Escape') setEditingId('');
                                      }}
                                      aria-label="Edit message"
                                      className="w-full resize-none rounded border border-input bg-background px-2 py-1 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    />
                                    <div className="flex justify-end gap-1.5">
                                      <Button
                                        type="button"
                                        size="sm"
                                        variant="ghost"
                                        className="h-7 px-2 text-xs"
                                        onClick={() => setEditingId('')}
                                        disabled={savingEdit}
                                      >
                                        <X className="h-3 w-3" />
                                        Cancel
                                      </Button>
                                      <Button
                                        type="submit"
                                        size="sm"
                                        className="h-7 px-2 text-xs"
                                        disabled={savingEdit}
                                      >
                                        {savingEdit ? (
                                          <Loader2 className="h-3 w-3 animate-spin" />
                                        ) : (
                                          <Check className="h-3 w-3" />
                                        )}
                                        Save
                                      </Button>
                                    </div>
                                  </form>
                                ) : (
                                  <div
                                    className={cn(
                                      'flex items-start gap-1',
                                      isMine && 'flex-row-reverse'
                                    )}
                                  >
                                    <div
                                      className={cn(
                                        'min-w-0 rounded-lg border px-3 py-2 text-sm leading-snug',
                                        msg.isDeleted
                                          ? 'border-border bg-muted/50 italic text-muted-foreground'
                                          : msg.failed
                                            ? 'border-destructive/50 bg-destructive/10 text-foreground'
                                            : isMine
                                              ? 'border-primary bg-primary text-primary-foreground'
                                              : 'border-border bg-muted/40 text-foreground',
                                        msg.isOptimistic && 'opacity-75'
                                      )}
                                    >
                                      <p className="whitespace-pre-wrap break-words">
                                        {msg.isDeleted ? 'Message deleted' : msg.body}
                                      </p>
                                      <div
                                        className={cn(
                                          'mt-0.5 flex items-center justify-end gap-1.5 text-[10px]',
                                          isMine && !msg.isDeleted && !msg.failed
                                            ? 'text-primary-foreground/75'
                                            : 'text-muted-foreground'
                                        )}
                                      >
                                        {msg.editedAt && !msg.isDeleted && <span>edited</span>}
                                        {msg.isOptimistic && <span>Sending...</span>}
                                        {isGrouped && (
                                          <span className="tabular-nums">
                                            {formatTime(msg.createdAt)}
                                          </span>
                                        )}
                                      </div>
                                    </div>

                                    {(editable || deletable) && (
                                      <div className="flex shrink-0 items-center gap-0.5 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                                        {editable && (
                                          <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            className="h-6 w-6"
                                            aria-label="Edit message"
                                            onClick={() => startEdit(msg)}
                                          >
                                            <Pencil className="h-3 w-3" />
                                          </Button>
                                        )}
                                        {deletable && (
                                          <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            className="h-6 w-6 text-destructive hover:bg-destructive/10 hover:text-destructive"
                                            aria-label="Delete message"
                                            onClick={() => setToDelete(msg)}
                                          >
                                            <Trash2 className="h-3 w-3" />
                                          </Button>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                )}

                                {msg.failed && (
                                  <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-destructive">
                                    <span>{msg.errorMessage || 'Failed to send.'}</span>
                                    <button
                                      type="button"
                                      onClick={() => handleRetryMessage(msg)}
                                      className="inline-flex cursor-pointer items-center gap-1 font-medium hover:underline"
                                    >
                                      <RotateCcw className="h-3 w-3" />
                                      Retry
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDiscardFailed(msg.clientMessageId)}
                                      className="cursor-pointer text-muted-foreground hover:text-foreground hover:underline"
                                    >
                                      Dismiss
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </>
              )}
            </div>

            {!isNearBottom && (
              <div className="pointer-events-none absolute right-4 bottom-[96px] flex justify-end">
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => scrollToBottom('smooth')}
                  className="pointer-events-auto h-8 rounded-full border border-border shadow-md"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                  {unreadBelow > 0 ? `${unreadBelow} new` : 'Latest'}
                </Button>
              </div>
            )}

            <div className="h-5 px-4 text-[11px] text-muted-foreground" aria-live="polite">
              {typingNames.length > 0 && <span>{formatTypingText(typingNames)}</span>}
            </div>

            <form
              onSubmit={handleSend}
              className="sticky bottom-0 z-10 border-t border-border bg-card p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-4"
            >
              <div className="flex items-end gap-2">
                <textarea
                  value={draft}
                  onChange={handleDraftChange}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  placeholder="Write a message to your team..."
                  rows={1}
                  maxLength={1000}
                  aria-label="Message input"
                  className="max-h-28 min-h-10 flex-1 resize-none rounded-md border border-input bg-background px-3 py-2 text-base placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm"
                />
                <Button
                  type="submit"
                  size="icon"
                  disabled={!draft.trim()}
                  aria-label="Send message"
                  className="h-10 w-10 shrink-0"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
              <div className="mt-1 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                <span>
                  {composerError ? (
                    <span className="text-destructive">{composerError}</span>
                  ) : (
                    'Enter to send · Shift+Enter for new line'
                  )}
                </span>
                <span className="tabular-nums">{draft.length}/1000</span>
              </div>
            </form>
          </div>
        )}
      </CardContent>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete message?"
        description="This message will be replaced with 'Message deleted' for everyone in the team."
        confirmLabel="Delete"
        variant="destructive"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onClose={() => setToDelete(null)}
      />
    </Card>
  );
}
