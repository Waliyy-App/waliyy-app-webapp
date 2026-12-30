
import React, { useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { ErrorBoundary } from 'react-error-boundary';

import Register from './pages/Register';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Explore from './pages/Explore';

import LikePage from './pages/LikePage';
import MatchPage from './pages/MatchPage';
import SettingsPage from './pages/SettingsPage';
import PricingPage from './pages/PricingPage';
import { Filters } from './pages/Filters';
import ProfileDetails from './components/profile/ProfileDetails';
import SuitorProfile from './components/profile/SuitorProfile';
import GeneralProfile from './components/profile/GeneralProfile';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import ForgotPassword from './pages/ForgotPassword';
import ProfileSetupForm from './pages/ProfileSetupForm';
import LandingPage from './pages/LandingPage';
import AboutLandingPage from './pages/AboutLandingPage';
import ProtectedRoute from './route/ProtectedRoute';
import UnProtectedRoute from './route/UnProtectedRoute';
import ResetPassword from './pages/ResetPassword';
import VerifyOtp from './pages/VerifyOtp';
import SplashScreen from './screens/SplashScreen';
import VerifyEmailScreen from './screens/VerifyEmailScreen';
import { useResetScrollPosition } from './utils.js';
import NetworkError from './screens/NetworkError';
import NoPage from './screens/404Page';
import UserList from './screens/UserList';
import { useAuthContext } from './context/AuthContext.js';
import PaymentConfirmation from './pages/PaymentConfirmation.js';
import ResourcePage from './pages/ResourcePage.js';
import Blogpage from './pages/Blogpage.js';
import BlogPostPage from './pages/BlogPostPage';
import Terms from './pages/Terms.js';
import PrivacyPolicy from './pages/PrivacyPolicy.js';
import DeleteAccount from './pages/DeleteAccount.js';
import ChildSafetyStandards from './pages/ChildSafetyStandards.js';
import ContactPage from './pages/ContactPage.js';
import MaintenanceNotice from './common/MaintananceNotice.js';
import ProfileRequired from './pages/ProfileRequired.js';
import VerificationSuccess from './pages/VerificationSuccess.js';
import SelectPlanType from './pages/SelectPlanType.js';
import AdminProtectedRoute from './route/AdminProtectedRoute';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminMatches from './pages/admin/AdminMatches';
import AdminSubscribers from './pages/admin/AdminSubscribers';
import AdminPromoSubscribers from './pages/admin/AdminPromoSubscribers';
import AdminNotifications from './pages/admin/AdminNotifications';
import NotificationsPage from './pages/NotificationsPage';
import NotificationDetailPage from './pages/NotificationDetailPage';
import { logDailyVisit } from './services/adminService';
import AccountGenderRepair from './components/AccountGenderRepair';
const MAINTENANCE_MODE = false;

export const AppLayout = ({ children }) => {
  useResetScrollPosition();
  return <div>{children}</div>;
};

function App() {
  const theme = createTheme({
    typography: {
      fontFamily: 'Nunito, san-serif',
    },
    palette: {
      secondary: {
        main: '#BA9FFE',
      },
    },
  });

  const navigate = useNavigate();
  const location = useLocation();
  const { activePlan } = useAuthContext();

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    const lastVisit = localStorage.getItem('last_visit_date');

    if (lastVisit !== today) {
      logDailyVisit()
        .then(() => {
          localStorage.setItem('last_visit_date', today);
        })
        .catch(() => {});
    }
  }, [location.pathname]);

  if (MAINTENANCE_MODE) {
    return (
      <ThemeProvider theme={theme}>
        <MaintenanceNotice />
      </ThemeProvider>
    );
  }

  return (
    <ErrorBoundary
      FallbackComponent={NetworkError}
      onReset={() => navigate('/dashboard')}
    >
      <ThemeProvider theme={theme}>
        <ToastContainer
          position="bottom-right"
          autoClose={4000}
          newestOnTop
          closeOnClick
          pauseOnHover
          theme="colored"
        />
        <AppLayout>
          <AccountGenderRepair />
          <Routes>
            <Route exact path="/" element={<LandingPage />} />
            <Route exact path="/about" element={<AboutLandingPage />} />
            <Route exact path="/resources" element={<ResourcePage />} />
            <Route exact path="/blog" element={<Blogpage />} />
            <Route exact path="/terms" element={<Terms />} />
            <Route exact path="/privacy" element={<PrivacyPolicy />} />
            <Route exact path="/delete-account" element={<DeleteAccount />} />
            <Route exact path="/child-safety" element={<ChildSafetyStandards />} />
            <Route exact path="/contact" element={<ContactPage />} />
            {/* <Route exact path="/notice" element={<MaintenanceNotice />} />  */}
            <Route path="/blog/:slug" element={<BlogPostPage />} />
            <Route exact path="*" element={<NoPage />} />
            <Route exact path="/profile-required" element={<ProfileRequired />} />
            <Route exact path="/verification-success" element={<VerificationSuccess />} />


            <Route element={<UnProtectedRoute />}>
              <Route exact path="/sign-up" element={<Register />} />
              <Route exact path="/login" element={<Login />} />
              <Route
                exact
                path="/forgot-password"
                element={<ForgotPassword />}
              />

              <Route exact path="/reset-password" element={<ResetPassword />} />
              <Route
                exact
                path="/verify-email"
                element={<VerifyEmailScreen />}
              />
              <Route exact path="/verify-otp" element={<VerifyOtp />} />
            </Route>

            <Route element={<ProtectedRoute />}>
              <Route exact path="/dashboard" element={<Dashboard />} />
              <Route exact path="/explore" element={<Explore />} />
              <Route
                exact
                path="/likes"
                element={activePlan ? <LikePage /> : <SelectPlanType />}
              />
              <Route
                exact
                path="/match"
                element={activePlan ? <MatchPage /> : <SelectPlanType />}
              />
              <Route exact path="/settings" element={<SettingsPage />} />
              <Route exact path="/notifications/:id" element={<NotificationDetailPage />} />
              <Route exact path="/notifications" element={<NotificationsPage />} />
              <Route exact path="/pricing" element={<PricingPage />} />
              <Route exact path="/select-plan" element={<SelectPlanType />} />
              <Route
                exact
                path="/confirm-payment"
                element={<PaymentConfirmation />}
              />
              <Route exact path="/get-started" element={<ProfileSetupForm />} />
              <Route exact path="/select-child" element={<UserList />} />
              <Route exact path="/filter" element={<Filters />} />
              <Route exact path="/profile/:id" element={<ProfileDetails />} />
              <Route
                exact
                path="/recommended/:id"
                element={<SuitorProfile />}
              />
              <Route exact path="/explore/:id" element={<GeneralProfile />} />
              <Route
                exact
                path="/login-successful"
                element={<SplashScreen />}
              />
            </Route>

            {/* Admin Routes — ADMIN role required */}
            <Route element={<AdminProtectedRoute />}>
              <Route exact path="/admin" element={<AdminDashboard />} />
              <Route exact path="/admin/users" element={<AdminUsers />} />
              <Route exact path="/admin/matches" element={<AdminMatches />} />
              <Route exact path="/admin/notifications" element={<AdminNotifications />} />
              <Route exact path="/admin/subscriptions" element={<AdminSubscribers />} />
              <Route exact path="/admin/promo-subscribers" element={<AdminPromoSubscribers />} />
            </Route>
          </Routes>
        </AppLayout>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
