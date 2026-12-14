import React, { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { Typography } from "@mui/material";

import { getImageUrl, sendRequest, useModel } from "../../lib/fetchModelData";

function formatDate(date) {
  return new Date(date).toLocaleString();
}

function UserPhotos({ currentUser, users }) {
  const { userId } = useParams();
  const { hash } = useLocation();
  const user = users?.find((item) => item._id === userId);
  const { data: photos, error } = useModel("/photosOfUser/" + userId);
  const [visiblePhotos, setVisiblePhotos] = useState(null);
  const [newComments, setNewComments] = useState({});
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (photos) setVisiblePhotos(photos);
  }, [photos]);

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
      {message && <p role="status">{message}</p>}
      {visiblePhotos?.map((photo) => (
        <div key={photo._id} id={"photo-" + photo._id}>
          <img
            src={getImageUrl(photo.file_name)}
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
          <form onSubmit={async (event) => {
            event.preventDefault();
            const commentText = newComments[photo._id] || "";
            try {
              const response = await sendRequest("/commentsOfPhoto/" + photo._id, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ comment: commentText }),
              });
              const savedComment = await response.json();
              const comment = {
                ...savedComment,
                user: { _id: currentUser._id, first_name: currentUser.first_name, last_name: currentUser.last_name },
              };
              setVisiblePhotos(visiblePhotos.map((item) => item._id === photo._id
                ? { ...item, comments: [...item.comments, comment] }
                : item));
              setNewComments({ ...newComments, [photo._id]: "" });
              setMessage("");
            } catch (requestError) {
              setMessage(requestError.message);
            }
          }}>
            <input
              aria-label="Write a comment"
              value={newComments[photo._id] || ""}
              onChange={(event) => setNewComments({ ...newComments, [photo._id]: event.target.value })}
            />
            <button type="submit">Add comment</button>
          </form>
          <hr />
        </div>
      ))}
      {photos.length === 0 && <p>This user has no photos.</p>}
    </div>
  );
}

export default UserPhotos;
