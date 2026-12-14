import mongoose, { Schema, Document } from "mongoose";

export interface IProduct extends Document {
  name: string;
  krName?: string;
  category: "skincare-beauty" | "food-beverages";
  subcategory: string;
  brand?: string;
  sku?: string;
  moq?: string;
  description: string;
  enabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true },
    krName: { type: String, trim: true },
    category: {
      type: String,
      enum: ["skincare-beauty", "food-beverages"],
      required: true,
    },
    subcategory: { type: String, required: true, trim: true },
    brand: { type: String, trim: true },
    sku: { type: String, trim: true },
    moq: { type: String, trim: true },
    description: { type: String, default: "" },
    enabled: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Product =
  mongoose.models.Product ||
  mongoose.model<IProduct>("Product", ProductSchema);
