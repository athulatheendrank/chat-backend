const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const mongoose = require("mongoose");

// 🔗 MongoDB connection
mongoose.connect("mongodb+srv://chatuser:chat123@cluster0.2hu628x.mongodb.net/chatDB?retryWrites=true&w=majority")
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log("Mongo error:", err));

// 📦 Message Model
const Message = require("./models/Message");

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);

// 🔌 Socket.IO setup
const io = new Server(server, {
  cors: {
    origin: "*", // allow all (for now)
  },
});

// 💬 Socket logic
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // join room
  socket.on("join_room", (room) => {
    socket.join(room);
    console.log("Joined room:", room);
  });

  // send message
  socket.on("send_message", async (data) => {
    try {
      await Message.create(data); // 💾 save message
      socket.to(data.room).emit("receive_message", data);
    } catch (err) {
      console.log("Save error:", err);
    }
  });

  // typing indicator (optional)
  socket.on("typing", (room) => {
    socket.to(room).emit("typing");
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

// 📥 API to get messages by room
app.get("/messages/:room", async (req, res) => {
  try {
    const messages = await Message.find({ room: req.params.room });
    res.json(messages);
  } catch (err) {
    console.log(err);
    res.status(500).send("Error loading messages");
  }
});

// 🌍 Root route (for Render health check)
app.get("/", (req, res) => {
  res.send("Server is running");
});

// 🚀 Start server (IMPORTANT for Render)
const PORT = process.env.PORT || 3001;

server.listen(PORT, () => {
  console.log("Server running on port", PORT);
});