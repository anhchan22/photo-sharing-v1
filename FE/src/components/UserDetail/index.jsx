import React from "react";
import { Link, useParams } from "react-router-dom";
import { Typography } from "@mui/material";

import { useModel } from "../../lib/fetchModelData";

function UserDetail() {
  const { userId } = useParams();
  const { data: user, error } = useModel("/user/" + userId);

  if (error || !user) {
    return <Typography>{error || "Loading user..."}</Typography>;
  }

  return (
    <div>
      <Typography variant="h5">
        {user.first_name} {user.last_name}
      </Typography>
      <p>Location: {user.location}</p>
      <p>Occupation: {user.occupation}</p>
      <p>Description: {user.description}</p>
      <Link to={`/photos/${user._id}`}>View photos</Link>
    </div>
  );
}

export default UserDetail;
