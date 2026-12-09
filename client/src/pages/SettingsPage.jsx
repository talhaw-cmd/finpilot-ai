import avatarImg from '../assets/images/avatar_advisor.jpg';

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useFinance } from '../context/FinanceContext';
import { CURRENCIES } from '../utils/formatters';


export default function SettingsPage() {
  const { user, updateProfile, toggleTheme, logout } = useAuth();
  const { currency, setCurrency, addToast } = useFinance();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [city, setCity] = useState(user?.city || '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);

  const [notifications, setNotifications] = useState(
    user?.notifications || {
      budgetAlerts: true,
      goalMilestones: true,
      monthlyDigest: true,
      unusualSpending: true,
    }
  );


  const isDark = (user?.theme || 'light') === 'dark';

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!fullName.trim()) return;
    setSavingProfile(true);
    setProfileSaved(false);
    try {
      await updateProfile({
        fullName: fullName.trim(),
        city: city.trim(),
      });
      setProfileSaved(true);
      addToast('Profile details updated.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleToggleNotificationPref = async (key) => {
    const next = { ...notifications, [key]: !notifications[key] };
    setNotifications(next);
    await updateProfile({ notifications: next });
    addToast('Notification preferences saved.');
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Settings & Profile
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Manage personal details, currency format, interface theme, and alert preferences.
        </p>
      </div>

      {/* Profile Details */}
      <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-6">
        <div className="flex items-center gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
          <img
            src={avatarImg}
            alt={user?.fullName || 'Profile avatar'}
            className="w-14 h-14 rounded-full object-cover border border-slate-200 dark:border-slate-700"
          />
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              {user?.fullName}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {user?.email} · {user?.role || 'Member'}
            </p>
          </div>
        </div>

        <form onSubmit={handleProfileSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="set-name"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Full Name
              </label>
              <input
                id="set-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>



            <div>
              <label
                htmlFor="set-city"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
              >
                City
              </label>
              <input
                id="set-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Islamabad, Pakistan"
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <div className="text-xs text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
              {profileSaved && (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Saved</span>
                </>
              )}
            </div>
            <button
              type="submit"
              disabled={savingProfile}
              className="px-4 py-2 text-sm font-semibold rounded-lg bg-[#0B1528] text-white hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
            >
              {savingProfile ? 'Saving...' : 'Save Personal Details'}
            </button>
          </div>
        </form>
      </section>

      {/* Currency & Appearance */}
      <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-6">
        <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
          Preferences
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label
              htmlFor="set-currency"
              className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
            >
              Display Currency
            </label>
            <select
              id="set-currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
            >
              {Object.values(CURRENCIES).map((cur) => (
                <option key={cur.code} value={cur.code}>
                  {cur.label}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              Default is PKR (Rs.). Amounts convert across all charts and tables.
            </p>
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
              Interface Theme
            </span>
            <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => {
                  if (isDark) toggleTheme();
                }}
                className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  !isDark
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Light Mode
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!isDark) toggleTheme();
                }}
                className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  isDark
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Dark Mode
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Notification Preferences */}
      <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
          Notification Preferences
        </h2>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {[
            {
              key: 'budgetAlerts',
              title: 'Budget Threshold Alerts',
              desc: 'Notify when spending reaches 80% or exceeds 100% of a monthly category cap.',
            },
            {
              key: 'goalMilestones',
              title: 'Savings Goal Milestones',
              desc: 'Celebrate and alert when a savings target hits 100% completion.',
            },
            {
              key: 'unusualSpending',
              title: 'Unusual Spending Observations',
              desc: 'Highlight abnormal spikes compared to your trailing monthly average.',
            },
            {
              key: 'monthlyDigest',
              title: 'Monthly Financial Digest',
              desc: 'Receive a monthly alert when comparative statement reports are ready.',
            },
          ].map((item) => (
            <div
              key={item.key}
              className="py-3.5 flex items-center justify-between gap-4"
            >
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-white">
                  {item.title}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {item.desc}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={Boolean(notifications[item.key])}
                onClick={() => handleToggleNotificationPref(item.key)}
                className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors cursor-pointer ${
                  notifications[item.key]
                    ? 'bg-emerald-600'
                    : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                    notifications[item.key] ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Account Actions */}
      <section className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Account & Data
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Manage your live account session.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-red-600 text-white hover:bg-red-700 whitespace-nowrap cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </section>


    </div>
  );
}
