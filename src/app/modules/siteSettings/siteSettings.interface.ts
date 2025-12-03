import { Document } from "mongoose";

export interface ISiteSettings extends Document {
  site_logo: IImage;
  site_favicon: IImage;
  site_title: string;
  site_email: string;
  site_phone: string;
  site_address: string;
}

export interface IImage {
  location: string | undefined;
  key: string | undefined;
}