import { Schema, model } from "mongoose";
import { IRoleInterface } from "./role.interface";

const roleSchema = new Schema<IRoleInterface>(
  {
    roleName: {
      type: String,
      required: true,
      trim: true,
    },

    rolePublisherId: {
      type: Schema.Types.ObjectId,
      ref: "users",
    },

    roleUpdatedBy: {
      type: Schema.Types.ObjectId,
      ref: "users",
    },

    /** -----------------------
     *   DASHBOARD
     * ----------------------- */
    dashboardShow: { type: Boolean, default: false },

    /** -----------------------
     *   USER / ADMIN
     * ----------------------- */
    userCreate: { type: Boolean, default: false },
    userUpdate: { type: Boolean, default: false },
    userDelete: { type: Boolean, default: false },
    userShow: { type: Boolean, default: false },

    adminCreate: { type: Boolean, default: false },
    adminUpdate: { type: Boolean, default: false },
    adminDelete: { type: Boolean, default: false },
    adminShow: { type: Boolean, default: false },


     //  ROLE PERMISSIONS
    roleCreate: { type: Boolean, default: false },
    roleUpdate: { type: Boolean, default: false },
    roleDelete: { type: Boolean, default: false },
    roleShow: { type: Boolean, default: false },

     //   ORDER MODULE
    orderCreate: { type: Boolean, default: false },
    orderUpdate: { type: Boolean, default: false },
    orderDelete: { type: Boolean, default: false },
    orderShow: { type: Boolean, default: false },
    orderList: { type: Boolean, default: false },

   
     //   SUPPLIER
     
    supplierCreate: { type: Boolean, default: false },
    supplierUpdate: { type: Boolean, default: false },
    supplierDelete: { type: Boolean, default: false },
    supplierShow: { type: Boolean, default: false },
    supplierList: { type: Boolean, default: false },

    //   MANUFACTURE → MATERIAL
    materialCreate: { type: Boolean, default: false },
    materialUpdate: { type: Boolean, default: false },
    materialDelete: { type: Boolean, default: false },
    materialShow: { type: Boolean, default: false },
    materialList: { type: Boolean, default: false },

    //   MANUFACTURE → PURCHASE
    purchaseCreate: { type: Boolean, default: false },
    purchaseUpdate: { type: Boolean, default: false },
    purchaseDelete: { type: Boolean, default: false },
    purchaseShow: { type: Boolean, default: false },
    purchaseList: { type: Boolean, default: false },

    //   SITE SETTINGS
    siteSettingUpdate: { type: Boolean, default: false },
  },
  {
    timestamps: true,
  }
);

const RoleModel = model<IRoleInterface>("roles", roleSchema);

export default RoleModel;
