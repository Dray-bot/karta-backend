import express from 'express'
import Listing from '../models/Listing.js'

const router = express.Router()

// Create new listing
router.post('/', async (req, res) => {
  try {
    const { title, description, price, contactNumber, email, imageUrl, userId } = req.body
    const newListing = new Listing({
      title,
      description,
      price,
      contactNumber,
      email,
      imageUrl,
      userId,
    })
    await newListing.save()

    // Emit new listing via Socket.io
    const io = req.app.get('io')
    io.emit('new-listing', newListing)

    res.status(201).json(newListing)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Get all listings
router.get('/', async (req, res) => {
  try {
    const listings = await Listing.find().sort({ createdAt: -1 })
    res.json(listings)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Publish a listing
router.patch('/:id/publish', async (req, res) => {
  try {
    const { id } = req.params
    const updatedListing = await Listing.findByIdAndUpdate(
      id,
      { published: true },
      { new: true }
    )

    if (!updatedListing) return res.status(404).json({ error: 'Listing not found' })

    const io = req.app.get('io')
    io.emit('update-listing', updatedListing)

    res.json(updatedListing)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Delete a listing
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params
    await Listing.findByIdAndDelete(id)

    const io = req.app.get('io')
    io.emit('delete-listing', id)

    res.json({ message: 'Listing deleted' })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
