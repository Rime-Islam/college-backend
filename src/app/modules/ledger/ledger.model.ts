import mongoose, { Model, Schema } from "mongoose";
import { ILedger } from "./ledger.interface";

const ledgerSchema = new Schema<ILedger>(
  {
    ledger_title: { type: String, trim: true },
    ledger_category: { type: String,trim: true },

    ledger_debit: { type: Number, default: 0, min: 0 },
    ledger_credit: { type: Number, default: 0, min: 0 },

    ledger_balance: { type: Number, default: 0, required: true },

    created_by: { type: Schema.Types.ObjectId, ref: "user", required: true },
  },
  { timestamps: true }
);

/* ledgerSchema.pre("validate", async function (next) {
  if (!this.isNew) return next();

  const words = this.ledger_category.split(/[\s_]+/); // split by _ or space
  const prefix =
    "L" +
    words
      .map((w) => w[0])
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
}); */

export const Ledger: Model<ILedger> =
  mongoose.models.Ledger || mongoose.model<ILedger>("ledger", ledgerSchema);
