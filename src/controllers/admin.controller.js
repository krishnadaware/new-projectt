import User from "../models/User.model.js";
import Order from "../models/Order.model.js";

export const getDashboardStats = async (req, res) => {
  try {
    // ✅ Total users
    const totalUsers = await User.countDocuments();

    // ✅ ONLY PAID ORDERS
    const paidOrders = await Order.find({ isPaid: true })
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    // ✅ Total paid orders count
    const totalOrders = paidOrders.length;

    // ✅ Total revenue (only paid)
    const totalRevenue = paidOrders.reduce(
      (acc, order) => acc + order.totalPrice,
      0
    );

    // ✅ Latest users
    const latestUsers = await User.find()
      .select("name email createdAt")
      .sort({ createdAt: -1 })
      .limit(5);

    // ✅ Latest paid orders
    const latestOrders = paidOrders.slice(0, 5);

    res.status(200).json({
      totalUsers,
      totalOrders,
      totalRevenue,
      latestUsers,
      latestOrders,
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};