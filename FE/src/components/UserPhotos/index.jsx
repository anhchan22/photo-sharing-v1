import React, { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";

import { API_URL, getImageUrl } from "../../lib/fetchModelData";

function formatDate(date) {
  return new Date(date).toLocaleString();
}

async function fetchPhotos(userId) {
  const token = localStorage.getItem("photo-sharing-token");
  const response = await fetch(`${API_URL}/photosOfUser/${userId}`, {
    headers: {
      Authorization: "Bearer " + token,
    },
  });

  if (!response.ok) {
    throw new Error("Khong the tai anh");
  }

  return response.json();
}

function UserPhotos({ users = [] }) {
  const { userId } = useParams();
  const { hash } = useLocation();
  const [photos, setPhotos] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  let user = null;
  for (const item of users) {
    if (item._id === userId) {
      user = item;
    }
  }

  useEffect(() => {
    async function loadPhotos() {
      try {
        const photoList = await fetchPhotos(userId);
        setPhotos(photoList);
        setError("");
      } catch (requestError) {
        setError(requestError.message);
      }
    }

    loadPhotos();
  }, [userId]);

  useEffect(() => {
    if (photos && hash) {
      const photoElement = document.getElementById(hash.slice(1));
      if (photoElement) {
        photoElement.scrollIntoView();
      }
    }
  }, [photos, hash]);

  async function addComment(event, photo) {
    event.preventDefault();
    setMessage("");
    const form = event.currentTarget;
    const commentText = form.elements.comment.value;

    try {
      const token = localStorage.getItem("photo-sharing-token");
      const response = await fetch(`${API_URL}/commentsOfPhoto/${photo._id}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify({ comment: commentText }),
      });

      if (!response.ok) {
        throw new Error(await response.text());
      }

      const photoList = await fetchPhotos(userId);
      setPhotos(photoList);
      form.reset();
    } catch (requestError) {
      setMessage(requestError.message);
    }
  }

  if (error) {
    return <p>{error}</p>;
  }

  if (!photos) {
    return <p>Loading photos...</p>;
  }

  return (
    <div>
      <h2>
        {user ? "Photos of " + user.first_name + " " + user.last_name : "Photos"}
      </h2>

      {message && <p>{message}</p>}

      {photos.map(function (photo) {
        return (
          <div key={photo._id} id={"photo-" + photo._id}>
            <img
              src={getImageUrl(photo.file_name)}
              alt={photo.file_name}
              style={{ maxWidth: "100%", marginTop: "16px" }}
            />

            <p>Added: {formatDate(photo.date_time)}</p>
            <h3>Comments</h3>

            {photo.comments.length === 0 && <p>No comments.</p>}

            {photo.comments.map(function (comment) {
              return (
                <div key={comment._id}>
                  <p>{formatDate(comment.date_time)}</p>
                  <p>
                    <Link to={"/users/" + comment.user._id}>
                      {comment.user.first_name} {comment.user.last_name}
                    </Link>
                    : {comment.comment}
                  </p>
                </div>
              );
            })}

            <form onSubmit={function (event) { addComment(event, photo); }}>
              <input
                aria-label="Write a comment"
                name="comment"
                required
              />
              <button type="submit">Add comment</button>
            </form>

            <hr />
          </div>
        );
      })}

      {photos.length === 0 && <p>This user has no photos.</p>}
    </div>
  );
}

export default UserPhotos;
