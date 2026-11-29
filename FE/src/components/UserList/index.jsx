import React from "react";
import { Chip, List, ListItem, ListItemButton, ListItemText, Typography } from "@mui/material";
import { Link } from "react-router-dom";

import { useModel } from "../../lib/fetchModelData";

function UserList({ users, error }) {
  const { data: counts, error: countsError } = useModel("/user/list/counts");

  return (
    <div>
      <Typography variant="h6">Users</Typography>
      {error && <Typography>{error}</Typography>}
      {!users && !error && <Typography>Loading users...</Typography>}
      {users && countsError && <Typography>Could not load counts.</Typography>}
      <List>
        {users?.map((user) => {
          const name = user.first_name + " " + user.last_name;
          const photoCount = counts?.photoCounts[user._id] || 0;
          const commentCount = counts?.commentCounts[user._id] || 0;
          return (
            <ListItem key={user._id} disablePadding divider sx={{ gap: 0.5 }}>
              <ListItemButton component={Link} to={"/users/" + user._id}>
                <ListItemText primary={name} />
              </ListItemButton>
              {counts && (
                <>
                  <Chip label={photoCount} title={photoCount + " photos"} color="success" size="small" />
                  <Chip
                    component={Link}
                    to={"/comments/" + user._id}
                    label={commentCount}
                    aria-label={commentCount + " comments by " + name}
                    color="error"
                    size="small"
                    clickable
                  />
                </>
              )}
            </ListItem>
          );
        })}
      </List>
    </div>
  );
}

export default UserList;
