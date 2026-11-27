import mongoose, { Document, Schema } from 'mongoose';

export interface IProduct extends Document {
  sku: string;
  name: string;
  koreanName?: string;
  brand: string;
  category: 'skincare-beauty' | 'food-beverages';
  subCategory: string;
  hsnCode?: string;
  tradePrice: number;
  mrp: number;
  moq?: string;
  stock: number;
  stockStatus: 'in_stock' | 'low_stock' | 'pre_order' | 'out_of_stock';
  complianceStatus:
    | 'CDSCO Form 43 Registered'
    | 'FSSAI Green Dot (Veg)'
    | 'FSSAI Brown Dot (Non-Veg)'
    | 'Documentation Pending';
  shelfLifeMonths?: number;
  status: 'active' | 'draft' | 'archived';
  featured?: boolean;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>(
  {
    sku: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    koreanName: {
      type: String,
      trim: true,
    },
    brand: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    category: {
      type: String,
      required: true,
      enum: ['skincare-beauty', 'food-beverages'],
      index: true,
    },
    subCategory: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    hsnCode: {
      type: String,
      trim: true,
      default: '33049910',
    },
    tradePrice: {
      type: Number,
      required: true,
      min: 0,
    },
    mrp: {
      type: Number,
      required: true,
      min: 0,
    },
    moq: {
      type: String,
      default: '24 units',
    },
    stock: {
      type: Number,
      default: 0,
      min: 0,
    },
    stockStatus: {
      type: String,
      enum: ['in_stock', 'low_stock', 'pre_order', 'out_of_stock'],
      default: 'in_stock',
    },
    complianceStatus: {
      type: String,
      enum: [
        'CDSCO Form 43 Registered',
        'FSSAI Green Dot (Veg)',
        'FSSAI Brown Dot (Non-Veg)',
        'Documentation Pending',
      ],
      default: 'CDSCO Form 43 Registered',
    },
    shelfLifeMonths: {
      type: Number,
      default: 36,
    },
    status: {
      type: String,
      enum: ['active', 'draft', 'archived'],
      default: 'active',
      index: true,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    description: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Product = mongoose.models.Product || mongoose.model<IProduct>('Product', ProductSchema);
