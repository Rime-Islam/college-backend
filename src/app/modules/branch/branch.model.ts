import mongoose, { Schema, Model } from "mongoose";
import { IBranch } from "./branch.interface";

const BranchSchema: Schema<IBranch> = new Schema(
  {
    branch_name: {
      type: String,
      required: true,
      unique: true,
    },
    branch_phone: {
      type: String,
      required: true,
      unique: true,
    },

    branch_staffs: [
      {
        type: Schema.Types.ObjectId,
        ref: "user",
      },
    ],
  },
  { timestamps: true }
);

export const BranchModel: Model<IBranch> =
  mongoose.models.Branch || mongoose.model<IBranch>("branch", BranchSchema);
