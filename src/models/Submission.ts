import mongoose, { Schema, Document } from "mongoose";

export interface ISubmission extends Document {
  kind: "enquiry" | "contact" | "availability";
  status: "new" | "in_review" | "replied" | "archived";
  name: string;
  company?: string;
  email: string;
  phone?: string;
  enquiryType?: string;
  businessType?: string;
  city?: string;
  categories?: string[];
  topic?: string;
  product?: string;
  message?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const SubmissionSchema = new Schema<ISubmission>(
  {
    kind: {
      type: String,
      enum: ["enquiry", "contact", "availability"],
      required: true,
    },
    status: {
      type: String,
      enum: ["new", "in_review", "replied", "archived"],
      default: "new",
    },
    name: { type: String, required: true, trim: true },
    company: { type: String, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, trim: true },
    enquiryType: { type: String, trim: true },
    businessType: { type: String, trim: true },
    city: { type: String, trim: true },
    categories: [{ type: String }],
    topic: { type: String, trim: true },
    product: { type: String, trim: true },
    message: { type: String, trim: true },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

export const Submission =
  mongoose.models.Submission ||
  mongoose.model<ISubmission>("Submission", SubmissionSchema);
