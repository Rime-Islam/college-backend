import express from "express";
import { CustomerController } from "./customer.controller";
import { verifyToken } from "../../../helpers/verify.token";

const router = express.Router();

router.post("/", verifyToken("user_create"), CustomerController.createCustomer);

router.get(
  "/",
  // verifyToken("customer_list"),
  CustomerController.getAllCustomers
);

router.get(
  "/:id",
  // verifyToken("customer_show"),
  CustomerController.getSingleCustomer
);

router.patch(
  "/:id",
  // verifyToken("customer_update"),
  CustomerController.updateCustomer
);

router.delete(
  "/:id",
  // verifyToken("customer_delete"),
  CustomerController.deleteCustomer
);

router.get(
  "/payment/:customerId",
  CustomerController.getAllExpensesByCustomerId
);

export const CustomerRoutes = router;
