import "./App.css";

import React from "react";
import { Grid, Paper } from "@mui/material";
import {
  BrowserRouter as Router,
  Navigate,
  Outlet,
  Route,
  Routes,
} from "react-router-dom";

import TopBar from "./components/TopBar";
import UserDetail from "./components/UserDetail";
import UserList from "./components/UserList";
import UserPhotos from "./components/UserPhotos";
import UserComments from "./components/UserComments";
import { useModel } from "./lib/fetchModelData";

function AppLayout() {
  const { data: users, error } = useModel("/user/list");

  return (
    <>
      <TopBar users={users} />
      <div className="main-topbar-buffer" />
      <Grid container spacing={2}>
        <Grid item xs={12} sm={3}>
          <Paper className="main-grid-item">
            <UserList users={users} error={error} />
          </Paper>
        </Grid>
        <Grid item xs={12} sm={9}>
          <Paper className="main-grid-item">
            <Outlet context={users} />
          </Paper>
        </Grid>
      </Grid>
    </>
  );
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<AppLayout />}>
          <Route index element={<Navigate to="/users" replace />} />
          <Route path="users" element={<p>Choose a user from the list.</p>} />
          <Route path="users/:userId" element={<UserDetail />} />
          <Route path="photos/:userId" element={<UserPhotos />} />
          <Route path="comments/:userId" element={<UserComments />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
