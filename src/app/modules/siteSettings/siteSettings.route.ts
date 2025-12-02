import { Router } from "express";
import SiteSettingsController from "./siteSettings.controller";
 

const SiteSettingsRouter = Router();

SiteSettingsRouter.get("/",SiteSettingsController.getSiteSettings);

SiteSettingsRouter.patch("/", SiteSettingsController.createOrUpdateSettings);

export default SiteSettingsRouter;
