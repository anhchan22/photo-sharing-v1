const express = require("express");
const path = require("path");
const app = express();
const cors = require("cors");
const dbConnect = require("./db/dbConnect");
const UserRouter = require("./routes/UserRouter");
const PhotoRouter = require("./routes/PhotoRouter");

app.use(cors());
app.use(express.json());
app.use("/user", UserRouter);
app.use("/photosOfUser", PhotoRouter);
app.use("/images", express.static(path.join(__dirname, "images")));

app.get("/", (request, response) => {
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
