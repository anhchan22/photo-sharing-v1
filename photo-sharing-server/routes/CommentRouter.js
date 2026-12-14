const express = require("express");
const mongoose = require("mongoose");
const Photo = require("../db/photoModel");
const verifyToken = require("../middleware/verifyToken");
const router = express.Router();

router.post("/:photo_id", verifyToken, async function (req, res) {
  const commentText = req.body.comment;
  if (!commentText || !commentText.trim()) {
    return res.status(400).send("Binh luan khong duoc de trong");
  }

  if (!mongoose.isObjectIdOrHexString(req.params.photo_id)) {
    return res.status(400).send("Ma anh khong hop le");
  }

  const photo = await Photo.findById(req.params.photo_id);
  if (!photo) {
    return res.status(400).send("Khong tim thay anh");
  }

  photo.comments.push({
    comment: commentText.trim(),
    user_id: req.user._id,
    date_time: new Date(),
  });
  await photo.save();

  res.status(201).send(photo.comments[photo.comments.length - 1]);
});

module.exports = router;
