import React from "react";
import { Link, useParams } from "react-router-dom";
import { Typography } from "@mui/material";

import models from "../../modelData/models";

function formatDate(date) {
  return new Date(date.replace(" ", "T")).toLocaleString();
}

function UserPhotos() {
  const { userId } = useParams();
  const user = models.userModel(userId);
  const photos = models.photoOfUserModel(userId);

  if (!user) {
    return <Typography>User not found.</Typography>;
  }

  return (
    <div>
      <Typography variant="h5">Photos of {user.first_name} {user.last_name}</Typography>
      {photos.map((photo) => (
        <div key={photo._id}>
          <img
            src={require(`../../images/${photo.file_name}`)}
            alt={photo.file_name}
            style={{ maxWidth: "100%", marginTop: 16 }}
          />
          <p>Added: {formatDate(photo.date_time)}</p>
          <Typography variant="h6">Comments</Typography>
          {photo.comments && photo.comments.length > 0 ? (
            photo.comments.map((comment) => (
              <div key={comment._id}>
                <p>{formatDate(comment.date_time)}</p>
                <p>
                  <Link to={`/users/${comment.user._id}`}>
                    {comment.user.first_name} {comment.user.last_name}
                  </Link>
                  : {comment.comment}
                </p>
              </div>
            ))
          ) : (
            <p>No comments.</p>
          )}
          <hr />
        </div>
      ))}
      {photos.length === 0 && <p>This user has no photos.</p>}
    </div>
  );
}

export default UserPhotos;
