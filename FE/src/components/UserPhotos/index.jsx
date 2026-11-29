import React, { useEffect } from "react";
import { Link, useLocation, useOutletContext, useParams } from "react-router-dom";
import { Typography } from "@mui/material";

import { API_URL, useModel } from "../../lib/fetchModelData";

function formatDate(date) {
  return new Date(date).toLocaleString();
}

function UserPhotos() {
  const { userId } = useParams();
  const { hash } = useLocation();
  const users = useOutletContext();
  const user = users?.find((item) => item._id === userId);
  const { data: photos, error } = useModel("/photosOfUser/" + userId);

  useEffect(() => {
    if (photos && hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView();
    }
  }, [photos, hash]);

  if (error || !photos) {
    return <Typography>{error || "Loading photos..."}</Typography>;
  }

  return (
    <div>
      <Typography variant="h5">
        {user ? "Photos of " + user.first_name + " " + user.last_name : "Photos"}
      </Typography>
      {photos.map((photo) => (
        <div key={photo._id} id={"photo-" + photo._id}>
          <img
            src={API_URL + "/images/" + encodeURIComponent(photo.file_name)}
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
                  {comment.user ? (
                    <Link to={"/users/" + comment.user._id}>
                      {comment.user.first_name} {comment.user.last_name}
                    </Link>
                  ) : "Unknown user"}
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
