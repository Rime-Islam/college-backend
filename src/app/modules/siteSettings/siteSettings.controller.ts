import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import httpStatus from "http-status";
import { Request, Response } from "express";
import {
  createOrUpdateSettingsController,
  getSettings,
} from "./siteSettings.service";
import { FileUploadHelper } from "../../../helpers/fileUploadHelpers";
import parseImageField from "./siteSettings.utils";

const getSiteSettings = catchAsync(async (req: Request, res: Response) => {
  const result = await getSettings();

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Site settings fetched successfully",
    data: result,
  });
});

const createOrUpdateSettings = catchAsync(
  async (req: Request, res: Response) => {

    req.body.site_logo = parseImageField(req.body.site_logo);
    req.body.site_favicon = parseImageField(req.body.site_favicon);

    if (req.files && "site_logo" in req.files) {
      const logoImage = req.files["site_logo"][0];
      const uploadResult = await FileUploadHelper.uploadToSpaces(logoImage);

      req.body.site_logo = {
        location: uploadResult?.Location,
        key: uploadResult?.Key,
      };
    }

    if (req.files && "site_favicon" in req.files) {
      const iconImage = req.files["site_favicon"][0];
      const uploadResult = await FileUploadHelper.uploadToSpaces(iconImage);

      req.body.site_favicon = {
        location: uploadResult?.Location,
        key: uploadResult?.Key,
      };
    }

    const result = await createOrUpdateSettingsController(req.body);

    sendResponse(res, {
      status_code: httpStatus.OK,
      success: true,
      message: "Site settings saved successfully",
      data: result,
    });
  }
);


const SiteSettingsController = {
  getSiteSettings,
  createOrUpdateSettings,
};
export default SiteSettingsController;
