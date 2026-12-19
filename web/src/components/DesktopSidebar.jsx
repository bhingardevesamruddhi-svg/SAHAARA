import { NavLink } from 'react-router-dom';
import { BrandLogo } from './BrandLogo.jsx';
import { AvatarInitials } from './AvatarInitials.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export function DesktopSidebar({ role = 'caregiver', openAlertCount = 0 }) {
  const { user } = useAuth();

  const items =
    role === 'caregiver'
      ? [
          { to: '/caregiver', label: 'Family Overview', icon: 'diversity_1', end: true },
          { to: '/caregiver/alerts', label: 'Alerts', icon: 'notifications', badge: openAlertCount },
          { to: '/settings', label: 'Profile & Settings', icon: 'person' },
        ]
      : [
          { to: '/home', label: 'Home', icon: 'home', end: true },
          { to: '/check-in', label: 'Daily Check-in', icon: 'favorite' },
          { to: '/reminders', label: 'Daily Routine', icon: 'event_note' },
          { to: '/history', label: 'History', icon: 'calendar_month' },
          { to: '/caregivers', label: 'Family & Consent', icon: 'diversity_1' },
          { to: '/settings', label: 'Profile & Settings', icon: 'person' },
        ];

  return (
    <aside className="hidden lg:flex w-64 shrink-0 bg-surface-container border-r border-outline-variant p-lg flex-col justify-between sticky top-0 h-screen">
      <div className="flex flex-col gap-xl">
        <BrandLogo size="md" />

        <nav aria-label="Sidebar navigation" className="flex flex-col gap-xs">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `min-h-[48px] px-md rounded-xl font-label text-label-md inline-flex items-center justify-between transition-colors duration-state-change ${
                  isActive
                    ? 'bg-primary-container text-on-primary-container'
                    : 'text-on-surface-variant hover:bg-secondary hover:text-on-surface'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className="inline-flex items-center gap-sm">
                    <span className={`material-symbols-outlined text-[22px] ${isActive ? 'icon-filled' : ''}`}>
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </span>
                  {item.badge > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-error text-on-error font-label text-label-sm tabular-nums">
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      {user && (
        <div className="pt-md border-t border-outline-variant flex items-center gap-sm min-w-0">
          <AvatarInitials name={user.name} size="sm" tone={role === 'caregiver' ? 'primary' : 'accent'} />
          <div className="flex flex-col min-w-0">
            <span className="font-title text-title-md text-on-surface truncate">{user.name}</span>
            <span className="font-body text-body-sm text-on-surface-variant">
              {role === 'caregiver' ? 'Caregiver' : 'Older adult'}
            </span>
          </div>
        </div>
      )}
    </aside>
  );
}
