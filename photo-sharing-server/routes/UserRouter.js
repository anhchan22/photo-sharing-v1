const express = require("express");
const mongoose = require("mongoose");
const User = require("../db/userModel");
const Photo = require("../db/photoModel");
const verifyToken = require("../middleware/verifyToken");
const router = express.Router();

router.post("/", async function (req, res) {
  const { login_name, password, first_name, last_name, location, description, occupation } = req.body;

  if (!login_name || !login_name.trim()) {
    return res.status(400).send("Ten dang nhap khong duoc de trong");
  }
  if (!password || !password.trim()) {
    return res.status(400).send("Mat khau khong duoc de trong");
  }
  if (!first_name || !first_name.trim()) {
    return res.status(400).send("Ten khong duoc de trong");
  }
  if (!last_name || !last_name.trim()) {
    return res.status(400).send("Ho khong duoc de trong");
  }

  const existingUser = await User.findOne({ login_name: login_name.trim() });
  if (existingUser) {
    return res.status(400).send("Ten dang nhap da ton tai");
  }

  const user = await User.create({
    login_name: login_name.trim(),
    password: password,
    first_name: first_name.trim(),
    last_name: last_name.trim(),
    location: location || "",
    description: description || "",
    occupation: occupation || "",
  });

  res.status(201).send({
    _id: user._id,
    login_name: user.login_name,
    first_name: user.first_name,
    last_name: user.last_name,
  });
});

router.get("/list", verifyToken, async function (req, res) {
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

router.get("/list/counts", verifyToken, async function (req, res) {
  const photos = await Photo.find({});
  const photoCounts = {};
  const commentCounts = {};

  for (const photo of photos) {
    const ownerId = photo.user_id;

    if (photoCounts[ownerId] === undefined) {
      photoCounts[ownerId] = 0;
    }
    photoCounts[ownerId] = photoCounts[ownerId] + 1;

    if (photo.comments) {
      for (const comment of photo.comments) {
        const authorId = comment.user_id;

        if (commentCounts[authorId] === undefined) {
          commentCounts[authorId] = 0;
        }
        commentCounts[authorId] = commentCounts[authorId] + 1;
      }
    }
  }

  res.json({ photoCounts, commentCounts });
});

router.get("/:id/comments", verifyToken, async function (req, res) {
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

router.get("/:id", verifyToken, async function (req, res) {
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
