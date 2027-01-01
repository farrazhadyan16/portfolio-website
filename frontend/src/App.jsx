import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider, ProtectedRoute } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Home from './pages/Home';
import NotFound from './pages/NotFound';

// The admin panel is loaded only when it is opened, so visitors never download it.
const AdminLayout = lazy(() => import('./layouts/AdminLayout'));
const Login = lazy(() => import('./pages/admin/Login'));
const Dashboard = lazy(() => import('./pages/admin/Dashboard'));
const EditBio = lazy(() => import('./pages/admin/EditBio'));
const ManageSkills = lazy(() => import('./pages/admin/ManageSkills'));
const ManageProjects = lazy(() => import('./pages/admin/ManageProjects'));
const ManageExperiences = lazy(() => import('./pages/admin/ManageExperiences'));
const EditContact = lazy(() => import('./pages/admin/EditContact'));
const Messages = lazy(() => import('./pages/admin/Messages'));

export default function App() {
  return (
    <ThemeProvider>
    <BrowserRouter>
      <AuthProvider>
        <Suspense fallback={null}>
        <Routes>
          {/* Public */}
          <Route path="/" element={<Home />} />
          
          {/* Admin Auth */}
          <Route path="/admin/login" element={<Login />} />
          
          {/* Admin Protected */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="bio" element={<EditBio />} />
            <Route path="skills" element={<ManageSkills />} />
            <Route path="projects" element={<ManageProjects />} />
            <Route path="experiences" element={<ManageExperiences />} />
            <Route path="contact" element={<EditContact />} />
            <Route path="messages" element={<Messages />} />
          </Route>

          {/* 404 Catch-all — harus paling bawah */}
          <Route path="*" element={<NotFound />} />
        </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
    </ThemeProvider>
  );
}
