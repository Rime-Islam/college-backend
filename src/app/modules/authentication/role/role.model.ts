import { Schema, model } from "mongoose";
import { IRoleInterface } from "./role.interface";

const roleSchema = new Schema<IRoleInterface>(
  {
  role_name: {
  type: String,
  required: true,
  trim: true,
},

role_publisher_id: {
  type: Schema.Types.ObjectId,
  ref: "users",
  required: true,
},

role_updated_by: {
  type: Schema.Types.ObjectId,
  ref: "users",
},

// DASHBOARD
dashboard_show: { type: Boolean, default: false },

// USER / ADMIN
user_create: { type: Boolean, default: false },
user_update: { type: Boolean, default: false },
user_delete: { type: Boolean, default: false },
user_show: { type: Boolean, default: false },

admin_create: { type: Boolean, default: false },
admin_update: { type: Boolean, default: false },
admin_delete: { type: Boolean, default: false },
admin_show: { type: Boolean, default: false },

// ROLE PERMISSIONS
role_create: { type: Boolean, default: false },
role_update: { type: Boolean, default: false },
role_delete: { type: Boolean, default: false },
role_show: { type: Boolean, default: false },

// ORDER MODULE
order_create: { type: Boolean, default: false },
order_update: { type: Boolean, default: false },
order_delete: { type: Boolean, default: false },
order_show: { type: Boolean, default: false }, 

// SUPPLIER
supplier_create: { type: Boolean, default: false },
supplier_update: { type: Boolean, default: false },
supplier_delete: { type: Boolean, default: false },
supplier_show: { type: Boolean, default: false }, 

// MANUFACTURE → MATERIAL
material_create: { type: Boolean, default: false },
material_update: { type: Boolean, default: false },
material_delete: { type: Boolean, default: false },
material_show: { type: Boolean, default: false }, 

// MANUFACTURE → PURCHASE
purchase_create: { type: Boolean, default: false },
purchase_update: { type: Boolean, default: false },
purchase_delete: { type: Boolean, default: false },
purchase_show: { type: Boolean, default: false }, 

// SITE SETTINGS
site_setting_update: { type: Boolean, default: false },

  },
  {
    timestamps: true,
  }
);

const RoleModel = model<IRoleInterface>("roles", roleSchema);

export default RoleModel;
