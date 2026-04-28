import mongoose, { Schema, model, models } from "mongoose";

export interface IAdminEmail {
  _id: string;
  email: string;
}

const AdminEmailSchema = new Schema<IAdminEmail>({
  email: { type: String, required: true, unique: true },
});

const AdminEmail = models.AdminEmail || model<IAdminEmail>("AdminEmail", AdminEmailSchema);
export default AdminEmail;
