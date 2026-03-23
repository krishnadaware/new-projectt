import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.routes.js";

import userRoutes from "./routes/user.routes.js";

import productRoutes from "./routes/product.routes.js";

import cartRoutes from "./routes/cart.routes.js";

import orderRoutes from "./routes/order.routes.js";

import adminRoutes from "./routes/admin.routes.js";

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// Test route
app.get("/", (req, res) => {
  res.send("Mini Amazon API is running...");
});
// Routes
app.use("/api/auth", authRoutes); //POST /api/auth/register

app.use("/api/users", userRoutes); //GET /api/users/me

app.use("/api/products", productRoutes); //POST /api/products

app.use("/api/cart", cartRoutes); //POST /api/cart 

app.use("/api/orders", orderRoutes); //POST /api/orders


app.use("/api/admin", adminRoutes); //GET /api/admin/dashboard

export default app;