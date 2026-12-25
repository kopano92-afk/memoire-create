import { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Navigate, Routes, Route, useLocation } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import ComingSoon from './components/ComingSoon';
import useUserRole from './hooks/useUserRole';
import CustomerChatWidget from './components/CustomerChatWidget';
import ChunkErrorBoundary from './components/ChunkErrorBoundary';
import BookLoader from './components/BookLoader';
import { isPractice } from './utils/practice';

// ---------------------------------------------------------
// SYNCHRONOUS IMPORTS
// Keep these synchronous so the initial load is instant
// ---------------------------------------------------------
import LandingPage from './pages/LandingPage';
import DigitalDownload from './pages/DigitalDownload';

// ---------------------------------------------------------
// LAZY IMPORTS
// These are split into separate bundles and only loaded when visited
// ---------------------------------------------------------
const Auth = lazy(() => import('./pages/Auth'));
const ResetPassword = lazy(() => import('./components/ResetPassword'));
const CustomerDashboard = lazy(() => import('./pages/CustomerDashboard'));
const CustomerDrafts = lazy(() => import('./pages/CustomerDrafts'));
const TemplateSelection = lazy(() => import('./pages/TemplateSelection')); 
const OrderSummary = lazy(() => import('./pages/OrderSummary'));
const OrderConfirmation = lazy(() => import('./pages/OrderConfirmation'));
const Personalisation = lazy(() => import('./pages/Personalisation'));
const Faq = lazy(() => import('./pages/Faq'));
const TermsPage = lazy(() => import('./pages/TermsPage'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy')); // ── ADDED PRIVACY POLICY ──
const PrintedGallery = lazy(() => import('./pages/PrintedGallery'));
const WriteReview = lazy(() => import('./pages/WriteReview'));
const JoinMagazine = lazy(() => import('./pages/JoinMagazine'));

// Admin Lazy Imports
const AdminTemplatesList = lazy(() => import('./pages/admin/AdminTemplatesList'));
const TemplateBuilder = lazy(() => import('./pages/admin/TemplateBuilder'));
const AdminPanel = lazy(() => import('./pages/admin/AdminPanel'));
const AdminPrintView = lazy(() => import('./pages/admin/AdminPrintView'));
const AdminTemplateDefaults = lazy(() => import('./pages/admin/AdminTemplateDefaults'));
const AdminAvailability = lazy(() => import('./pages/admin/AdminAvailability'));
const AdminPromoCodes = lazy(() => import('./pages/admin/AdminPromoCodes'));
const AdminStaffActivity = lazy(() => import('./pages/admin/AdminStaffActivity'));
const AdminCostSettings = lazy(() => import('./pages/admin/AdminCostSettings'));
const AdminBookkeeping = lazy(() => import('./pages/admin/AdminBookkeeping'));
const AdminSupport = lazy(() => import('./pages/admin/AdminSupport'));
const AdminSupportAnalytics = lazy(() => import('./pages/admin/AdminSupportAnalytics'));
const AdminStaffManagement = lazy(() => import('./pages/admin/AdminStaffManagement'));
const AdminPricing = lazy(() => import('./pages/admin/AdminPricing'));
const AdminReviews = lazy(() => import('./pages/admin/AdminReviews'));
const AdminHomepage = lazy(() => import('./pages/admin/AdminHomepage'));
const AdminWebsite = lazy(() => import('./pages/admin/AdminWebsite'));
const AdminGallery = lazy(() => import('./pages/admin/AdminGallery'));

// Legal, Waitlist & Migration Imports
const AdminLegal = lazy(() => import('./pages/admin/AdminLegal'));
const AdminWaitlist = lazy(() => import('./pages/admin/AdminWaitlist'));


// Generic role-gated route. `allow` receives { isOwner, canOrders, canTemplates }.
function RoleRoute({ children, allow }) {
  const perms = useUserRole();
  
  if (perms.loading) {
    return <div style={{ padding: 40 }}>Checking access…</div>;
  }
  
  if (!allow(perms)) {
    return <div style={{ padding: 40 }}>You don't have access to this page.</div>;
  }
  
  return children;
}

// Shown while a page is downloading.
const RouteLoader = () => (
  <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
    <BookLoader text="Opening" />
  </div>
);

// `npm run practice` has no login page: you are already signed in, so go
// straight on. The live site always shows the real sign-in page.
function SkipSignIn() {
  const from = useLocation().state?.from;
  return <Navigate to={from?.pathname || '/templates'} state={from?.state} replace />;
}

export default function App() {
  // 1. MASTER SWITCH: VITE_IS_LIVE=false in the .env file closes the site.
  // Without the setting the site is open, so a missing line can't take it down.
  const isLive = import.meta.env.VITE_IS_LIVE !== 'false';

  // 2. If the site is NOT live, ONLY render the Coming Soon page
  if (!isLive) {
    return <Router><ComingSoon /></Router>;
  }

  // 3. If the site IS live, render the actual app routing normally
  return (
    <Router>
      {/* GLOBAL WIDGETS */}
      <CustomerChatWidget />
      
      {/* Suspense catches the lazy-loaded components while their JS chunks download */}
      <ChunkErrorBoundary>
        <Suspense fallback={<RouteLoader />}>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/auth" element={isPractice ? <SkipSignIn /> : <Auth />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/privacy" element={<PrivacyPolicy />} /> {/* ── ADDED PRIVACY POLICY ── */}
            <Route path="/gallery" element={<PrintedGallery />} />
            <Route path="/join/:token" element={<JoinMagazine />} />
            
            {/* Core Flow Routes */}
            <Route path="/templates" element={<TemplateSelection />} />

            {/* Personalise now requires an account */}
            <Route path="/personalise" element={<ProtectedRoute><Personalisation /></ProtectedRoute>} />
            <Route path="/review" element={<ProtectedRoute><WriteReview /></ProtectedRoute>} />

            <Route path="/checkout" element={<OrderSummary />} />
            <Route path="/confirmation" element={<OrderConfirmation />} />
            <Route path="/digital/:orderId" element={<DigitalDownload />} />
            <Route path="/faq" element={<Faq />} />

            {/* Admin Routes - Order Access (owner, orders, or support) */}
            <Route path="/admin/print/:orderId" element={<RoleRoute allow={(p) => p.canOrders}><AdminPrintView /></RoleRoute>} />
            <Route path="/admin" element={<RoleRoute allow={(p) => p.canOrders}><AdminPanel /></RoleRoute>} />
            <Route path="/admin/support" element={<RoleRoute allow={(p) => p.canOrders}><AdminSupport /></RoleRoute>} />
            <Route path="/admin/support/analytics" element={<RoleRoute allow={(p) => p.canOrders}><AdminSupportAnalytics /></RoleRoute>} /> 

            {/* Admin Routes - Template Access (owner or templates) */}
            <Route path="/admin/templates" element={<RoleRoute allow={(p) => p.canTemplates}><AdminTemplatesList /></RoleRoute>} />
            <Route path="/admin/templates/:templateId" element={<RoleRoute allow={(p) => p.canTemplates}><TemplateBuilder /></RoleRoute>} />
            <Route path="/admin/defaults" element={<RoleRoute allow={(p) => p.canTemplates}><AdminTemplateDefaults /></RoleRoute>} />
            <Route path="/admin/homepage" element={<RoleRoute allow={(p) => p.canTemplates}><AdminHomepage /></RoleRoute>} />
            <Route path="/admin/website" element={<RoleRoute allow={(p) => p.canTemplates}><AdminWebsite /></RoleRoute>} />
            <Route path="/admin/availability" element={<RoleRoute allow={(p) => p.canTemplates || p.canOrders}><AdminAvailability /></RoleRoute>} />
            
            {/* Admin Routes - Owner Only */}
            <Route path="/admin/costs" element={<RoleRoute allow={(p) => p.isOwner}><AdminCostSettings /></RoleRoute>} />
            <Route path="/admin/pricing" element={<RoleRoute allow={(p) => p.isOwner}><AdminPricing /></RoleRoute>} />
            <Route path="/admin/bookkeeping" element={<RoleRoute allow={(p) => p.isOwner}><AdminBookkeeping /></RoleRoute>} />
            <Route path="/admin/team" element={<RoleRoute allow={(p) => p.isOwner}><AdminStaffManagement /></RoleRoute>} />
            <Route path="/admin/promo-codes" element={<RoleRoute allow={(p) => p.isOwner}><AdminPromoCodes /></RoleRoute>} />
            <Route path="/admin/activity" element={<RoleRoute allow={(p) => p.isOwner}><AdminStaffActivity /></RoleRoute>} />
            <Route path="/admin/legal" element={<RoleRoute allow={(p) => p.isOwner}><AdminLegal /></RoleRoute>} />
            <Route path="/admin/waitlist" element={<RoleRoute allow={(p) => p.isOwner}><AdminWaitlist /></RoleRoute>} />
            <Route path="/admin/reviews" element={<RoleRoute allow={(p) => p.isOwner}><AdminReviews /></RoleRoute>} />
            <Route path="/admin/gallery" element={<RoleRoute allow={(p) => p.isOwner}><AdminGallery /></RoleRoute>} />
            
            
            
            {/* Protected Dashboard Route */}
            <Route path="/dashboard" element={<ProtectedRoute><CustomerDashboard /></ProtectedRoute>} />
            <Route path="/drafts" element={<ProtectedRoute><CustomerDrafts /></ProtectedRoute>} />

            {/* Fallback route for unknown URLs (404) */}
            <Route path="*" element={<LandingPage />} />
          </Routes>
        </Suspense>
      </ChunkErrorBoundary>
    </Router>
  );
}