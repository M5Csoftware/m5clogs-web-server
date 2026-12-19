import mongoose, { Schema, Document } from "mongoose";

export interface IBlogBlock {
  type:
    | "paragraph"
    | "subheading"
    | "list"
    | "callout"
    | "image"
    | "heading"
    | "divider"
    | "slideshow"
    | "table";
  text?: string;
  items?: string[];
  style?: string;
  src?: string;
  alt?: string;
  caption?: string;
  layout?: string;
  images?: Array<{ src: string; alt?: string; caption?: string }>;
  buttonText?: string;
  buttonLink?: string;
  tableData?: string[][];
}

export interface IBlog extends Document {
  slug: string;
  category: string;
  icon: string;
  tag: string;
  title: string;
  description: string;
  metaTitle?: string;
  metaDescription?: string;
  readTime: string;
  thumbClass: string;
  featured: boolean;
  publishedDate: string;
  bannerImage?: string;
  bannerImageAlt?: string;
  mobileBannerImage?: string;
  mobileBannerImageAlt?: string;
  previewImage?: string;
  previewImageAlt?: string;
  author: {
    name: string;
    avatarInitials: string;
  };
  content: IBlogBlock[];
  createdAt: Date;
  updatedAt: Date;
}

const BlogBlockSchema = new Schema<IBlogBlock>(
  {
    type: {
      type: String,
      required: true,
      enum: [
        "paragraph",
        "subheading",
        "list",
        "callout",
        "image",
        "heading",
        "divider",
        "slideshow",
        "table",
      ],
    },
    text: { type: String },
    items: { type: [String], default: undefined },
    style: { type: String },
    src: { type: String },
    alt: { type: String },
    caption: { type: String },
    layout: { type: String },
    images: {
      type: [
        new Schema(
          {
            src: { type: String, required: true },
            alt: { type: String },
            caption: { type: String },
          },
          { _id: false }
        ),
      ],
      default: undefined,
    },
    buttonText: { type: String },
    buttonLink: { type: String },
    tableData: { type: [[String]], default: undefined },
  },
  { _id: false }
);

const BlogSchema = new Schema<IBlog>(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    category: { type: String, required: true, trim: true, default: "guides" },
    icon: { type: String, default: "🇰🇷" },
    tag: { type: String, required: true, trim: true, default: "Guides" },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    metaTitle: { type: String, trim: true },
    metaDescription: { type: String, trim: true },
    readTime: { type: String, default: "5 min" },
    thumbClass: { type: String, default: "thumb-featured" },
    featured: { type: Boolean, default: false },
    publishedDate: { type: String, default: "" },
    bannerImage: { type: String, trim: true },
    bannerImageAlt: { type: String, trim: true },
    mobileBannerImage: { type: String, trim: true },
    mobileBannerImageAlt: { type: String, trim: true },
    previewImage: { type: String, trim: true },
    previewImageAlt: { type: String, trim: true },
    author: {
      name: { type: String, default: "M5C Logistics Team" },
      avatarInitials: { type: String, default: "M5C" },
    },
    content: { type: [BlogBlockSchema], default: [] },
  },
  { timestamps: true }
);

export const Blog =
  mongoose.models.Blog || mongoose.model<IBlog>("Blog", BlogSchema);
