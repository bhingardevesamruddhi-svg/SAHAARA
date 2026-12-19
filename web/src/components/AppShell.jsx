import { DesktopSidebar } from './DesktopSidebar.jsx';
import { BottomNav } from './BottomNav.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export function AppShell({ children, openAlertCount = 0, maxWidth = 'max-w-[1440px]' }) {
  const { user } = useAuth();
  const role = user?.role || 'older_adult';

  return (
    <div className={`min-h-screen w-full ${maxWidth} mx-auto flex bg-surface`}>
      <DesktopSidebar role={role} openAlertCount={openAlertCount} />
      <div className="flex-1 min-w-0 flex flex-col pb-[88px] lg:pb-0">
        {children}
      </div>
      <BottomNav role={role} openAlertCount={openAlertCount} />
    </div>
  );
}
