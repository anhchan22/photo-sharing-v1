import React from "react";
import { Link, useParams } from "react-router-dom";
import { Typography } from "@mui/material";

import models from "../../modelData/models";

function UserDetail() {
  const { userId } = useParams();
  const user = models.userModel(userId);

  if (!user) {
    return <Typography>User not found.</Typography>;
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
