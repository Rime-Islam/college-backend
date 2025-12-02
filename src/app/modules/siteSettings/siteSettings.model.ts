import mongoose, { Schema, Document, model } from "mongoose";

export interface ISiteSettings extends Document {
  site_logo: string;
  site_favicon: string;
  site_title: string;
  site_email: string;
  site_phone: string;
  site_address: string;
}

const SiteSettingsSchema = new Schema<ISiteSettings>(
  {
    site_logo: {
      type: String,
      required: [true, "Logo is required"],
    },
    site_favicon: {
      type: String,
      required: [true, "Favicon is required"],
    },
    site_title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
    site_email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      lowercase: true,
    },
    site_phone: {
      type: String,
      required: [true, "Phone number is required"],
    },
    site_address: {
      type: String,
      required: [true, "Address is required"],
    },
  },
  { timestamps: true }
);
 
export const SiteSettings =
  mongoose.models.SiteSettings ||
  model<ISiteSettings>("site_setting", SiteSettingsSchema);
