import mongoose, { Schema, model, models } from "mongoose";

const ComplaintSchema = new Schema({
  userId: { type: String, required: true },
  userName: { type: String, required: true },
  category: { type: String, required: true },
  description: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['Pending', 'In Progress', 'Completed', 'Forwarded'], 
    default: 'Pending' 
  },
  createdAt: { type: Date, default: Date.now },
  location: { type: String, required: true },
  imageUrl: { type: String },
  expectedCompletionDate: { type: String },
  forwardedTo: { type: String },
  forwardedContact: { type: String },
  timeline: [{
    status: String,
    date: { type: Date, default: Date.now },
    description: String
  }]
});

const Complaint = models.Complaint || model("Complaint", ComplaintSchema);

export default Complaint;
