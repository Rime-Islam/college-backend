import { Router } from "express";
import SiteSettingsController from "./siteSettings.controller";
import { FileUploadHelper } from "../../../helpers/fileUploadHelpers";

const SiteSettingsRouter = Router();

SiteSettingsRouter.get("/", SiteSettingsController.getSiteSettings);

SiteSettingsRouter.patch(
  "/",
  FileUploadHelper.ImageUpload.fields([
    { name: "site_favicon", maxCount: 1 },
    { name: "site_logo", maxCount: 1 },
  ]),
  SiteSettingsController.createOrUpdateSettings
);

export default SiteSettingsRouter;
