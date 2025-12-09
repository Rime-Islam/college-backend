import httpStatus from "http-status";
import ApiError from '../../../../errors/ApiError';
import { IPurchaseItem } from '../purchase/purchase.interface';
import { Purchase } from '../purchase/purchase.model';
import { IReturnMaterialItems, IReturnMaterials, IReturnMaterialsPayload } from './returnMaterial.interface';
import { ReturnMaterials, ReturnMaterialsItems } from "./returnMetarial.model";

const createReturnMaterial = async (
  data: IReturnMaterialsPayload,
) => {
  for (const item of data.return_materials) {
    const purchase = await Purchase.findById(item.return_purchase_id);
    
    if (!purchase) {
      throw new ApiError(
        httpStatus.NOT_FOUND,
        `Purchase with ID ${item.return_purchase_id} not found`
      );
    }

    const purchaseItem = purchase.purchase_items.find(
      (pi: IPurchaseItem) => pi.material_id.toString() === item.material_id.toString()
    );

    if (!purchaseItem) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        `Material ${item.material_id} not found in purchase ${item.return_purchase_id}`
      );
    }

    if (purchaseItem.remaining_quantity < item.return_quantity) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        `Insufficient quantity to return. Available: ${purchaseItem.remaining_quantity}, Requested: ${item.return_quantity}`
      );
    }
  }

  const groupedReturns = new Map<string, IReturnMaterialItems[]>();
  
  data.return_materials.forEach((item) => {
    const key = `${item.material_id.toString()}_${item.return_purchase_id.toString()}`;
    
    if (!groupedReturns.has(key)) {
      groupedReturns.set(key, []);
    }
    
    groupedReturns.get(key)!.push({
      material_id: item.material_id,
      return_quantity: item.return_quantity,
      return_price: item.return_price,
      return_purchase_id: item.return_purchase_id,
    });
  });

  const createdReturns: IReturnMaterials[] = [];
  
  for (const [key, returnItems] of groupedReturns) {
    const createdReturnItems = await ReturnMaterialsItems.insertMany(returnItems);
    
    const returnItemIds = createdReturnItems.map(item => item._id);
    
    for (const returnItemId of returnItemIds) {
      const returnMaterialDoc = {
        supplier_id: data.supplier_id,
        return_note: data.return_note,
        return_status: "pending",
        return_materials: returnItemId,
      };
      
      const savedReturn = await ReturnMaterials.create(returnMaterialDoc);
      createdReturns.push(savedReturn);
    }
  }

  const purchaseUpdates = new Map<string, Map<string, { quantity: number, returnIds: any[] }>>();
  
  for (const returnDoc of createdReturns) {
    const populatedReturn = await ReturnMaterials.findById(returnDoc._id)
      .populate('return_materials');
    
    if (!populatedReturn || !populatedReturn.return_materials) {
      continue;
    }
    
    const returnItem = populatedReturn.return_materials as any;
    const purchaseId = returnItem.return_purchase_id.toString();
    const materialId = returnItem.material_id.toString();
    
    if (!purchaseUpdates.has(purchaseId)) {
      purchaseUpdates.set(purchaseId, new Map());
    }
    
    const materialMap = purchaseUpdates.get(purchaseId)!;
    const current = materialMap.get(materialId) || { quantity: 0, returnIds: [] };
    
    materialMap.set(materialId, {
      quantity: current.quantity + returnItem.return_quantity,
      returnIds: [...current.returnIds, returnDoc._id]
    });
  }

  for (const [purchaseId, materialQuantities] of purchaseUpdates) {
    const purchase = await Purchase.findById(purchaseId);
    
    if (!purchase) {
      throw new ApiError(
        httpStatus.NOT_FOUND,
        `Purchase with ID ${purchaseId} not found`
      );
    }

    purchase.purchase_items.forEach((item: IPurchaseItem) => {
      const materialId = item.material_id.toString();
      
      if (materialQuantities.has(materialId)) {
        const { quantity: returnQty, returnIds } = materialQuantities.get(materialId)!;
        
        if (!item.return_ids) {
          item.return_ids = {
            return_id: [],
            return_quantity: 0,
          };
        }
        
        item.return_ids.return_id.push(...returnIds);
        item.return_ids.return_quantity += returnQty;
        item.remaining_quantity -= returnQty;
      }
    });

    if (!purchase.purchase_return) {
      purchase.purchase_return = [];
    }
    
    const returnIdsForPurchase = Array.from(materialQuantities.values())
      .flatMap(item => item.returnIds);
    purchase.purchase_return.push(...returnIdsForPurchase);

    await purchase.save();
  }

  return createdReturns;
};

export const ReturnMaterialService = {
    createReturnMaterial
}