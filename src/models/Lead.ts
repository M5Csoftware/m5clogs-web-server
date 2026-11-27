import mongoose, { Document, Schema } from 'mongoose';

export interface ILead extends Document {
  leadType: 'contact' | 'partnership' | 'newsletter';
  name?: string;
  email: string;
  phone?: string;
  company?: string;
  city?: string;
  bizType?: string;
  categories?: string[];
  enquiryType?: string;
  topic?: string;
  message?: string;
  status: 'New' | 'Contacted' | 'In Progress' | 'Resolved';
  source: string;
  createdAt: Date;
  updatedAt: Date;
}

const LeadSchema = new Schema<ILead>(
  {
    leadType: {
      type: String,
      required: true,
      enum: ['contact', 'partnership', 'newsletter'],
      index: true,
    },
    name: {
      type: String,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    company: {
      type: String,
      trim: true,
    },
    city: {
      type: String,
      trim: true,
    },
    bizType: {
      type: String,
      trim: true,
    },
    categories: {
      type: [String],
      default: [],
    },
    enquiryType: {
      type: String,
      trim: true,
    },
    topic: {
      type: String,
      trim: true,
    },
    message: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ['New', 'Contacted', 'In Progress', 'Resolved'],
      default: 'New',
      index: true,
    },
    source: {
      type: String,
      default: 'Website Form',
    },
  },
  {
    timestamps: true,
  }
);

export const Lead = mongoose.models.Lead || mongoose.model<ILead>('Lead', LeadSchema);
