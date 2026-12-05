const express = require("express");

function createOrderRouter(pool) {
  const router = express.Router();

  // Create a new food order
  router.post("/", async (req, res) => {
    try {
      const {
        customer_name,
        customer_phone,
        items,
        food_item,
        delivery_address,
        vendor_note,
        rider_instructions,
        payment_method,
        delivery_fee = 1000,
        service_fee = 300,
        tip_amount = 0,
      } = req.body;

      if (!customer_name || !customer_name.trim()) {
        return res.status(400).json({
          message: "Customer name is required",
        });
      }

      if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
          message: "Please add at least one food item",
        });
      }

      const orderItems = items.map((item) => ({
        id: item.id,
        name: item.name,
        price: Number(item.price),
        quantity: Number(item.quantity),
      }));

      const invalidItem = orderItems.some(
        (item) =>
          !item.name ||
          !Number.isFinite(item.price) ||
          item.price < 0 ||
          !Number.isInteger(item.quantity) ||
          item.quantity < 1
      );

      if (invalidItem) {
        return res.status(400).json({
          message: "One or more food items have invalid details",
        });
      }

      const subtotal = orderItems.reduce(
        (total, item) => total + item.price * item.quantity,
        0
      );

      const fees = [delivery_fee, service_fee, tip_amount].map(Number);

      if (fees.some((fee) => !Number.isFinite(fee) || fee < 0)) {
        return res.status(400).json({
          message: "Invalid delivery fee, service fee or tip amount",
        });
      }

      const [deliveryFee, serviceFee, tipAmount] = fees;
      const totalPrice = subtotal + deliveryFee + serviceFee + tipAmount;

      const totalQuantity = orderItems.reduce(
        (total, item) => total + item.quantity,
        0
      );

      const foodSummary = orderItems.map((item) => item.name).join(", ");

      const result = await pool.query(
        `INSERT INTO orders (
          customer_name,
          customer_phone,
          food_item,
          quantity,
          items,
          delivery_address,
          vendor_note,
          rider_instructions,
          payment_method,
          subtotal,
          delivery_fee,
          service_fee,
          tip_amount,
          total_price
        )
        VALUES (
          $1, $2, $3, $4, $5, $6, $7,
          $8, $9, $10, $11, $12, $13, $14
        )
        RETURNING *`,
        [
          customer_name.trim(),
          customer_phone || null,
          food_item || foodSummary,
          totalQuantity,
          JSON.stringify(orderItems),
          delivery_address || null,
          vendor_note || null,
          rider_instructions || null,
          payment_method || "pay-on-delivery",
          subtotal,
          deliveryFee,
          serviceFee,
          tipAmount,
          totalPrice,
        ]
      );

      res.status(201).json({
        message: "Order created successfully",
        order: result.rows[0],
      });
    } catch (error) {
      console.error("Error creating order:", error.message);
      res.status(500).json({
        message: "Unable to create order",
      });
    }
  });

  // Get all food orders
  router.get("/", async (req, res) => {
    try {
      const result = await pool.query(
        "SELECT * FROM orders ORDER BY created_at DESC"
      );

      res.status(200).json({
        message: "Orders retrieved successfully",
        orders: result.rows,
      });
    } catch (error) {
      console.error("Error retrieving orders:", error.message);
      res.status(500).json({
        message: "Unable to retrieve orders",
      });
    }
  });

  // Get one food order by ID
  router.get("/:id", async (req, res) => {
    try {
      const { id } = req.params;

      if (!Number.isInteger(Number(id)) || Number(id) < 1) {
        return res.status(400).json({
          message: "Invalid order ID",
        });
      }

      const result = await pool.query(
        "SELECT * FROM orders WHERE id = $1",
        [id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({
          message: "Order not found",
        });
      }

      res.status(200).json({
        message: "Order retrieved successfully",
        order: result.rows[0],
      });
    } catch (error) {
      console.error("Error retrieving order:", error.message);
      res.status(500).json({
        message: "Unable to retrieve order",
      });
    }
  });

  // Admin: Update an order's status
  router.patch("/:id/status", async (req, res) => {
    try {
      const { id } = req.params;
      const { order_status } = req.body;

      const allowedStatuses = [
        "pending",
        "confirmed",
        "preparing",
        "ready",
        "delivered",
        "cancelled",
      ];

      if (!Number.isInteger(Number(id)) || Number(id) < 1) {
        return res.status(400).json({
          message: "Invalid order ID",
        });
      }

      if (!allowedStatuses.includes(order_status)) {
        return res.status(400).json({
          message: "Invalid order status",
          allowedStatuses,
        });
      }

      const result = await pool.query(
        `UPDATE orders
         SET order_status = $1, updated_at = CURRENT_TIMESTAMP
         WHERE id = $2
         RETURNING *`,
        [order_status, id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({
          message: "Order not found",
        });
      }

      res.status(200).json({
        message: "Order status updated successfully",
        order: result.rows[0],
      });
    } catch (error) {
      console.error("Error updating order status:", error.message);
      res.status(500).json({
        message: "Unable to update order status",
      });
    }
  });

  return router;
}

module.exports = createOrderRouter;
