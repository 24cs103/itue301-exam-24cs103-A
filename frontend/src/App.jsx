import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { ParcelProvider } from './context/ParcelContext';
import BookParcelPage from './pages/BookParcelPage';
import LoginPage from './pages/LoginPage';
import MyParcelsPage from './pages/MyParcelsPage';
import './App.css';

const AgentPanel = lazy(() => import('./components/AgentPanel'));

function AgentLoadingFallback() {
  return (
    <div className="card loading-panel" role="status" aria-live="polite">
      <div className="spinner" aria-hidden="true" />
      <span>Loading agent tools…</span>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ParcelProvider>
          <div className="app-shell">
            <NavBar />
            <main className="main-content">
              <Routes>
                <Route path="/" element={<LoginPage />} />

                <Route
                  path="/book"
                  element={
                    <ProtectedRoute>
                      <BookParcelPage />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/my-parcels"
                  element={
                    <ProtectedRoute>
                      <MyParcelsPage />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/agent"
                  element={
                    <ProtectedRoute requiredRole="agent">
                      <Suspense fallback={<AgentLoadingFallback />}>
                        <AgentPanel />
                      </Suspense>
                    </ProtectedRoute>
                  }
                />

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
          </div>
        </ParcelProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
