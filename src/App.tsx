import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { RouteTransitionProvider } from '@/components/layout/RouteTransition';
import HomePage from './pages/HomePage';
import MemePage from './pages/MemePage';
import WhaleMonitoringPage from './pages/WhaleMonitoringPage';
import OnchainDataPage from './pages/OnchainDataPage';
import FlashNewsPage from './pages/FlashNewsPage';
import CommunitySquarePage from './pages/CommunitySquarePage';
import ArticleEditorPage from './pages/ArticleEditorPage';
import ArticleDetailPage from './pages/ArticleDetailPage';
import KolViewsPage from './pages/KolViewsPage';
import KolProfilePage from './pages/KolProfilePage';
import DeepReportPage from './pages/DeepReportPage';
import SubscriptionPage from './pages/SubscriptionPage';
import SubscriptionCheckoutPage from './pages/SubscriptionCheckoutPage';
import NotificationsPage from './pages/NotificationsPage';
import StubNavPage from './pages/StubNavPage';
import AuthPage from './pages/AuthPage';

function App() {
  return (
    <Router>
      <RouteTransitionProvider>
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
          <Route path="/account" element={<StubNavPage />} />
          <Route path="/creator" element={<StubNavPage />} />
          <Route path="/login" element={<AuthPage />} />
        </Routes>
      </RouteTransitionProvider>
    </Router>
  );
}

export default App;
