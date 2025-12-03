import { ISiteSettings } from "./siteSettings.interface";
import { SiteSettings } from "./siteSettings.model";

export const getSettings = async (): Promise<ISiteSettings | null> => {
  const settings = await SiteSettings.findOne();
  return settings;
};
export const createOrUpdateSettingsController = async (
  data: Partial<ISiteSettings>
): Promise<ISiteSettings> => {
  return await SiteSettings.findOneAndUpdate(
    {},
    { $set: data },
    {
      new: true,
      upsert: true,
      runValidators: true,
    }
  );
};

