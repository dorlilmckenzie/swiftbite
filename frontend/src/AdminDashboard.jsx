
import { useCallback, useEffect, useMemo, useState } from "react";
import "./AdminDashboard.css";

const API_URL = "/api/orders";

const statuses = [
  "pending",
  "confirmed",
  "preparing",
  "ready",
  "delivered",
  "cancelled",
];

const money = (amount) =>
  `₦${Number(amount || 0).toLocaleString("en-NG")}`;

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  return new Date(date).toLocaleString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

function AdminDashboard() {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState(false);

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Unable to retrieve orders.");
      }

      const data = await response.json();
      const fetchedOrders = data.orders || [];

      setOrders(fetchedOrders);

      setSelectedOrder((current) =>
        current
          ? fetchedOrders.find((order) => order.id === current.id) || null
          : null
      );
    } catch (err) {
      setError(err.message || "Something went wrong while loading orders.");
    } finally {
      setLoading(false);
    }
  }, []);

    useEffect(() => {
    let isActive = true;

    const loadOrders = async () => {
      try {
        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error("Unable to retrieve orders.");
        }

        const data = await response.json();
        const fetchedOrders = data.orders || [];

        if (isActive) {
          setOrders(fetchedOrders);
          setSelectedOrder((current) =>
            current
              ? fetchedOrders.find((order) => order.id === current.id) || null
              : null
          );
          setError("");
        }
      } catch (err) {
        if (isActive) {
          setError(err.message || "Something went wrong while loading orders.");
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    loadOrders();

    return () => {
      isActive = false;
    };
  }, []);

  const stats = useMemo(() => {
    const pending = orders.filter(
      (order) => order.order_status === "pending"
    ).length;

    const completed = orders.filter(
      (order) => order.order_status === "delivered"
    ).length;

    const revenue = orders
      .filter((order) => order.order_status === "delivered")
      .reduce(
        (total, order) => total + Number(order.total_price || 0),
        0
      );

    return {
      total: orders.length,
      pending,
      completed,
      revenue,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const searchTerm = search.trim().toLowerCase();

      const matchesSearch =
        String(order.id).includes(searchTerm) ||
        (order.customer_name || "").toLowerCase().includes(searchTerm) ||
        (order.customer_phone || "").toLowerCase().includes(searchTerm);

      const matchesStatus =
        statusFilter === "all" || order.order_status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [orders, search, statusFilter]);

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      setUpdating(true);
      setError("");

      const response = await fetch(`${API_URL}/${orderId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ order_status: newStatus }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update order status.");
      }

      setOrders((current) =>
        current.map((order) =>
          order.id === orderId ? data.order : order
        )
      );

      setSelectedOrder(data.order);
    } catch (err) {
      setError(err.message || "Unable to update order status.");
    } finally {
      setUpdating(false);
    }
  };

  const getOrderItems = (order) => {
    if (Array.isArray(order.items)) return order.items;

    return order.food_item
      ? [{
          name: order.food_item,
          quantity: order.quantity || 1,
          price: 0,
        }]
      : [];
  };

  return (
    <main className="admin-dashboard">
      <header className="admin-header">
        <div>
          <span className="admin-eyebrow">SWIFTBITE MANAGEMENT</span>
          <h1>Order Management</h1>
          <p>Manage customer orders and track their progress.</p>
        </div>

        <button
          className="admin-refresh"
          onClick={fetchOrders}
          disabled={loading}
        >
          ↻ {loading ? "Refreshing..." : "Refresh orders"}
        </button>
      </header>

      {error && (
        <div className="admin-error" role="alert">
          {error}
        </div>
      )}

      <section className="admin-stats">
        <article className="admin-stat-card">
          <span>Total orders</span>
          <strong>{stats.total}</strong>
          <small>All customer orders</small>
        </article>

        <article className="admin-stat-card">
          <span>Pending orders</span>
          <strong>{stats.pending}</strong>
          <small>Awaiting confirmation</small>
        </article>

        <article className="admin-stat-card">
          <span>Delivered orders</span>
          <strong>{stats.completed}</strong>
          <small>Successfully completed</small>
        </article>

        <article className="admin-stat-card">
          <span>Delivered revenue</span>
          <strong>{money(stats.revenue)}</strong>
          <small>From delivered orders</small>
        </article>
      </section>

      <section className="admin-orders-section">
        <div className="admin-section-heading">
          <div>
            <h2>Customer orders</h2>
            <p>View and manage all orders received.</p>
          </div>

          <span>{filteredOrders.length} orders</span>
        </div>

        <div className="admin-filters">
          <input
            type="search"
            placeholder="Search by order ID, customer or phone..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="all">All statuses</option>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="admin-empty-state">Loading orders...</div>
        ) : filteredOrders.length === 0 ? (
          <div className="admin-empty-state">
            <h3>No orders found</h3>
            <p>Try changing your search or status filter.</p>
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-orders-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order.id}>
                    <td>#{order.id}</td>
                    <td>
                      <strong>{order.customer_name}</strong>
                      <small>{order.customer_phone || "No phone number"}</small>
                    </td>
                    <td>{getOrderItems(order).length} item types</td>
                    <td>{money(order.total_price)}</td>
                    <td>
                      <span className={`admin-status status-${order.order_status}`}>
                        {order.order_status}
                      </span>
                    </td>
                    <td>{formatDate(order.created_at)}</td>
                    <td>
                      <button
                        className="admin-view-button"
                        onClick={() => setSelectedOrder(order)}
                      >
                        View details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selectedOrder && (
        <div
          className="admin-modal-backdrop"
          onClick={() => setSelectedOrder(null)}
        >
          <section
            className="admin-order-panel"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-panel-heading">
              <div>
                <span className="admin-eyebrow">ORDER DETAILS</span>
                <h2>Order #{selectedOrder.id}</h2>
                <p>{formatDate(selectedOrder.created_at)}</p>
              </div>

              <button
                className="admin-panel-close"
                onClick={() => setSelectedOrder(null)}
                aria-label="Close order details"
              >
                ×
              </button>
            </div>

            <div className="admin-order-status-banner">
              <div>
                <span>Current order status</span>
                <strong className={`admin-status status-${selectedOrder.order_status}`}>
                  {selectedOrder.order_status}
                </strong>
              </div>
            </div>

            <div className="admin-detail-section">
              <div className="admin-detail-title">
                <span>01</span>
                <h3>Order items</h3>
              </div>

              <div className="admin-items-card">
                {getOrderItems(selectedOrder).map((item, index) => (
                  <div
                    className="admin-product-row"
                    key={`${item.id || item.name}-${index}`}
                  >
                    <div className="admin-product-icon">🍽️</div>
                    <div className="admin-product-info">
                      <strong>{item.name}</strong>
                      <span>Quantity: {item.quantity}</span>
                    </div>
                    <strong className="admin-product-price">
                      {item.price
                        ? money(item.price * item.quantity)
                        : "—"}
                    </strong>
                  </div>
                ))}
              </div>
            </div>

            <div className="admin-detail-section">
              <div className="admin-detail-title">
                <span>02</span>
                <h3>Payment summary</h3>
              </div>

              <div className="admin-payment-card">
                <div className="admin-payment-row">
                  <span>Subtotal</span>
                  <strong>{money(selectedOrder.subtotal)}</strong>
                </div>

                <div className="admin-payment-row">
                  <span>Delivery fee</span>
                  <strong>{money(selectedOrder.delivery_fee)}</strong>
                </div>

                <div className="admin-payment-row">
                  <span>Service fee</span>
                  <strong>{money(selectedOrder.service_fee)}</strong>
                </div>

                <div className="admin-payment-row">
                  <span>Rider tip</span>
                  <strong>{money(selectedOrder.tip_amount)}</strong>
                </div>

                <div className="admin-payment-total">
                  <span>Total amount</span>
                  <strong>{money(selectedOrder.total_price)}</strong>
                </div>

                <div className="admin-payment-meta">
                  <div>
                    <span>Payment method</span>
                    <strong>{selectedOrder.payment_method || "Not provided"}</strong>
                  </div>
                  <div>
                    <span>Payment status</span>
                    <strong>{selectedOrder.payment_status || "Unspecified"}</strong>
                  </div>
                </div>
              </div>
            </div>

            <div className="admin-detail-section">
              <div className="admin-detail-title">
                <span>03</span>
                <h3>Customer information</h3>
              </div>

              <div className="admin-customer-card">
                <div className="admin-customer-field">
                  <span>Customer name</span>
                  <strong>{selectedOrder.customer_name}</strong>
                </div>

                <div className="admin-customer-field">
                  <span>Phone number</span>
                  <strong>{selectedOrder.customer_phone || "Not provided"}</strong>
                </div>

                <div className="admin-customer-field admin-address-field">
                  <span>Delivery address</span>
                  <strong>{selectedOrder.delivery_address || "Not provided"}</strong>
                </div>
              </div>
            </div>

            <div className="admin-detail-section">
              <div className="admin-detail-title">
                <span>04</span>
                <h3>Additional instructions</h3>
              </div>

              <div className="admin-instruction-card">
                <div>
                  <span>Restaurant note</span>
                  <p>{selectedOrder.vendor_note || "No restaurant note provided."}</p>
                </div>

                <div>
                  <span>Rider instructions</span>
                  <p>{selectedOrder.rider_instructions || "No rider instructions provided."}</p>
                </div>
              </div>
            </div>

            <div className="admin-status-update-section">
              <div className="admin-detail-title">
                <span>05</span>
                <h3>Update order status</h3>
              </div>

              <p>Change the current status to update the customer's order progress.</p>

              <select
                value={selectedOrder.order_status}
                onChange={(event) =>
                  updateOrderStatus(selectedOrder.id, event.target.value)
                }
                disabled={updating}
              >
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </option>
                ))}
              </select>

              {updating && <small>Updating order status...</small>}
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

export default AdminDashboard;
