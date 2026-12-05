const { test } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const createApp = require("../src/app");

// Create a temporary mock database for testing.
// These tests do not connect to your real PostgreSQL database.
function createTestApp() {
  const orders = [];
  let nextId = 1;

  const mockPool = {
    async query(sql, params = []) {
      if (sql.includes("SELECT 1")) {
        return { rows: [{ "?column?": 1 }] };
      }

      if (sql.includes("INSERT INTO orders")) {
        const order = {
          id: nextId++,
          customer_name: params[0],
          customer_phone: params[1],
          food_item: params[2],
          quantity: params[3],
          items: JSON.parse(params[4]),
          delivery_address: params[5],
          vendor_note: params[6],
          rider_instructions: params[7],
          payment_method: params[8],
          subtotal: params[9],
          delivery_fee: params[10],
          service_fee: params[11],
          tip_amount: params[12],
          total_price: params[13],
          order_status: "pending",
          created_at: new Date().toISOString(),
        };

        orders.push(order);
        return { rows: [order] };
      }

      if (sql.includes("SELECT * FROM orders ORDER BY")) {
        return {
          rows: [...orders].sort((a, b) => b.id - a.id),
        };
      }

      if (sql.includes("SELECT * FROM orders WHERE id")) {
        const order = orders.find(
          (item) => item.id === Number(params[0])
        );

        return { rows: order ? [order] : [] };
      }

      if (sql.includes("UPDATE orders")) {
        const order = orders.find(
          (item) => item.id === Number(params[1])
        );

        if (!order) {
          return { rows: [] };
        }

        order.order_status = params[0];
        return { rows: [order] };
      }

      throw new Error(`Unexpected SQL query: ${sql}`);
    },
  };

  return {
    app: createApp(mockPool),
    orders,
  };
}

// Test 1: API health check
test("GET /api/health returns healthy status", async () => {
  const { app } = createTestApp();

  const response = await request(app).get("/api/health");

  assert.equal(response.status, 200);
  assert.equal(response.body.status, "healthy");
});

// Test 2: Database health check
test("GET /api/health/database confirms database connection", async () => {
  const { app } = createTestApp();

  const response = await request(app).get("/api/health/database");

  assert.equal(response.status, 200);
  assert.equal(response.body.database, "connected");
});

// Test 3: Create a valid order
test("POST /api/orders creates a food order", async () => {
  const { app, orders } = createTestApp();

  const response = await request(app)
    .post("/api/orders")
    .send({
      customer_name: "Test Customer",
      items: [
        {
          id: 1,
          name: "Jollof Rice",
          price: 2500,
          quantity: 2,
        },
      ],
    });

  assert.equal(response.status, 201);
  assert.equal(response.body.order.customer_name, "Test Customer");
  assert.equal(response.body.order.total_price, 6300);
  assert.equal(orders.length, 1);
});

// Test 4: Reject an order without a customer name
test("POST /api/orders rejects missing customer name", async () => {
  const { app } = createTestApp();

  const response = await request(app)
    .post("/api/orders")
    .send({
      items: [{ name: "Jollof Rice", price: 2500, quantity: 1 }],
    });

  assert.equal(response.status, 400);
  assert.equal(response.body.message, "Customer name is required");
});

// Test 5: Reject an order without food items
test("POST /api/orders rejects an empty items list", async () => {
  const { app } = createTestApp();

  const response = await request(app)
    .post("/api/orders")
    .send({
      customer_name: "Test Customer",
      items: [],
    });

  assert.equal(response.status, 400);
  assert.equal(response.body.message, "Please add at least one food item");
});

// Test 6: Retrieve all orders
test("GET /api/orders retrieves all orders", async () => {
  const { app } = createTestApp();

  await request(app).post("/api/orders").send({
    customer_name: "Test Customer",
    items: [{ name: "Jollof Rice", price: 2500, quantity: 1 }],
  });

  const response = await request(app).get("/api/orders");

  assert.equal(response.status, 200);
  assert.equal(response.body.orders.length, 1);
});

// Test 7: Retrieve one order
test("GET /api/orders/:id retrieves an existing order", async () => {
  const { app } = createTestApp();

  await request(app).post("/api/orders").send({
    customer_name: "Test Customer",
    items: [{ name: "Jollof Rice", price: 2500, quantity: 1 }],
  });

  const response = await request(app).get("/api/orders/1");

  assert.equal(response.status, 200);
  assert.equal(response.body.order.id, 1);
});

// Test 8: Reject an invalid order ID
test("GET /api/orders/:id rejects an invalid ID", async () => {
  const { app } = createTestApp();

  const response = await request(app).get("/api/orders/abc");

  assert.equal(response.status, 400);
  assert.equal(response.body.message, "Invalid order ID");
});

// Test 9: Return 404 for an order that does not exist
test("GET /api/orders/:id returns 404 for a missing order", async () => {
  const { app } = createTestApp();

  const response = await request(app).get("/api/orders/999");

  assert.equal(response.status, 404);
  assert.equal(response.body.message, "Order not found");
});

// Test 10: Update an order status
test("PATCH /api/orders/:id/status updates an order", async () => {
  const { app } = createTestApp();

  await request(app).post("/api/orders").send({
    customer_name: "Test Customer",
    items: [{ name: "Jollof Rice", price: 2500, quantity: 1 }],
  });

  const response = await request(app)
    .patch("/api/orders/1/status")
    .send({ order_status: "preparing" });

  assert.equal(response.status, 200);
  assert.equal(response.body.order.order_status, "preparing");
});

// Test 11: Reject an invalid order status
test("PATCH /api/orders/:id/status rejects an invalid status", async () => {
  const { app } = createTestApp();

  const response = await request(app)
    .patch("/api/orders/1/status")
    .send({ order_status: "flying" });

  assert.equal(response.status, 400);
  assert.equal(response.body.message, "Invalid order status");
});

// Test 12: Return 404 when updating a missing order
test("PATCH /api/orders/:id/status returns 404 for a missing order", async () => {
  const { app } = createTestApp();

  const response = await request(app)
    .patch("/api/orders/999/status")
    .send({ order_status: "preparing" });

  assert.equal(response.status, 404);
  assert.equal(response.body.message, "Order not found");
});
