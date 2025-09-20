import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";
import bodyParser from "body-parser";
import { v4 as uuidv4 } from "uuid";

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    methods: ["GET", "POST", "PUT", "DELETE"],
  },
});

app.use(cors());
app.use(bodyParser.json());

let listings = [];

// Socket.io connection
io.on("connection", (socket) => {
  console.log("User connected");

  socket.on("disconnect", () => {
    console.log("User disconnected");
  });
});

// Get all listings
app.get("/api/listings", (req, res) => {
  res.json(listings);
});

// Get single listing
app.get("/api/listings/:id", (req, res) => {
  const listing = listings.find((l) => l._id === req.params.id);
  if (!listing) return res.status(404).json({ error: "Listing not found" });
  res.json(listing);
});

// Create listing
app.post("/api/listings", (req, res) => {
  const { title, description, price, contactNumber, email, imageUrl, userId } = req.body;
  if (!title || !description || !price) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const newListing = {
    _id: uuidv4(),
    title,
    description,
    price,
    contactNumber,
    email,
    imageUrl,
    userId,
  };

  listings.unshift(newListing);
  io.emit("new-listing", newListing);
  res.status(201).json(newListing);
});

// Update listing
app.put("/api/listings/:id", (req, res) => {
  const { title, description, price, contactNumber, email, imageUrl, userId } = req.body;
  const index = listings.findIndex((l) => l._id === req.params.id);
  if (index === -1) return res.status(404).json({ error: "Listing not found" });

  if (listings[index].userId !== userId) {
    return res.status(403).json({ error: "Not authorized" });
  }

  listings[index] = {
    ...listings[index],
    title,
    description,
    price,
    contactNumber,
    email,
    imageUrl,
  };

  io.emit("update-listing", listings[index]);
  res.json(listings[index]);
});

// Delete listing
app.delete("/api/listings/:id", (req, res) => {
  const { userId } = req.body;
  const index = listings.findIndex((l) => l._id === req.params.id);
  if (index === -1) return res.status(404).json({ error: "Listing not found" });

  if (listings[index].userId !== userId) {
    return res.status(403).json({ error: "Not authorized" });
  }

  const deleted = listings.splice(index, 1);
  io.emit("delete-listing", req.params.id);
  res.json(deleted[0]);
});

// Default route
app.get("/", (req, res) => {
  res.send("Karta Backend API is running...");
});

// Render-ready port
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
