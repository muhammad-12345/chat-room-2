import { Schema, model, Types } from "mongoose";

const roomSchema = new Schema({
  name: { type: String, required: true },
  isPrivate: { type: Boolean, default: false },
  accessCodeHash: { type: String }, // only for private rooms
  status: { type: String, enum: ["inactive", "live"], default: "inactive" },
  creatorId: { type: Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });

export const Room = model("Room", roomSchema);
