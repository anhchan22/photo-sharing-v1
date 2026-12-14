import "./App.css";

import React, { useEffect, useState } from "react";
import { Grid, Paper, Typography } from "@mui/material";
import {
  BrowserRouter as Router,
  Navigate,
  Route,
  Routes,
  useNavigate,
} from "react-router-dom";

import TopBar from "./components/TopBar";
import LoginRegister from "./components/LoginRegister";
import UserDetail from "./components/UserDetail";
import UserList from "./components/UserList";
import UserPhotos from "./components/UserPhotos";
import UserComments from "./components/UserComments";
import { getToken, sendRequest, useModel } from "./lib/fetchModelData";

function AppLayout() {
  const [token, setToken] = useState(getToken());
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(Boolean(getToken()));
  const navigate = useNavigate();
  const { data: users, error } = useModel(token && currentUser ? "/user/list" : "");

  useEffect(() => {
    if (!token) {
      setAuthLoading(false);
      setCurrentUser(null);
      return;
    }

    sendRequest("/admin/me")
      .then((response) => response.json())
      .then((user) => setCurrentUser(user))
      .catch(() => {
        localStorage.removeItem("photo-sharing-token");
        setToken(null);
        setCurrentUser(null);
      })
      .finally(() => setAuthLoading(false));
  }, [token]);

  function login(loginToken, user) {
    localStorage.setItem("photo-sharing-token", loginToken);
    setToken(loginToken);
    setCurrentUser(user);
    navigate("/users/" + user._id);
  }

  async function logout() {
    try {
      await sendRequest("/admin/logout", { method: "POST" });
    } finally {
      localStorage.removeItem("photo-sharing-token");
      setToken(null);
      setCurrentUser(null);
      navigate("/");
    }
  }

  async function uploadPhoto(file) {
    const formData = new FormData();
    formData.append("photo", file);
    await sendRequest("/photos/new", { method: "POST", body: formData });
    window.location.assign("/photos/" + currentUser._id);
  }

  return (
    <>
      <TopBar currentUser={currentUser} users={users} onLogout={logout} onUpload={uploadPhoto} />
      <div className="main-topbar-buffer" />
      <Grid container spacing={2}>
        {authLoading ? (
          <Grid item xs={12}><Paper className="main-grid-item">Loading...</Paper></Grid>
        ) : !currentUser ? (
          <Grid item xs={12}>
            <Paper className="main-grid-item"><LoginRegister onLogin={login} /></Paper>
          </Grid>
        ) : (
          <>
            <Grid item xs={12} sm={3}>
              <Paper className="main-grid-item">
                <UserList users={users} error={error} />
              </Paper>
            </Grid>
            <Grid item xs={12} sm={9}>
              <Paper className="main-grid-item">
                <Routes>
                  <Route path="/" element={<Navigate to={`/users/${currentUser._id}`} replace />} />
                  <Route path="/users" element={<Typography>Choose a user from the list.</Typography>} />
                  <Route path="/users/:userId" element={<UserDetail />} />
                  <Route path="/photos/:userId" element={<UserPhotos currentUser={currentUser} users={users} />} />
                  <Route path="/comments/:userId" element={<UserComments users={users} />} />
                  <Route path="*" element={<Navigate to={`/users/${currentUser._id}`} replace />} />
                </Routes>
              </Paper>
            </Grid>
          </>
        )}
      </Grid>
    </>
  );
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="*" element={<AppLayout />} />
      </Routes>
    </Router>
  );
}

export default App;
