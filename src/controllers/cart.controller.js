import Cart from "../models/Cart.model.js";

export const addToCart = async (req, res) => {
  try {
    const { productId, quantity } = req.body;

    let cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      cart = new Cart({
        user: req.user._id,
        items: [{ product: productId, quantity }]
      });
    } else {
      const itemIndex = cart.items.findIndex(
        (item) => item.product.toString() === productId
      );

      if (itemIndex > -1) {
        cart.items[itemIndex].quantity += quantity;
      } else {
        cart.items.push({ product: productId, quantity });
      }
    }

    await cart.save();

    res.json({
      message: "Product added to cart",
      cart
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getCart = async (req, res) => {
  try {

    const cart = await Cart.findOne({ user: req.user._id })
      .populate("items.product");

    if (!cart) {
      return res.json({
        message: "Cart is empty",
        items: []
      });
    }

    res.json(cart);

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }
};

//to remove item from cart 

export const removeFromCart = async (req, res) => {
  try {

    const { productId } = req.body;

    const cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    const itemIndex = cart.items.findIndex(
      (item) => item.product.toString() === productId
    );

    if (itemIndex > -1) {

      // If quantity > 1 → decrease
      if (cart.items[itemIndex].quantity > 1) {
        cart.items[itemIndex].quantity -= 1;
      } else {
        // If quantity = 1 → remove item
        cart.items.splice(itemIndex, 1);
      }

    }

    await cart.save();

    res.json({
      message: "Cart updated",
      cart
    });

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }
};