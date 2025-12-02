import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import httpStatus from "http-status";
import { Request, Response } from "express";
import { createOrUpdateSettingsController, getSettings } from "./siteSettings.service";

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
