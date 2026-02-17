import mongoose, { Schema, Document } from "mongoose";

export interface IActivity extends Document {
  type:
    | "email_sent"
    | "email_received"
    | "meeting"
    | "task_created"
    | "task_completed"
    | "note"
    | "contact_added";
  contactId?: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  metadata?: Record<string, unknown>;
  createdAt: Date;
}

const ActivitySchema = new Schema<IActivity>(
  {
    type: {
      type: String,
      required: true,
      enum: [
        "email_sent",
        "email_received",
        "meeting",
        "task_created",
        "task_completed",
        "note",
        "contact_added",
      ],
    },
    contactId: { type: Schema.Types.ObjectId, ref: "Contact", index: true },
    title: { type: String, required: true },
    description: { type: String },
    metadata: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

export default mongoose.models.Activity ||
  mongoose.model<IActivity>("Activity", ActivitySchema);
