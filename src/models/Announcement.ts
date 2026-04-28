import mongoose, { Schema, model, models } from "mongoose";

const AnnouncementSchema = new Schema({
  title: { type: String, required: true },
  body: { type: String, required: true },
  type: {
    type: String,
    enum: ["Meeting", "Event", "Notice", "Alert", "General"],
    default: "General",
  },
  eventDate: { type: String }, // optional – e.g. "2026-05-10"
  createdBy: { type: String, required: true }, // admin email / name
  createdAt: { type: Date, default: Date.now },
  pinned: { type: Boolean, default: false },
});

const Announcement =
  models.Announcement || model("Announcement", AnnouncementSchema);

export default Announcement;
