import React, { useState } from "react";
import {
  BrowserRouter as Router,
  Route,
  Routes,
  Navigate,
  useNavigate,
} from "react-router-dom";
import { Grid, Paper } from "@mui/material";

import TopBar from "./components/TopBar";
import UserList from "./components/UserList";
import UserDetail from "./components/UserDetail";
import UserPhotos from "./components/UserPhotos";
import LoginRegister from "./components/LoginRegister";

function AppContent() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  });
  const [photoRefreshKey, setPhotoRefreshKey] = useState(0);

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    navigate(`/users/${user._id}`);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    navigate("/login-register");
  };

  const handlePhotoUploaded = () => {
    setPhotoRefreshKey((prev) => prev + 1);
    if (currentUser) {
      navigate(`/photos/${currentUser._id}`);
    }
  };

  return (
    <div>
      <TopBar
        currentUser={currentUser}
        onLogout={handleLogout}
        onPhotoUploaded={handlePhotoUploaded}
      />

      <Grid container spacing={2} sx={{ p: 2 }}>
        <Grid item sm={3} xs={12}>
          <Paper elevation={2}>
            <UserList currentUser={currentUser} />
          </Paper>
        </Grid>

        <Grid item sm={9} xs={12}>
          <Paper elevation={2} sx={{ p: 2, minHeight: "80vh" }}>
            <Routes>
              <Route
                path="/login-register"
                element={
                  currentUser ? (
                    <Navigate to={`/users/${currentUser._id}`} replace />
                  ) : (
                    <LoginRegister onLoginSuccess={handleLoginSuccess} />
                  )
                }
              />
              <Route
                path="/users/:userId"
                element={
                  currentUser ? (
                    <UserDetail />
                  ) : (
                    <Navigate to="/login-register" replace />
                  )
                }
              />
              <Route
                path="/photos/:userId"
                element={
                  currentUser ? (
                    <UserPhotos
                      currentUser={currentUser}
                      photoRefreshKey={photoRefreshKey}
                    />
                  ) : (
                    <Navigate to="/login-register" replace />
                  )
                }
              />
              <Route
                path="*"
                element={
                  currentUser ? (
                    <Navigate to={`/users/${currentUser._id}`} replace />
                  ) : (
                    <Navigate to="/login-register" replace />
                  )
                }
              />
            </Routes>
          </Paper>
        </Grid>
      </Grid>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;