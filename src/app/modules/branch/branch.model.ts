import mongoose, { Schema, Model } from "mongoose";
import { IBranch } from "./branch.interface";

const BranchSchema: Schema<IBranch> = new Schema(
  {
    name: 
    { 
      type: String, 
      required: true 
    },
    phone: 
    { 
      type: String, 
      required: true 
    },
    manager: 
    { 
      type: Schema.Types.ObjectId, 
      ref: "Manager" 
    },
    staff: 
    [
      { 
        type: Schema.Types.ObjectId, 
        ref: "Staff" 
      }
    ],
  },
  { timestamps: true }
);

export const BranchModel: Model<IBranch> =
  mongoose.models.Branch || mongoose.model<IBranch>("Branch", BranchSchema);
