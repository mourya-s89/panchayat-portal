import mongoose, { Schema, model, models } from "mongoose";

export interface IUser {
  _id: string;
  name: string;
  email: string;
  image?: string;
  role: "citizen" | "admin";
  village: string;
}

const UserSchema = new Schema<IUser>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  image: { type: String },
  role: { type: String, enum: ["citizen", "admin"], default: "citizen" },
  village: { type: String, default: "" },
});

const User = models.User || model<IUser>("User", UserSchema);
export default User;
