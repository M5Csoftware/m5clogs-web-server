import mongoose, { Schema, Document } from "mongoose";

export interface ISubcategory extends Document {
  slug: string;
  name: string;
  kr?: string;
  category: string;
  art?: string;
  mockup?: string;
  desc?: string;
  types: string[];
  enabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const SubcategorySchema = new Schema<ISubcategory>(
  {
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    name: { type: String, required: true, trim: true },
    kr: { type: String, trim: true },
    category: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    art: { type: String, trim: true, default: "jar" },
    mockup: { type: String, trim: true },
    desc: { type: String, trim: true, default: "" },
    types: { type: [String], default: [] },
    enabled: { type: Boolean, default: true },
  },
  { timestamps: true }
);

SubcategorySchema.index({ category: 1, slug: 1 }, { unique: true });

export const Subcategory =
  mongoose.models.Subcategory ||
  mongoose.model<ISubcategory>("Subcategory", SubcategorySchema);
