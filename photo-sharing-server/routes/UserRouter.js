const express = require("express");
const mongoose = require("mongoose");
const User = require("../db/userModel");
const Photo = require("../db/photoModel");
const router = express.Router();

router.get("/list", async function (req, res) {
  const users = await User.find({});
  const result = [];

  for (const user of users) {
    result.push({
      _id: user._id,
      first_name: user.first_name,
      last_name: user.last_name,
    });
  }

  res.json(result);
});

router.get("/list/counts", async function (req, res) {
  const photos = await Photo.find({});
  const photoCounts = {};
  const commentCounts = {};

  for (const photo of photos) {
    const ownerId = photo.user_id;
    photoCounts[ownerId] = (photoCounts[ownerId] || 0) + 1;

    for (const comment of photo.comments || []) {
      const authorId = comment.user_id;
      commentCounts[authorId] = (commentCounts[authorId] || 0) + 1;
    }
  }

  res.json({ photoCounts, commentCounts });
});

router.get("/:id/comments", async function (req, res) {
  const id = req.params.id;
  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({ message: "Invalid user ID." });
  }

  const user = await User.findById(id);
  if (!user) {
    return res.status(400).json({ message: "User not found." });
  }

  const photos = await Photo.find({ "comments.user_id": id });
  const result = [];
  for (const photo of photos) {
    for (const comment of photo.comments) {
      if (String(comment.user_id) === id.toLowerCase()) {
        result.push({
          _id: comment._id,
          comment: comment.comment,
          photo_id: photo._id,
          user_id: photo.user_id,
          file_name: photo.file_name,
        });
      }
    }
  }

  res.json(result);
});

router.get("/:id", async function (req, res) {
  const id = req.params.id;
  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({ message: "Invalid user ID." });
  }

  const user = await User.findById(id);
  if (!user) {
    return res.status(400).json({ message: "User not found." });
  }

  res.json({
    _id: user._id,
    first_name: user.first_name,
    last_name: user.last_name,
    location: user.location,
    description: user.description,
    occupation: user.occupation,
  });
});

module.exports = router;
