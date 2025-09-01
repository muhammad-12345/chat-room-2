import { Schema, model } from "mongoose";

const userSchema = new Schema({
  email: { type: String, unique: true, index: true, required: true },
  passwordHash: { type: String, required: true },
  displayName: { type: String, required: true },
}, { timestamps: true });

export const User = model("User", userSchema);
