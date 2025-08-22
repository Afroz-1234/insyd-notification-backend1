// index.js
const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(bodyParser.json());

// MongoDB connection
mongoose.connect("mongodb://localhost:27017/insyd", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// Schemas
const User = mongoose.model("User", {
  userId: String,
  username: String,
  email: String,
  preferences: Object,
});

const Notification = mongoose.model("Notification", {
  notificationId: String,
  userId: String,
  type: String,
  content: String,
  status: { type: String, default: "unread" },
  timestamp: { type: Date, default: Date.now },
});

const Event = mongoose.model("Event", {
  eventId: String,
  type: String,
  sourceUserId: String,
  targetUserId: String,
  data: Object,
  timestamp: { type: Date, default: Date.now },
});

// API
app.post("/events", async (req, res) => {
  const { type, sourceUserId, targetUserId } = req.body;

  const event = new Event({ type, sourceUserId, targetUserId });
  await event.save();
  // Process event → create notification
  let content = "";
  if (type === "like") content = `${sourceUserId} liked your post`;
  if (type === "follow") content = `${sourceUserId} followed you`;

  const notification = new Notification({
    notificationId: Date.now().toString(),
    userId: targetUserId,
    type,
    content,
  });

  await notification.save();
  res.json({ success: true, notification });
});

app.get("/notifications/:userId", async (req, res) => {
  const notifications = await Notification.find({ userId: req.params.userId }).sort({ timestamp: -1 });
  res.json(notifications);
});

app.listen(4000, () => console.log("Backend running on http://localhost:4000"));
