import React, { useRef } from "react";
import { AppBar, Button, Toolbar, Typography } from "@mui/material";
import { useLocation } from "react-router-dom";

import "./styles.css";

function TopBar({ currentUser, users, onLogout, onUpload }) {
  const location = useLocation();
  const fileInput = useRef(null);
  const pathParts = location.pathname.split("/");
  const viewedUser = users?.find((user) => user._id === pathParts[2]);
  let pageTitle = "";
  if (viewedUser && pathParts[1] === "users") {
    pageTitle = `${viewedUser.first_name} ${viewedUser.last_name}`;
  }
  if (viewedUser && pathParts[1] === "photos") {
    pageTitle = `Photos of ${viewedUser.first_name} ${viewedUser.last_name}`;
  }

  return (
    <AppBar className="topbar-appBar" position="absolute">
      <Toolbar>
        <Typography variant="h6" color="inherit" sx={{ flexGrow: 1 }}>
          {currentUser ? `Hi ${currentUser.first_name}` : "Please Login"}
        </Typography>
        <Typography variant="h6" color="inherit" sx={{ mr: 2 }}>
          {pageTitle || "Photo Sharing"}
        </Typography>
        {currentUser && (
          <>
            <input
              ref={fileInput}
              type="file"
              accept="image/*"
              hidden
              onChange={async (event) => {
                const file = event.target.files[0];
                if (file) {
                  try {
                    await onUpload(file);
                  } catch (error) {
                    window.alert(error.message);
                  }
                  event.target.value = "";
                }
              }}
            />
            <Button color="inherit" onClick={() => fileInput.current.click()}>Add Photo</Button>
            <Button color="inherit" onClick={onLogout}>Logout</Button>
          </>
        )}
      </Toolbar>
    </AppBar>
  );
}

export default TopBar;
