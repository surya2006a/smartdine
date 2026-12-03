const Cart = require("../models/Cart");
const Food = require("../models/Food");

const addToCart = async (req, res) => {
try {
const {
foodId,
quantity,
selectedAddOns = [],
} = req.body;


    if (!quantity || quantity < 1) {
        return res.status(400).json({
            message: "Quantity must be at least 1",
        });
    }

    const food = await Food.findById(foodId);

    if (!food) {
        return res.status(404).json({
            message: "Food not found",
        });
    }

    if (!food.isAvailable) {
        return res.status(400).json({
            message: "Food is currently unavailable",
        });
    }

    const validAddOns = food.addOns || [];

    if (selectedAddOns.length > 0 && validAddOns.length === 0) {
        return res.status(400).json({
            message: "This item does not support add-ons",
        });
    }

    const validatedAddOns = [];

    for (const selected of selectedAddOns) {
        const addon = validAddOns.find(
            (a) =>
                a.name === selected.name &&
                a.price === selected.price
        );

        if (!addon) {
            return res.status(400).json({
                message: "Invalid add-on selected",
            });
        }

        validatedAddOns.push({
            name: addon.name,
            price: addon.price,
        });
    }

    let cart = await Cart.findOne({
        user: req.user._id,
    });

    if (!cart) {
        cart = await Cart.create({
            user: req.user._id,
            items: [],
        });
    }

   const itemIndex = cart.items.findIndex((item) => {
      if (item.food.toString() !== foodId) {
          return false;
      }

      const existingAddOns = item.selectedAddOns.map((a) => ({
          name: a.name,
          price: a.price,
      }));

      return (
          JSON.stringify(existingAddOns) ===
          JSON.stringify(validatedAddOns)
      );
  });

    if (itemIndex > -1) {
        cart.items[itemIndex].quantity += Number(quantity);
    } else {
        cart.items.push({
            food: foodId,
            quantity,
            selectedAddOns: validatedAddOns,
        });
    }

    await cart.save();
    await cart.populate("items.food");

    res.status(200).json(cart);
} catch (error) {
    res.status(500).json({
        message: error.message,
    });
}


};

const getCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({
      user: req.user._id,
    }).populate("items.food");
    
    if (!cart) {
      return res.status(200).json({
        items: [],
      });
    }
    cart.items = cart.items.filter(item => item.food);
    await cart.save();

    res.status(200).json(cart);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

const updateQuantity = async (req, res) => {
  try {
    const { itemId } = req.params;
    const { quantity } = req.body;

    if (quantity < 1) {
      return res.status(400).json({
        message: "Quantity must be at least 1",
      });
    }

    const cart = await Cart.findOne({
      user: req.user._id,
    });

    if (!cart) {
      return res.status(404).json({
        message: "Cart not found",
      });
    }

    const item = cart.items.id(itemId);

    if (!item) {
      return res.status(404).json({
        message: "Cart item not found",
      });
    }

    item.quantity = quantity;

    await cart.save();
    await cart.populate("items.food");

    res.status(200).json(cart);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

const removeFromCart = async (req, res) => {
  try {
    const { itemId } = req.params;

    const cart = await Cart.findOne({
      user: req.user._id,
    });

    if (!cart) {
      return res.status(404).json({
        message: "Cart not found",
      });
    }

    const item = cart.items.id(itemId);

    if (!item) {
      return res.status(404).json({
        message: "Cart item not found",
      });
    }

    cart.items.pull(itemId);

    await cart.save();
    await cart.populate("items.food");

    res.status(200).json(cart);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  addToCart,
  getCart,
  updateQuantity,
  removeFromCart,
};