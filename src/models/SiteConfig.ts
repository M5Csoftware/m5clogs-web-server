import mongoose, { Schema, Document } from "mongoose";

export interface ISiteConfig extends Document {
  key: string;
  siteUrl: string;
  whatsapp: string;
  email: string;
  phone: string;
  address: string;
  responseTime: string;
  directToConsumer: boolean;
  adminPasswordHash?: string;
}

const SiteConfigSchema = new Schema<ISiteConfig>(
  {
    key: { type: String, default: "default", unique: true },
    siteUrl: { type: String, default: "https://www.m5clogs.in" },
    whatsapp: { type: String, default: "" },
    email: { type: String, default: "" },
    phone: { type: String, default: "" },
    address: { type: String, default: "" },
    responseTime: { type: String, default: "1 business day" },
    directToConsumer: { type: Boolean, default: false },
    adminPasswordHash: { type: String },
  },
  { timestamps: true }
);

export const SiteConfig =
  mongoose.models.SiteConfig ||
  mongoose.model<ISiteConfig>("SiteConfig", SiteConfigSchema);
