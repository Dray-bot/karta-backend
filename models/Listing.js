import mongoose from 'mongoose';

const listingSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    contactNumber: { type: String, required: true },
    email: { type: String, required: true },
    imageUrl: { type: String }, // important for frontend
    userId: { type: String, required: true }, // Clerk user ID
    published: { type: Boolean, default: false }, // frontend expects this
  },
  { timestamps: true } // auto handles createdAt and updatedAt
);

export default mongoose.models.Listing ||
  mongoose.model('Listing', listingSchema);
