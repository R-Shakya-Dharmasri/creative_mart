import mongoose, { Schema } from "mongoose";
export const categories = ["Graphic Design", "Video Editing", "Motion Graphics", "Photography", "UI/UX Design", "Other"];
const sellerSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
  displayName: { type: String, required: true, maxlength: 100 },
  category: { type: String, enum: categories, required: true },
  bio: { type: String, required: true, maxlength: 2000 },
  whatsapp: { type: String, required: true },
  status: { type: String, enum: ["pending", "approved", "suspended"], default: "pending", index: true },
}, { timestamps: true });
const listingSchema = new Schema({
  sellerId: { type: Schema.Types.ObjectId, ref: "SellerProfile", required: true, index: true },
  title: { type: String, required: true, maxlength: 150 },
  description: { type: String, required: true, maxlength: 3000 },
  category: { type: String, enum: categories, required: true },
  price: { type: Number, required: true, min: 0, max: 10000000 },
  fileName: { type: String, required: true },
  mime: { type: String, required: true },
  status: { type: String, enum: ["pending", "approved", "hidden"], default: "pending", index: true },
}, { timestamps: true });
export const Seller = mongoose.model("SellerProfile", sellerSchema);
export const Listing = mongoose.model("ServiceListing", listingSchema);
