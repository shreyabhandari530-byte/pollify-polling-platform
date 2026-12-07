import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { UserProvider } from './context/UserContext';
import { ToastProvider } from './context/ToastContext';
import ToastContainer from './components/ToastContainer';
import Layout from './components/Layout';
import LandingPage from './pages/LandingPage';
import DashboardPage from './pages/DashboardPage';
import ExplorePollsPage from './pages/ExplorePollsPage';
import CreatePollPage from './pages/CreatePollPage';
import PollDetailsPage from './pages/PollDetailsPage';
import MyPollsPage from './pages/MyPollsPage';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  return (
    <UserProvider>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route
              path="/dashboard"
              element={
                <Layout>
                  <DashboardPage />
                </Layout>
              }
            />
            <Route
              path="/explore"
              element={
                <Layout>
                  <ExplorePollsPage />
                </Layout>
              }
            />
            <Route
              path="/create"
              element={
                <Layout>
                  <CreatePollPage />
                </Layout>
              }
            />
            <Route
              path="/polls/:id"
              element={
                <Layout>
                  <PollDetailsPage />
                </Layout>
              }
            />
            <Route
              path="/my-polls"
              element={
                <Layout>
                  <MyPollsPage />
                </Layout>
              }
            />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
          <ToastContainer />
        </BrowserRouter>
      </ToastProvider>
    </UserProvider>
  );
}
