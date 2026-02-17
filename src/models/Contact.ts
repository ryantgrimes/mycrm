import mongoose, { Schema, Document } from "mongoose";

export interface IContact extends Document {
  microsoftId?: string;
  displayName: string;
  email?: string;
  phone?: string;
  company?: string;
  jobTitle?: string;
  notes?: string;
  tags: string[];
  lastContactedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ContactSchema = new Schema<IContact>(
  {
    microsoftId: { type: String, index: true, sparse: true },
    displayName: { type: String, required: true, index: true },
    email: { type: String, index: true },
    phone: { type: String },
    company: { type: String, index: true },
    jobTitle: { type: String },
    notes: { type: String },
    tags: [{ type: String }],
    lastContactedAt: { type: Date },
  },
  { timestamps: true }
);

ContactSchema.index({ displayName: "text", email: "text", company: "text" });

export default mongoose.models.Contact ||
  mongoose.model<IContact>("Contact", ContactSchema);
