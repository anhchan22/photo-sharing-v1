import React from "react";
import { useLocation } from "react-router-dom";

import "./styles.css";

function TopBar({ currentUser, users, onLogout, onUpload }) {
  const location = useLocation();
  const pathParts = location.pathname.split("/");
  let viewedUser = null;

  for (const user of users || []) {
    if (user._id === pathParts[2]) {
      viewedUser = user;
    }
  }

  let pageTitle = "Photo Sharing";

  if (viewedUser && pathParts[1] === "users") {
    pageTitle = viewedUser.first_name + " " + viewedUser.last_name;
  }

  if (viewedUser && pathParts[1] === "photos") {
    pageTitle = "Photos of " + viewedUser.first_name + " " + viewedUser.last_name;
  }

  async function selectPhoto(event) {
    const file = event.target.files[0];

    if (!file) {
      return;
    }

    try {
      await onUpload(file);
    } catch (error) {
      window.alert(error.message);
    }

    event.target.value = "";
  }

  return (
    <div className="topbar">
      <span className="topbar-greeting">
        {currentUser ? "Hi " + currentUser.first_name : "Please Login"}
      </span>

      <div className="topbar-actions">
        <span className="topbar-title">{pageTitle}</span>
        {currentUser && (
          <>
            <label className="add-photo-button">
              Add Photo
              <input type="file" accept="image/*" onChange={selectPhoto} />
            </label>
            <button onClick={onLogout}>Logout</button>
          </>
        )}
      </div>
    </div>
  );
}

export default TopBar;
