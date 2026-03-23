import express from "express";
import { 
  createOrder, 
  getMyOrders, 
  getOrderById, 
  getAllOrders, 
  updateOrderStatus,
  markOrderAsPaid
} from "../controllers/order.controller.js";
import protect from "../middlewares/auth.middleware.js";
import isAdmin  from "../middlewares/role.middleware.js";

const router = express.Router();

router.post("/", protect, createOrder);

router.get("/my", protect, getMyOrders);

router.get("/admin/orders", protect, isAdmin , getAllOrders);

router.get("/:id", protect, getOrderById);

router.put("/admin/orders/:id", protect, isAdmin, updateOrderStatus);

router.put("/:id/pay", protect, markOrderAsPaid);

export default router;