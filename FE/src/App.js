import "./App.css";

import React, { useEffect, useState } from "react";
import { Typography } from "@mui/material";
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
import { API_URL, getToken } from "./lib/fetchModelData";

function AppLayout() {
  const [token, setToken] = useState(getToken());
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(Boolean(getToken()));
  const [users, setUsers] = useState([]);
  const [usersError, setUsersError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    async function checkLogin() {
      if (!token) {
        setAuthLoading(false);
        setCurrentUser(null);
        return;
      }

      try {
        const response = await fetch(API_URL + "/admin/me", {
          headers: {
            Authorization: "Bearer " + token,
          },
        });

        if (!response.ok) {
          throw new Error("Token khong hop le");
        }

        const user = await response.json();
        setCurrentUser(user);
      } catch {
        localStorage.removeItem("photo-sharing-token");
        setToken(null);
        setCurrentUser(null);
      }

      setAuthLoading(false);
    }

    checkLogin();
  }, [token]);

  useEffect(() => {
    async function loadUsers() {
      if (!token || !currentUser) {
        setUsers([]);
        return;
      }

      try {
        const response = await fetch(API_URL + "/user/list", {
          headers: {
            Authorization: "Bearer " + token,
          },
        });

        if (!response.ok) {
          throw new Error("Khong the tai danh sach nguoi dung");
        }

        const userList = await response.json();
        setUsers(userList);
        setUsersError("");
      } catch (error) {
        setUsersError(error.message);
      }
    }

    loadUsers();
  }, [token, currentUser]);

  function login(loginToken, user) {
    localStorage.setItem("photo-sharing-token", loginToken);
    setToken(loginToken);
    setCurrentUser(user);
    navigate("/users/" + user._id);
  }

  async function logout() {
    await fetch(API_URL + "/admin/logout", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + token,
      },
    });

    localStorage.removeItem("photo-sharing-token");
    setToken(null);
    setCurrentUser(null);
    navigate("/");
  }

  async function uploadPhoto(file) {
    const formData = new FormData();
    formData.append("photo", file);
    const response = await fetch(API_URL + "/photos/new", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + token,
      },
      body: formData,
    });

    if (!response.ok) {
      throw new Error(await response.text());
    }

    window.location.assign("/photos/" + currentUser._id);
  }

  return (
    <>
      <TopBar currentUser={currentUser} users={users} onLogout={logout} onUpload={uploadPhoto} />
      <div className="main-topbar-buffer" />
      <div>
        {authLoading && (
          <div>Loading...</div>
        )}

        {!authLoading && !currentUser && (
          <div>
            <LoginRegister onLogin={login} />
          </div>
        )}

        {!authLoading && currentUser && (
          <div className="main-content-layout">
            <div className="user-list-column">
              <UserList users={users} error={usersError} />
            </div>
            <div className="page-content-column">
              <Routes>
                <Route
                  path="/"
                  element={<Navigate to={`/users/${currentUser._id}`} replace />}
                />
                <Route
                  path="/users"
                  element={<Typography>Choose a user from the list.</Typography>}
                />
                <Route path="/users/:userId" element={<UserDetail />} />
                <Route
                  path="/photos/:userId"
                  element={<UserPhotos users={users} />}
                />
                <Route
                  path="/comments/:userId"
                  element={<UserComments users={users} />}
                />
                <Route
                  path="*"
                  element={<Navigate to={`/users/${currentUser._id}`} replace />}
                />
              </Routes>
            </div>
          </div>
        )}
      </div>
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
