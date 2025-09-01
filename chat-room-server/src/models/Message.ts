import { Schema, model, Types } from "mongoose";

const messageSchema = new Schema({
  roomId: { type: Types.ObjectId, ref: "Room", index: true, required: true },
  userId: { type: Types.ObjectId, ref: "User", required: true },
  text: { type: String, required: true }
}, { timestamps: true });

export const Message = model("Message", messageSchema);
