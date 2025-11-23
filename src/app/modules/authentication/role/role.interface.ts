import { Types } from "mongoose";

export interface IRoleInterface {
  _id?: Types.ObjectId;

  roleName: string;
  rolePublisherId?: Types.ObjectId;
  roleUpdatedBy?: Types.ObjectId;

  /** DASHBOARD */
  dashboardShow?: boolean;

  /** USER / ADMIN */
  userCreate?: boolean;
  userUpdate?: boolean;
  userDelete?: boolean;
  userShow?: boolean;

  adminCreate?: boolean;
  adminUpdate?: boolean;
  adminDelete?: boolean;
  adminShow?: boolean;

  /** ROLE PERMISSIONS */
  roleCreate?: boolean;
  roleUpdate?: boolean;
  roleDelete?: boolean;
  roleShow?: boolean;

  /** ORDERS */
  orderCreate?: boolean;
  orderUpdate?: boolean;
  orderDelete?: boolean;
  orderShow?: boolean;

  /** SUPPLIERS */
  supplierCreate?: boolean;
  supplierUpdate?: boolean;
  supplierDelete?: boolean;
  supplierShow?: boolean;

  /** MANUFACTURE → MATERIAL */
  materialCreate?: boolean;
  materialUpdate?: boolean;
  materialDelete?: boolean;
  materialShow?: boolean;

  /** MANUFACTURE → PURCHASE */
  purchaseCreate?: boolean;
  purchaseUpdate?: boolean;
  purchaseDelete?: boolean;
  purchaseShow?: boolean;
  /** MANUFACTURE → PURCHASE */
  walletCreate?: boolean;
  walletShow?: boolean;
  walletUpdate?: boolean;
  walletDelete?: boolean;

  /** SITE SETTINGS */
  siteSettingUpdate?: boolean;
}
