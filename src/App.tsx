import { lazy, Suspense } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { RouteTransitionProvider } from '@/components/layout/RouteTransition'
import { CreatorGuard } from '@/components/creator/CreatorGuard'
import { CreatorDashboardLayout } from '@/components/creator/CreatorDashboardLayout'

const HomePage = lazy(() => import('./pages/HomePage'))
const MemePage = lazy(() => import('./pages/MemePage'))
const WhaleMonitoringPage = lazy(() => import('./pages/WhaleMonitoringPage'))
const OnchainDataPage = lazy(() => import('./pages/OnchainDataPage'))
const FlashNewsPage = lazy(() => import('./pages/FlashNewsPage'))
const CommunitySquarePage = lazy(() => import('./pages/CommunitySquarePage'))
const ArticleEditorPage = lazy(() => import('./pages/ArticleEditorPage'))
const ArticleDetailPage = lazy(() => import('./pages/ArticleDetailPage'))
const KolViewsPage = lazy(() => import('./pages/KolViewsPage'))
const KolProfilePage = lazy(() => import('./pages/KolProfilePage'))
const DeepReportPage = lazy(() => import('./pages/DeepReportPage'))
const SubscriptionPage = lazy(() => import('./pages/SubscriptionPage'))
const SubscriptionCheckoutPage = lazy(() => import('./pages/SubscriptionCheckoutPage'))
const NotificationsPage = lazy(() => import('./pages/NotificationsPage'))
const AccountProfilePage = lazy(() => import('./pages/AccountProfilePage'))
const AuthPage = lazy(() => import('./pages/AuthPage'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))
const ComingSoonPage = lazy(() => import('./pages/ComingSoonPage'))
const CreatorHubPage = lazy(() => import('./pages/CreatorHubPage'))
const CreatorApplyPage = lazy(() => import('./pages/creator/CreatorApplyPage'))
const CreatorDashboardOverview = lazy(() => import('./pages/creator/CreatorDashboardOverview'))
const CreatorContentManagement = lazy(() => import('./pages/creator/CreatorContentManagement'))
const CreatorAnalyticsPage = lazy(() => import('./pages/creator/CreatorAnalyticsPage'))
const CreatorSubscribersPage = lazy(() => import('./pages/creator/CreatorSubscribersPage'))
const CreatorSettingsPage = lazy(() => import('./pages/creator/CreatorSettingsPage'))

function RouteChunkFallback() {
  return (
    <div
      className="flex min-h-screen items-center justify-center bg-background"
      role="status"
      aria-busy="true"
      aria-label="Loading"
    >
      <span className="h-9 w-9 animate-spin rounded-full border-2 border-primary/30 border-t-primary" />
    </div>
  )
}

function App() {
  return (
    <Router>
      <RouteTransitionProvider>
        <Suspense fallback={<RouteChunkFallback />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/kol" element={<KolViewsPage />} />
            <Route path="/kol/profile/:id" element={<KolProfilePage />} />
            <Route path="/community" element={<CommunitySquarePage />} />
            <Route path="/articles/new" element={<ArticleEditorPage />} />
            <Route path="/articles/:id/edit" element={<ArticleEditorPage />} />
            <Route path="/articles/:id" element={<ArticleDetailPage />} />
            <Route path="/flash" element={<FlashNewsPage />} />
            <Route path="/meme" element={<MemePage />} />
            <Route path="/whale" element={<WhaleMonitoringPage />} />
            <Route path="/onchain" element={<OnchainDataPage />} />
            <Route path="/deep-report" element={<DeepReportPage />} />
            <Route path="/subscribe" element={<SubscriptionPage />} />
            <Route path="/checkout" element={<SubscriptionCheckoutPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/account" element={<AccountProfilePage />} />
            <Route path="/creator" element={<CreatorHubPage />} />
            <Route path="/creator/apply" element={<CreatorApplyPage />} />
            <Route element={<CreatorGuard />}>
              <Route element={<CreatorDashboardLayout />}>
                <Route path="/creator/dashboard" element={<CreatorDashboardOverview />} />
                <Route path="/creator/dashboard/content" element={<CreatorContentManagement />} />
                <Route path="/creator/dashboard/analytics" element={<CreatorAnalyticsPage />} />
                <Route path="/creator/dashboard/subscribers" element={<CreatorSubscribersPage />} />
                <Route path="/creator/dashboard/settings" element={<CreatorSettingsPage />} />
              </Route>
            </Route>
            <Route path="/login" element={<AuthPage />} />
            <Route path="/coming-soon" element={<ComingSoonPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </RouteTransitionProvider>
    </Router>
  )
}

export default App
