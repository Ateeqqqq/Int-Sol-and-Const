import { Schema, model, models, type Document, type Model } from "mongoose";

export const ENQUIRY_STATUSES = [
  "New",
  "Contacted",
  "Converted",
  "Lost",
] as const;

export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export interface IEnquiry extends Document {
  clientName: string;
  phone: string;
  email?: string;
  locationOrSociety?: string;
  projectType?: string;
  budget?: string;
  requirements?: string;
  source: string;
  status: EnquiryStatus;
  internalNotes: string;
  followUpDate?: Date | null;
  followUpAction: string;
  referenceId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const EnquirySchema = new Schema<IEnquiry>(
  {
    clientName: {
      type: String,
      required: [true, "Client name is required"],
      trim: true,
      maxlength: 120,
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
      maxlength: 40,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 160,
    },
    locationOrSociety: {
      type: String,
      trim: true,
      maxlength: 160,
    },
    projectType: {
      type: String,
      trim: true,
      maxlength: 160,
    },
    budget: {
      type: String,
      trim: true,
      maxlength: 120,
    },
    requirements: {
      type: String,
      trim: true,
      maxlength: 3000,
    },
    source: {
      type: String,
      trim: true,
      default: "Website",
      maxlength: 120,
    },
    status: {
      type: String,
      enum: ENQUIRY_STATUSES,
      default: "New",
      index: true,
    },
    internalNotes: {
      type: String,
      trim: true,
      default: "",
      maxlength: 4000,
    },
    followUpDate: {
      type: Date,
      default: null,
    },
    followUpAction: {
      type: String,
      trim: true,
      default: "",
      maxlength: 500,
    },
    referenceId: {
      type: String,
      trim: true,
      maxlength: 60,
    },
  },
  {
    timestamps: true,
  }
);

EnquirySchema.index({ createdAt: -1 });
EnquirySchema.index({ status: 1, createdAt: -1 });

export const Enquiry: Model<IEnquiry> =
  models.Enquiry || model<IEnquiry>("Enquiry", EnquirySchema);
