import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Check, CheckCheck, AlertTriangle, AlertCircle, Trophy, FileText } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';

function formatRelativeTime(iso) {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 60) return `${Math.max(1, mins)}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export default function NotificationDropdown() {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const navigate = useNavigate();
  const {
    notifications,
    unreadNotificationsCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useFinance();

  useEffect(() => {
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const getIcon = (type) => {
    if (type === 'danger') return <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />;
    if (type === 'warning') return <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />;
    if (type === 'success') return <Trophy className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />;
    return <FileText className="w-4 h-4 text-slate-600 dark:text-slate-400 shrink-0" />;
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Open notifications"
        aria-expanded={open}
        className="relative p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
      >
        <Bell className="w-5 h-5" />
        {unreadNotificationsCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-red-600 text-white text-[11px] font-semibold tabular-nums">
            {unreadNotificationsCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl z-40 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Notifications
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {unreadNotificationsCount} unread
              </p>
            </div>
            {unreadNotificationsCount > 0 && (
              <button
                type="button"
                onClick={markAllNotificationsRead}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>Mark all read</span>
              </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
            {notifications.length === 0 ? (
              <div className="py-10 px-4 text-center text-sm text-slate-500 dark:text-slate-400">
                You are all caught up. No alerts at the moment.
              </div>
            ) : (
              notifications.map((note) => (
                <div
                  key={note.id}
                  className={`p-4 transition-colors ${
                    note.read
                      ? 'bg-white dark:bg-slate-900'
                      : 'bg-slate-50/90 dark:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5">{getIcon(note.type)}</div>
                    <div
                      className="flex-1 min-w-0 cursor-pointer"
                      onClick={() => {
                        markNotificationRead(note.id);
                        if (note.link) {
                          navigate(note.link);
                          setOpen(false);
                        }
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                          {note.title}
                        </p>
                        <span className="text-xs text-slate-400 whitespace-nowrap shrink-0">
                          {formatRelativeTime(note.timestamp)}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {note.message}
                      </p>
                    </div>
                  </div>
                  <div className="mt-2.5 flex items-center justify-end gap-3">
                    {!note.read && (
                      <button
                        type="button"
                        onClick={() => markNotificationRead(note.id)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 cursor-pointer"
                      >
                        <Check className="w-3 h-3" />
                        <span>Mark read</span>
                      </button>
                    )}

                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
