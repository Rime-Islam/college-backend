import mongoose, { Model, Schema } from "mongoose";
import { TLedger } from "./ledger.interface";

const ledgerSchema = new Schema<TLedger>(
  {
    ledger_id:{ type: String, required: true, trim: true },
    ledger_title: { type: String, required: true, trim: true },

    ledger_category: { type: String, required: true, trim: true },

    ledger_debit_amount: { type: Number, default: 0, min: 0 },
    ledger_credit_amount: { type: Number, default: 0, min: 0 },

    payment_by: {
      type: String,
      enum: ["cash", "bank", null],
      default: null,
    },

    ledger_balance: { type: Number, default: 0 },

    ledger_notes: { type: String, trim: true, default: "" },

    created_by: { type: Schema.Types.ObjectId, ref: "user", required: true },
  },
  { timestamps: true }
);


ledgerSchema.pre("validate", async function (next) {
  if (!this.isNew) return next();

 
  const words = this.ledger_category.split(/[\s_]+/); // split by _ or space
  const prefix =
    "L" +
    words
      .map(w => w[0])      
      .join("")
      .toUpperCase();     
 
  const last = await mongoose.model("ledger").findOne().sort({ createdAt: -1 });

  let nextNumber = 1;

  if (last?.ledger_id) {
    const numberExtract = last.ledger_id.match(/\d+$/); 
    if (numberExtract) nextNumber = parseInt(numberExtract[0]) + 1;
  }

 
  this.ledger_id = prefix + String(nextNumber).padStart(4, "0");

  next();
});



export const Ledger: Model<TLedger> =
  mongoose.models.Ledger ||
  mongoose.model<TLedger>("ledger", ledgerSchema);
