import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { API_URL } from "../../lib/fetchModelData";
import "./styles.css";

function UserList({ users, error }) {
  const [counts, setCounts] = useState(null);
  const [countsError, setCountsError] = useState("");

  useEffect(() => {
    async function loadCounts() {
      try {
        const token = localStorage.getItem("photo-sharing-token");
        const response = await fetch(API_URL + "/user/list/counts", {
          headers: {
            Authorization: "Bearer " + token,
          },
        });

        if (!response.ok) {
          throw new Error("Khong the tai so luong anh va binh luan");
        }

        const countData = await response.json();
        setCounts(countData);
      } catch (requestError) {
        setCountsError(requestError.message);
      }
    }

    loadCounts();
  }, []);

  return (
    <div>
      <h3>Users</h3>

      {error && <p>{error}</p>}
      {!users && !error && <p>Loading users...</p>}
      {users && countsError && <p>{countsError}</p>}

      <div>
        {users && users.map(function (user) {
          const name = user.first_name + " " + user.last_name;
          const photoCount = counts ? counts.photoCounts[user._id] || 0 : 0;
          const commentCount = counts ? counts.commentCounts[user._id] || 0 : 0;

          return (
            <div className="user-row" key={user._id}>
              <Link to={"/users/" + user._id}>{name}</Link>
              <div className="user-counts">
                <span className="count-bubble photo-count" title={photoCount + " photos"}>
                  {photoCount}
                </span>
                <Link
                  className="count-bubble comment-count"
                  to={"/comments/" + user._id}
                  aria-label={commentCount + " comments by " + name}
                >
                  {commentCount}
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default UserList;
