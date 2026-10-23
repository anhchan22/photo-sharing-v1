import React from "react";
import { AppBar, Toolbar, Typography } from "@mui/material";
import { useLocation } from "react-router-dom";

import models from "../../modelData/models";
import "./styles.css";

function TopBar() {
  const location = useLocation();
  const pathParts = location.pathname.split("/");
  const userId = pathParts[2];
  const user = userId ? models.userModel(userId) : null;

  let pageTitle = "";
  if (user && pathParts[1] === "users") {
    pageTitle = `${user.first_name} ${user.last_name}`;
  } else if (user && pathParts[1] === "photos") {
    pageTitle = `Photos of ${user.first_name} ${user.last_name}`;
  }

  return (
    <AppBar className="topbar-appBar" position="absolute">
      <Toolbar>
        <Typography variant="h6" color="inherit" sx={{ flexGrow: 1 }}>
          Anh Tran
        </Typography>
        <Typography variant="h6" color="inherit">
          {pageTitle}
        </Typography>
      </Toolbar>
    </AppBar>
  );
}

export default TopBar;
