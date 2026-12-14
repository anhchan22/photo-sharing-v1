const express = require("express");
const path = require("path");
const app = express();
const cors = require("cors");
const dbConnect = require("./db/dbConnect");
const UserRouter = require("./routes/UserRouter");
const PhotoRouter = require("./routes/PhotoRouter");
const AuthRouter = require("./routes/AuthRouter");
const CommentRouter = require("./routes/CommentRouter");
const verifyToken = require("./middleware/verifyToken");

if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = "photo-sharing-project-secret";
}

app.use(cors());
app.use(express.json());
app.use("/admin", AuthRouter);
app.use("/user", UserRouter);
app.use("/photos", PhotoRouter);
app.use("/photosOfUser", PhotoRouter);
app.use("/commentsOfPhoto", CommentRouter);
app.use("/images", verifyToken, express.static(path.join(__dirname, "images")));

app.get("/", verifyToken, (request, response) => {
  response.send({ message: "Hello from photo-sharing app API!" });
});

dbConnect()
  .then(() => {
    app.listen(8081, () => console.log("Server listening on port 8081"));
  })
  .catch((error) => {
    console.error("Unable to start the server:", error.name, error.code || "");
    process.exitCode = 1;
  });
