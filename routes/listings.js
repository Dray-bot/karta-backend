import express from 'express';
import Listing from '../models/Listing.js';
const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { title, description, price, contactNumber, email, imageUrl, userId } = req.body;
    const newListing = new Listing({ title, description, price, contactNumber, email, imageUrl, userId });
    await newListing.save();

    // Emit new listing via Socket.io
    const io = req.app.get('io');
    io.emit('new-listing', newListing);

    res.status(201).json(newListing);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
