const express = require("express");
const mongoose = require("mongoose");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");
const path = require("path");
const multer = require("multer");
const verifyToken = require("../middleware/verifyToken");
const router = express.Router();
const upload = multer({
  storage: multer.diskStorage({
    destination: path.join(__dirname, "../images"),
    filename: function (req, file, callback) {
      const extension = path.extname(file.originalname);
      callback(null, Date.now() + "-" + req.user._id + extension);
    },
  }),
});

router.post("/new", verifyToken, upload.single("photo"), async function (req, res) {
  if (!req.file) {
    return res.status(400).send("Chua chon anh");
  }

  const photo = await Photo.create({
    file_name: req.file.filename,
    date_time: new Date(),
    user_id: req.user._id,
    comments: [],
  });

  res.status(201).send(photo);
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

  const photos = await Photo.find({ user_id: id });
  const authorIds = [];
  for (const photo of photos) {
    for (const comment of photo.comments || []) {
      authorIds.push(comment.user_id);
    }
  }

  const authors = await User.find({ _id: { $in: authorIds } });
  const authorsById = {};
  for (const author of authors) {
    authorsById[author._id] = {
      _id: author._id,
      first_name: author.first_name,
      last_name: author.last_name,
    };
  }

  const result = [];
  for (const photo of photos) {
    const comments = [];
    for (const comment of photo.comments || []) {
      comments.push({
        _id: comment._id,
        comment: comment.comment,
        date_time: comment.date_time,
        user: authorsById[comment.user_id] || null,
      });
    }
    result.push({
      _id: photo._id,
      user_id: photo.user_id,
      comments: comments,
      file_name: photo.file_name,
      date_time: photo.date_time,
    });
  }

  res.json(result);
});

module.exports = router;
