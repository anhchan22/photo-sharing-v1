import React from "react";
import { List, ListItemButton, ListItemText, Typography } from "@mui/material";
import { Link, useOutletContext, useParams } from "react-router-dom";

import { API_URL, useModel } from "../../lib/fetchModelData";

function UserComments() {
  const { userId } = useParams();
  const users = useOutletContext();
  const user = users?.find((item) => item._id === userId);
  const { data: comments, error } = useModel("/user/" + userId + "/comments");

  if (error || !comments) {
    return <Typography>{error || "Loading comments..."}</Typography>;
  }

  return (
    <div>
      <Typography variant="h5">
        {user ? "Comments by " + user.first_name + " " + user.last_name : "Comments"}
      </Typography>
      {comments.length === 0 && <p>This user has not written any comments.</p>}
      <List>
        {comments.map((comment) => (
          <ListItemButton
            key={comment._id}
            component={Link}
            to={"/photos/" + comment.user_id + "#photo-" + comment.photo_id}
            sx={{ gap: 2 }}
          >
            <img
              src={API_URL + "/images/" + encodeURIComponent(comment.file_name)}
              alt=""
              width="72"
              height="54"
              style={{ objectFit: "cover" }}
            />
            <ListItemText primary={comment.comment} />
          </ListItemButton>
        ))}
      </List>
    </div>
  );
}

export default UserComments;
