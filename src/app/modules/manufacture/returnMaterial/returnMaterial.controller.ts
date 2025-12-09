import catchAsync from "../../../../shared/catchAsync";
import sendResponse from "../../../../shared/sendResponse";
import { ReturnMaterialService } from "./returnMetarial.service";
import { Request, Response } from "express";
import httpStatus from "http-status";

const createReturnMaterial = catchAsync(async (req: Request, res: Response) => {
  const result = await ReturnMaterialService.createReturnMaterial(req.body);

  sendResponse(res, {
    status_code: httpStatus.CREATED,
    success: true,
    message: "Branch created successfully",
    data: result,
  });
});

export const ReturnMaterialsController = {
createReturnMaterial,
}