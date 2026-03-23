import express from "express";
import { getDashboardStats } from "../controllers/admin.controller.js";
import protect from "../middlewares/auth.middleware.js";
import isAdmin from "../middlewares/role.middleware.js";

const router = express.Router();

router.get("/dashboard", protect, isAdmin, getDashboardStats);

export default router;