import mongoose, { Schema, Document } from "mongoose";

export interface ICategory extends Document {
  slug: string;
  name: string;
  kr?: string;
  lead?: string;
  intro?: string;
  image?: string;
  enabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CategorySchema = new Schema<ICategory>(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    name: { type: String, required: true, trim: true },
    kr: { type: String, trim: true },
    lead: { type: String, trim: true, default: "" },
    intro: { type: String, trim: true, default: "" },
    image: { type: String, trim: true },
    enabled: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Category =
  mongoose.models.Category ||
  mongoose.model<ICategory>("Category", CategorySchema);
