import { Types } from "mongoose";

export interface IRoleInterface {
  _id?: Types.ObjectId;

  role_name: string;
  role_publisher_id?: Types.ObjectId;
  role_updated_by?: Types.ObjectId;

  /** dashboard */
  dashboard_show?: boolean;

  /** user / admin */
  user_create?: boolean;
  user_update?: boolean;
  user_delete?: boolean;
  user_show?: boolean;

  admin_create?: boolean;
  admin_update?: boolean;
  admin_delete?: boolean;
  admin_show?: boolean;

  /** role permissions */
  role_create?: boolean;
  role_update?: boolean;
  role_delete?: boolean;
  role_show?: boolean;

  /** orders */
  order_create?: boolean;
  order_update?: boolean;
  order_delete?: boolean;
  order_show?: boolean;

  /** suppliers */
  supplier_create?: boolean;
  supplier_update?: boolean;
  supplier_delete?: boolean;
  supplier_show?: boolean;

  /** manufacture → material */
  material_create?: boolean;
  material_update?: boolean;
  material_delete?: boolean;
  material_show?: boolean;

  /** manufacture → purchase */
  purchase_create?: boolean;
  purchase_update?: boolean;
  purchase_delete?: boolean;
  purchase_show?: boolean;

  /** wallet */
  wallet_create?: boolean;
  wallet_show?: boolean;
  wallet_update?: boolean;
  wallet_delete?: boolean;

  /** site settings */
  site_setting_update?: boolean;
}
