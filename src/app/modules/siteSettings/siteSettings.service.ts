import { ISiteSettings, SiteSettings } from "./siteSettings.model";

export const getSettings = async (): Promise<ISiteSettings | null> => {
  const settings = await SiteSettings.findOne();
  return settings;
};
export const createOrUpdateSettingsController = async (
  data: Partial<ISiteSettings>
): Promise<ISiteSettings> => {
  const updatedSettings = await SiteSettings.findOneAndUpdate(
    {},
    { $set: data },
    {
      new: true,
      upsert: true,
      runValidators: true,
    }
  );

  return updatedSettings;
};
