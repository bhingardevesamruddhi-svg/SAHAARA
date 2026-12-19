import { NavLink } from 'react-router-dom';

export function BottomNav({ role = 'older_adult', openAlertCount = 0 }) {
  const items =
    role === 'caregiver'
      ? [
          { to: '/caregiver', label: 'Home', icon: 'home', end: true },
          { to: '/caregiver/alerts', label: 'Alerts', icon: 'notifications', badge: openAlertCount },
          { to: '/settings', label: 'Profile', icon: 'person' },
        ]
      : [
          { to: '/home', label: 'Home', icon: 'home', end: true },
          { to: '/reminders', label: 'Routine', icon: 'event_note' },
          { to: '/history', label: 'History', icon: 'calendar_month' },
          { to: '/settings', label: 'Profile', icon: 'person' },
        ];

  const gridCols = items.length === 3 ? 'grid-cols-3' : 'grid-cols-4';

  return (
    <nav
      aria-label="Primary"
      className={`lg:hidden fixed bottom-0 left-0 right-0 bg-surface-container border-t border-outline-variant px-xs py-2xs grid ${gridCols} z-20`}
    >
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            `relative min-h-[56px] flex flex-col items-center justify-center gap-2xs font-label text-label-sm transition-colors duration-state-change ${
              isActive ? 'text-primary' : 'text-on-surface-variant hover:text-on-surface'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <span className="relative inline-flex">
                <span className={`material-symbols-outlined text-[24px] ${isActive ? 'icon-filled' : ''}`}>
                  {item.icon}
                </span>
                {item.badge > 0 && (
                  <span
                    aria-label={`${item.badge} open alerts`}
                    className="absolute -top-1 -right-2 min-w-[18px] h-[18px] px-1 rounded-full bg-error text-on-error text-[11px] font-semibold inline-flex items-center justify-center tabular-nums"
                  >
                    {item.badge > 9 ? '9+' : item.badge}
                  </span>
                )}
              </span>
              <span>{item.label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
