import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import Layout from "../components/Layout";
import Navbar from "../components/Navbar";
import Login from "../pages/Login";
import Register from "../pages/Register";
import ResetPassword from "../pages/ResetPassword";
import Admin from "../pages/Admin";
import Dashboard from "../pages/Dashboard";
import Courses from "../pages/Courses";
import CourseContentPage from "../pages/CourseContentPage"; // ← Add this import
import LessonDetails from "../pages/LessonDetails";
import Profile from "../pages/Profile";
import { authState } from "../data/dummyUser";
import { useState, useEffect } from "react";
import { useContext } from "react";
import { AuthContext } from "../data/AuthContext";

export const ProtectedRoute = ({ children }) => {
  const { user, loading, verifyUser } = useContext(AuthContext);
  const location = useLocation();

  // Always verify on first mount and when location changes
  const [verifying, setVerifying] = useState(true);
  useEffect(() => {
    let mounted = true;
    (async () => {
      setVerifying(true);
      try {
        await verifyUser();
      } finally {
        if (mounted) setVerifying(false);
      }
    })();
    return () => { mounted = false; };
  }, [location.pathname]);

  if (loading || verifying) return <p>Loading...</p>;
  return user ? children : <Navigate to="/login" />;
};

export const PublicRoute = ({ children }) => {
  const { user, loading, verifyUser } = useContext(AuthContext);
  const location = useLocation();

  const [verifying, setVerifying] = useState(true);
  useEffect(() => {
    let mounted = true;
    (async () => {
      setVerifying(true);
      try {
        await verifyUser();
      } finally {
        if (mounted) setVerifying(false);
      }
    })();
    return () => { mounted = false; };
  }, [location.pathname]);

  if (loading || verifying) return <p>Loading...</p>;
  return !user ? children : <Navigate to="/dashboard" />;
};

// export const ProtectedRoute = ({ children }) => {
//   const [loading, setLoading] = useState(true);
//   const [verified, setVerified] = useState(false);

//   useEffect(() => {
//     const checkAuth = async () => {
//       const result = await authState.verify();
//       setVerified(result.success);
//       setLoading(false);
//     };
//     checkAuth();
//   }, []);

//   if (loading) return <p>Loading...</p>;

//   return verified ? children : <Navigate to="/login" />;
// };

// export const PublicRoute = ({ children }) => {
//   const [loading, setLoading] = useState(true);
//   const [verified, setVerified] = useState(false);

//   useEffect(() => {
//     const checkAuth = async () => {
//       const result = await authState.verify();
//       setVerified(result.success);
//       setLoading(false);
//     };
//     checkAuth();
//   }, []);

//   if (loading) return <p>Loading...</p>;

//   return !verified ? children : <Navigate to="/dashboard" />;
// };

const RootRedirect = () => {
  const { user, loading } = useContext(AuthContext);
  if (loading) return <p>Loading...</p>;
  return <Navigate to={user ? "/dashboard" : "/login"} />;
};

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route
        path="/login"
        element={
          <PublicRoute>
            <>
              <Navbar />
              <Login />
            </>
          </PublicRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicRoute>
            <>
              <Navbar />
              <Register />
            </>
          </PublicRoute>
        }
      />
      <Route
        path="/reset-password"
        element={
          <PublicRoute>
            <>
              <Navbar />
              <ResetPassword />
            </>
          </PublicRoute>
        }
      />
      <Route
        path="/admin"
        element={<Admin />}
      />

      {/* Protected Routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Layout>
              <Dashboard />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/courses"
        element={
          <ProtectedRoute>
            <Layout>
              <Courses />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/course/:courseId/lesson/:lessonId"
        element={
          <ProtectedRoute>
            <Layout>
              <LessonDetails />
            </Layout>
          </ProtectedRoute>
        }
      />
      {/* New Route for Course Video Content */}
      <Route
        path="/course/:courseId/learn"
        element={
          <ProtectedRoute>
            <CourseContentPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Layout>
              <Profile />
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* Defaults - route unauthenticated users to login */}
      <Route path="/" element={<RootRedirect />} />
      <Route path="*" element={<RootRedirect />} />
    </Routes>
  );
};

export default AppRoutes;
