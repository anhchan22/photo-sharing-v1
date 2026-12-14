const mongoose = require("mongoose");
const dbConnect = require("./dbConnect");

const models = require("../modelData/models.js");

const User = require("../db/userModel.js");
const Photo = require("../db/photoModel.js");
const SchemaInfo = require("../db/schemaInfo.js");

async function dbLoad() {
  await dbConnect();

  await User.deleteMany({});
  await Photo.deleteMany({});
  await SchemaInfo.deleteMany({});

  const userModels = models.userListModel();
  const mapFakeId2RealId = {};
  for (let i = 0; i < userModels.length; i += 1) {
    const user = userModels[i];
    const savedUser = await User.create({
      login_name: `user${i + 1}`,
      password: "password",
      first_name: user.first_name,
      last_name: user.last_name,
      location: user.location,
      description: user.description,
      occupation: user.occupation,
    });
    mapFakeId2RealId[user._id] = savedUser._id;
  }

  const photoModels = userModels.flatMap((user) => models.photoOfUserModel(user._id));
  for (const photo of photoModels) {
    await Photo.create({
      file_name: photo.file_name,
      date_time: photo.date_time,
      user_id: mapFakeId2RealId[photo.user_id],
      comments: (photo.comments || []).map((comment) => ({
        comment: comment.comment,
        date_time: comment.date_time,
        user_id: mapFakeId2RealId[comment.user._id],
      })),
    });
  }

  await SchemaInfo.create({ version: "1.0" });
  console.log("Loaded %d users and %d photos.", userModels.length, photoModels.length);
}

dbLoad()
  .catch((error) => {
    console.error("Unable to load sample data:", error.name, error.code || "");
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
