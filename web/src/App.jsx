import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { PrefsProvider } from './context/PrefsContext.jsx';
import { PublicOnly, RequireAuth } from './components/RouteGuards.jsx';
import { WelcomePage } from './pages/WelcomePage.jsx';
import { LanguageSelectionPage } from './pages/LanguageSelectionPage.jsx';
import { RoleSelectionPage } from './pages/RoleSelectionPage.jsx';
import { AuthPage } from './pages/AuthPage.jsx';
import { PersonalisationPage } from './pages/PersonalisationPage.jsx';
import { ElderlyHomePage } from './pages/elderly/ElderlyHomePage.jsx';
import { DailyCheckinPage } from './pages/elderly/DailyCheckinPage.jsx';
import { CheckinSuccessPage } from './pages/elderly/CheckinSuccessPage.jsx';
import { RemindersPage } from './pages/elderly/RemindersPage.jsx';
import { AddReminderPage } from './pages/elderly/AddReminderPage.jsx';
import { HistoryPage } from './pages/elderly/HistoryPage.jsx';
import { CaregiverConnectionPage } from './pages/elderly/CaregiverConnectionPage.jsx';
import { CaregiverDashboardPage } from './pages/caregiver/CaregiverDashboardPage.jsx';
import { CaregiverAlertsPage } from './pages/caregiver/CaregiverAlertsPage.jsx';
import { ProfileSettingsPage } from './pages/shared/ProfileSettingsPage.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <PrefsProvider>
        <AuthProvider>
          <Routes>
            {/* Public onboarding & auth */}
            <Route element={<PublicOnly />}>
              <Route path="/" element={<WelcomePage />} />
              <Route path="/onboarding/language" element={<LanguageSelectionPage />} />
              <Route path="/onboarding/role" element={<RoleSelectionPage />} />
              <Route path="/auth" element={<AuthPage />} />
            </Route>

            {/* Older adult journey */}
            <Route element={<RequireAuth role="older_adult" />}>
              <Route path="/onboarding/personalise" element={<PersonalisationPage />} />
              <Route path="/home" element={<ElderlyHomePage />} />
              <Route path="/check-in" element={<DailyCheckinPage />} />
              <Route path="/check-in/success" element={<CheckinSuccessPage />} />
              <Route path="/reminders" element={<RemindersPage />} />
              <Route path="/reminders/new" element={<AddReminderPage />} />
              <Route path="/history" element={<HistoryPage />} />
              <Route path="/caregivers" element={<CaregiverConnectionPage />} />
            </Route>

            {/* Caregiver journey */}
            <Route element={<RequireAuth role="caregiver" />}>
              <Route path="/caregiver" element={<CaregiverDashboardPage />} />
              <Route path="/caregiver/alerts" element={<CaregiverAlertsPage />} />
            </Route>

            {/* Shared authenticated settings */}
            <Route element={<RequireAuth />}>
              <Route path="/settings" element={<ProfileSettingsPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </PrefsProvider>
    </BrowserRouter>
  );
}
