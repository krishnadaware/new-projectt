import Order from "../models/Order.model.js";
import Cart from "../models/Cart.model.js";
import Product from "../models/Product.model.js";

// Create Order
export const createOrder = async (req, res) => {
  try {
    const { shippingAddress, paymentMethod } = req.body;

    // ✅ 0. Validate input
    if (!shippingAddress || !paymentMethod) {
      return res.status(400).json({ message: "Missing order details" });
    }

    // 1. Get user's cart
    const cart = await Cart.findOne({ user: req.user._id }).populate("items.product");

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    // 2. Convert cart items → orderItems
    const orderItems = cart.items.map((item) => ({
      product: item.product._id,
      name: item.product.name,
      image: item.product.image,
      price: item.product.price,
      quantity: item.quantity,
    }));

    // 3. Calculate prices
    const itemsPrice = orderItems.reduce(
      (acc, item) => acc + item.price * item.quantity,
      0
    );

    const taxPrice = itemsPrice * 0.1;
    const shippingPrice = itemsPrice > 1000 ? 0 : 100;
    const totalPrice = itemsPrice + taxPrice + shippingPrice;

    // ✅ 4. CHECK STOCK FIRST
    for (const item of orderItems) {
      const product = await Product.findById(item.product);

      if (!product || product.countInStock < item.quantity) {
        return res.status(400).json({
          message: `Not enough stock for ${item.name}`,
        });
      }
    }

    // ✅ 5. REDUCE STOCK
    for (const item of orderItems) {
      const product = await Product.findById(item.product);

      product.countInStock -= item.quantity;
      await product.save();
    }

    // ✅ 6. CREATE ORDER
    const order = await Order.create({
      user: req.user._id,
      orderItems,
      shippingAddress,
      paymentMethod,
      itemsPrice,
      taxPrice,
      shippingPrice,
      totalPrice,
    });

    // ✅ 7. CLEAR CART
    cart.items = [];
    await cart.save();

    res.status(201).json({
      message: "Order placed successfully",
      order,
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      count: orders.length,
      orders,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("user", "name email")
      .populate("orderItems.product", "name price image");

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    // 🔒 Only owner can access
    if (order.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    res.status(200).json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    const totalRevenue = orders.reduce(
      (acc, order) => acc + order.totalPrice,
      0
    );

    res.status(200).json({
      count: orders.length,
      totalRevenue,
      orders,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (!status) {
  return res.status(400).json({ message: "Status is required" });
}
    // Update status
    // Update status
// Convert status to lowercase
const normalizedStatus = status.toLowerCase();

// Update status
if (normalizedStatus === "paid") {
  order.isPaid = true;
  order.paidAt = Date.now();
}

if (normalizedStatus === "delivered") {
  order.isDelivered = true;
  order.deliveredAt = Date.now();
}
    const updatedOrder = await order.save();

    res.status(200).json({
      message: "Order updated",
      updatedOrder,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const markOrderAsPaid = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    order.isPaid = true;
    order.paidAt = Date.now();

    const updatedOrder = await order.save();

    res.status(200).json({
      message: "Payment successful",
      updatedOrder,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};