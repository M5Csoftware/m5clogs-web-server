import mongoose, { Document, Schema } from 'mongoose';

export interface ICheckpoint {
  date: string;
  time: string;
  location: string;
  statusText: string;
  stage: string;
  isComplete: boolean;
}

export interface IConsignment extends Document {
  awb: string;
  origin: string;
  destination: string;
  mode: 'Sea Freight' | 'Air Freight' | 'Cold Chain';
  status:
    | 'Booking Confirmed'
    | 'Dispatched from Korea'
    | 'In Transit'
    | 'Arrived at Indian Port'
    | 'Customs Clearance in Progress'
    | 'Customs Cleared'
    | 'Out for Delivery'
    | 'Delivered';
  eta: string;
  carrier?: string;
  vesselFlight?: string;
  containerNo?: string;
  weightKg?: number;
  packagesCount?: number;
  cdscoForm43No?: string;
  icegateBillNo?: string;
  checkpoints: ICheckpoint[];
  createdAt: Date;
  updatedAt: Date;
}

const CheckpointSchema = new Schema<ICheckpoint>({
  date: { type: String, required: true },
  time: { type: String, required: true },
  location: { type: String, required: true },
  statusText: { type: String, required: true },
  stage: { type: String, required: true },
  isComplete: { type: Boolean, default: false },
});

const ConsignmentSchema = new Schema<IConsignment>(
  {
    awb: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
      index: true,
    },
    origin: {
      type: String,
      required: true,
      default: 'Seoul / Busan, South Korea',
    },
    destination: {
      type: String,
      required: true,
      default: 'Nhava Sheva (JNPT) / Delhi, India',
    },
    mode: {
      type: String,
      enum: ['Sea Freight', 'Air Freight', 'Cold Chain'],
      default: 'Sea Freight',
    },
    status: {
      type: String,
      enum: [
        'Booking Confirmed',
        'Dispatched from Korea',
        'In Transit',
        'Arrived at Indian Port',
        'Customs Clearance in Progress',
        'Customs Cleared',
        'Out for Delivery',
        'Delivered',
      ],
      default: 'In Transit',
      index: true,
    },
    eta: {
      type: String,
      required: true,
    },
    carrier: { type: String, default: 'HMM (Hyundai Merchant Marine)' },
    vesselFlight: { type: String },
    containerNo: { type: String },
    weightKg: { type: Number },
    packagesCount: { type: Number },
    cdscoForm43No: { type: String },
    icegateBillNo: { type: String },
    checkpoints: {
      type: [CheckpointSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

export const Consignment =
  mongoose.models.Consignment || mongoose.model<IConsignment>('Consignment', ConsignmentSchema);
