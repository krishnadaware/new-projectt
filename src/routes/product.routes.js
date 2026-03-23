import express from "express";
import { createProduct , getAllProducts, getProductById, updateProduct, deleteProduct, addProductReview } from "../controllers/product.controller.js";
import protect from "../middlewares/auth.middleware.js";
import isAdmin from "../middlewares/role.middleware.js";

const router = express.Router();

router.post("/", protect, isAdmin, createProduct);
router.get("/", getAllProducts);
router.get("/:id", getProductById);

router.put("/:id", protect, isAdmin, updateProduct);

router.delete("/:id", protect, isAdmin, deleteProduct);

router.post("/:id/reviews", protect, addProductReview);

export default router;