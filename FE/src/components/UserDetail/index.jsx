import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { API_URL } from "../../lib/fetchModelData";

function UserDetail() {
  const { userId } = useParams();
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadUser() {
      try {
        const token = localStorage.getItem("photo-sharing-token");
        const response = await fetch(API_URL + "/user/" + userId, {
          headers: {
            Authorization: "Bearer " + token,
          },
        });

        if (!response.ok) {
          throw new Error("Khong the tai thong tin nguoi dung");
        }

        const userData = await response.json();
        setUser(userData);
        setError("");
      } catch (requestError) {
        setError(requestError.message);
      }
    }

    loadUser();
  }, [userId]);

  if (error) {
    return <p>{error}</p>;
  }

  if (!user) {
    return <p>Loading user...</p>;
  }

  return (
    <div>
      <h2>{user.first_name} {user.last_name}</h2>
      <p>Location: {user.location}</p>
      <p>Occupation: {user.occupation}</p>
      <p>Description: {user.description}</p>
      <Link to={"/photos/" + user._id}>View photos</Link>
    </div>
  );
}

export default UserDetail;
