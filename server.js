const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const mongoose = require("mongoose");

// 🔗 MongoDB connection
mongoose.connect("mongodb+srv://chatuser:chat123@cluster0.2hu628x.mongodb.net/chatDB?retryWrites=true&w=majority")
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log(err));

// 📦 Model
const Message = require("./models/Message");

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);

// 🔌 Socket setup
const io = new Server(server, {
  cors: {
    origin: "*",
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
      await Message.create(data); // 💾 save to DB
      socket.to(data.room).emit("receive_message", data);
    } catch (err) {
      console.log("Save error:", err);
    }
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

// 📥 get messages by room
app.get("/messages/:room", async (req, res) => {
  try {
    const messages = await Message.find({ room: req.params.room });
    res.json(messages);
  } catch (err) {
    res.status(500).send("Error loading messages");
  }
});

// 🚀 start server
server.listen(3001, () => {
  console.log("Server running on port 3001");
});