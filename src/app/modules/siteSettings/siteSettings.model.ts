import mongoose, { Schema, model } from "mongoose";
import { ISiteSettings } from "./siteSettings.interface";

const ImageSchema = new Schema(
  {
    location: { type: String },
    key: { type: String },
  },
  { _id: false } 
);

const SiteSettingsSchema = new Schema<ISiteSettings>(
  {
    site_logo: {
      type: ImageSchema,
      required: [true, "Logo is required"],
    },
    site_favicon: {
      type: ImageSchema,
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
