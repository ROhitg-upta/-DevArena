import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { getUnreadCountApi } from '@/api/notification.api';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/context/ToastContext';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { isAuthenticated, isInitializing, refreshSession } = useAuth();
  const toast = useToast();

  const [socket, setSocket] = useState(null);
  const [connectionState, setConnectionState] = useState('disconnected');
  const [unreadCount, setUnreadCount] = useState(0);
  const [lastNotification, setLastNotification] = useState(null);
  const [reconnectTick, setReconnectTick] = useState(0);
  const refreshingRef = useRef(false);

  const syncUnreadCount = useCallback(async () => {
    if (!isAuthenticated) {
      setUnreadCount(0);
      return;
    }
    try {
      const response = await getUnreadCountApi();
      setUnreadCount(Number(response.data?.unreadCount || 0));
    } catch {
      // Non-fatal; will retry on reconnect or bell open
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isInitializing) return undefined;

    if (!isAuthenticated) {
      import('@/lib/socket').then(({ disconnectSocket }) => disconnectSocket()).catch(() => {});
      setSocket(null);
      setConnectionState('disconnected');
      setUnreadCount(0);
      setLastNotification(null);
      return undefined;
    }

    let cancelled = false;
    let instance = null;
    setConnectionState('connecting');
    syncUnreadCount();

    const handleConnect = () => {
      setConnectionState('online');
      setReconnectTick((prev) => prev + 1);
      syncUnreadCount();
    };

    const handleDisconnect = (reason) => {
      if (reason === 'io client disconnect') {
        setConnectionState('disconnected');
      } else {
        setConnectionState('reconnecting');
      }
    };

    const handleReconnectAttempt = () => {
      setConnectionState('reconnecting');
    };

    const handleConnectError = async (err) => {
      const code = err?.data?.code || '';
      if (
        (code === 'TOKEN_EXPIRED' || code === 'AUTH_REQUIRED' || code === 'TOKEN_INVALID') &&
        !refreshingRef.current
      ) {
        refreshingRef.current = true;
        setConnectionState('reconnecting');
        try {
          await refreshSession();
          instance?.connect();
        } catch {
          setConnectionState('disconnected');
        } finally {
          refreshingRef.current = false;
        }
      } else {
        setConnectionState('reconnecting');
      }
    };

    const handleNewNotification = ({ notification, unreadCount: nextCount } = {}) => {
      if (typeof nextCount === 'number') {
        setUnreadCount(nextCount);
      } else {
        setUnreadCount((prev) => prev + 1);
      }
      if (notification) {
        setLastNotification(notification);
        if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
          toast.info(notification.body || notification.title, notification.title);
        }
      }
    };

    const handleUnreadCount = ({ unreadCount: nextCount } = {}) => {
      if (typeof nextCount === 'number') {
        setUnreadCount(nextCount);
      }
    };

    import('@/lib/socket')
      .then(({ getSocket }) => {
        if (cancelled) return;
        instance = getSocket();
        setSocket(instance);
        setConnectionState(instance.connected ? 'online' : 'connecting');

        instance.on('connect', handleConnect);
        instance.on('disconnect', handleDisconnect);
        instance.io.on('reconnect_attempt', handleReconnectAttempt);
        instance.on('connect_error', handleConnectError);
        instance.on('notification:new', handleNewNotification);
        instance.on('notification:unread_count', handleUnreadCount);

        if (!instance.connected) {
          instance.connect();
        }
      })
      .catch(() => {
        if (!cancelled) setConnectionState('disconnected');
      });

    return () => {
      cancelled = true;
      if (instance) {
        instance.off('connect', handleConnect);
        instance.off('disconnect', handleDisconnect);
        instance.io.off('reconnect_attempt', handleReconnectAttempt);
        instance.off('connect_error', handleConnectError);
        instance.off('notification:new', handleNewNotification);
        instance.off('notification:unread_count', handleUnreadCount);
      }
    };
  }, [isAuthenticated, isInitializing, refreshSession, syncUnreadCount, toast]);

  const value = useMemo(
    () => ({
      socket,
      connectionState,
      isConnected: connectionState === 'online',
      unreadCount,
      setUnreadCount,
      lastNotification,
      reconnectTick,
      syncUnreadCount,
    }),
    [socket, connectionState, unreadCount, lastNotification, reconnectTick, syncUnreadCount]
  );

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}

export const useSocket = () => {
  const ctx = useContext(SocketContext);
  if (!ctx) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return ctx;
};
