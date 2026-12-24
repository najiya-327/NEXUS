
import { useEffect, useState } from "react";
import "./App.css";

const API = "/api";

const shipmentStatuses = [
  "Registered",
  "Dispatched",
  "In Transit",
  "Out for Delivery",
  "Delivered",
  "Delayed",
];

function App() {
  const [dashboard, setDashboard] = useState(null);
  const [shipments, setShipments] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [reports, setReports] = useState(null);
  const [delayPredictions, setDelayPredictions] = useState(null);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [shipmentForm, setShipmentForm] = useState({
    tracking_number: "",
    product_name: "",
    origin: "",
    destination: "",
    expected_delivery: "",
  });

  const [locationForm, setLocationForm] = useState({
    tracking_number: "",
    location: "",
  });

  const [inventoryForm, setInventoryForm] = useState({
    product_name: "",
    warehouse_name: "",
    quantity: "",
    low_stock_threshold: "",
  });

  const [stockUpdates, setStockUpdates] = useState({});

  // Load dashboard, shipment, inventory, reports and predictions
  async function loadData() {
    try {
      const [
        dashboardRes,
        shipmentRes,
        inventoryRes,
        reportsRes,
        predictionRes,
      ] = await Promise.all([
        fetch(`${API}/dashboard`),
        fetch(`${API}/shipments`),
        fetch(`${API}/inventory`),
        fetch(`${API}/reports`),
        fetch(`${API}/delay-predictions`),
      ]);

      if (
        !dashboardRes.ok ||
        !shipmentRes.ok ||
        !inventoryRes.ok ||
        !reportsRes.ok ||
        !predictionRes.ok
      ) {
        throw new Error("Unable to load NEXUS data.");
      }

      const dashboardData = await dashboardRes.json();
      const shipmentData = await shipmentRes.json();
      const inventoryData = await inventoryRes.json();
      const reportsData = await reportsRes.json();
      const predictionData = await predictionRes.json();

      setDashboard(dashboardData);
      setShipments(shipmentData);
      setInventory(inventoryData);
      setReports(reportsData);
      setDelayPredictions(predictionData);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function showMessage(text) {
    setMessage(text);
    setError("");

    setTimeout(() => setMessage(""), 4000);
  }

  function showError(text) {
    setError(text);
    setMessage("");

    setTimeout(() => setError(""), 5000);
  }

  // Register shipment
  async function registerShipment(event) {
    event.preventDefault();

    try {
      const response = await fetch(`${API}/shipments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(shipmentForm),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Shipment registration failed.");
      }

      setShipmentForm({
        tracking_number: "",
        product_name: "",
        origin: "",
        destination: "",
        expected_delivery: "",
      });

      showMessage("Shipment registered successfully!");
      await loadData();
    } catch (err) {
      showError(err.message);
    }
  }

  // Update shipment status
  async function updateStatus(trackingNumber, newStatus) {
    try {
      const response = await fetch(
        `${API}/shipments/${trackingNumber}/status`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ new_status: newStatus }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Status update failed.");
      }

      showMessage("Shipment status updated successfully!");
      await loadData();
    } catch (err) {
      showError(err.message);
    }
  }

  // Update shipment location
  async function updateLocation(event) {
    event.preventDefault();

    try {
      const response = await fetch(
        `${API}/shipments/${locationForm.tracking_number}/location`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            location: locationForm.location.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Location update failed.");
      }

      setLocationForm({
        tracking_number: "",
        location: "",
      });

      showMessage("Shipment location updated successfully!");
      await loadData();
    } catch (err) {
      showError(err.message);
    }
  }

  // Register inventory
  async function registerInventory(event) {
    event.preventDefault();

    try {
      const response = await fetch(`${API}/inventory`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_name: inventoryForm.product_name,
          warehouse_name: inventoryForm.warehouse_name,
          quantity: Number(inventoryForm.quantity),
          low_stock_threshold: Number(
            inventoryForm.low_stock_threshold
          ),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Inventory registration failed.");
      }

      setInventoryForm({
        product_name: "",
        warehouse_name: "",
        quantity: "",
        low_stock_threshold: "",
      });

      showMessage("Inventory item registered successfully!");
      await loadData();
    } catch (err) {
      showError(err.message);
    }
  }

  // Update inventory quantity
  async function updateInventoryQuantity(inventoryId) {
    const quantity = stockUpdates[inventoryId];

    if (quantity === undefined || quantity === "") {
      showError("Please enter a stock quantity.");
      return;
    }

    try {
      const response = await fetch(
        `${API}/inventory/${inventoryId}/quantity`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ quantity: Number(quantity) }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Stock update failed.");
      }

      setStockUpdates((previous) => ({
        ...previous,
        [inventoryId]: "",
      }));

      showMessage("Inventory quantity updated successfully!");
      await loadData();
    } catch (err) {
      showError(err.message);
    }
  }

  const shipmentSummary = dashboard?.shipment_summary || {};
  const inventorySummary = dashboard?.inventory_summary || {};
  const lowStockItems = dashboard?.alerts?.low_stock_alerts || [];

  const shipmentReport = reports?.shipment_report || {};
  const inventoryReport = reports?.inventory_report || {};

  const predictionSummary = delayPredictions?.summary || {};
  const predictions = delayPredictions?.predictions || [];

  function getPredictionClass(prediction) {
    switch (prediction) {
      case "Delivered":
        return "prediction-delivered";
      case "On Track":
        return "prediction-on-track";
      case "At Risk":
        return "prediction-at-risk";
      case "Due Today":
        return "prediction-due";
      case "Overdue":
        return "prediction-overdue";
      default:
        return "";
    }
  }

  // Format delivery date information correctly
  function formatDaysRemaining(item) {
    const days = item.days_until_delivery;
    const absoluteDays = Math.abs(days);

    if (item.current_status === "Delivered" && days < 0) {
      return `${absoluteDays} ${
        absoluteDays === 1 ? "day" : "days"
      } past expected date`;
    }

    if (days < 0) {
      return `${absoluteDays} ${
        absoluteDays === 1 ? "day" : "days"
      } overdue`;
    }

    return `${days} ${days === 1 ? "day" : "days"}`;
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <div>
          <h1>NEXUS</h1>
          <p>
            Intelligent Supply Chain Visibility and Operations Platform
          </p>
        </div>

        <span className="system-status">● System Online</span>
      </header>

      <main>
        <section className="welcome-section">
          <h2>Welcome to NEXUS</h2>
          <p>
            Track shipments, monitor inventory and manage daily operations.
          </p>
        </section>

        {message && <div className="success-message">{message}</div>}
        {error && <div className="error-message">{error}</div>}

        {/* Shipment Overview */}
        <section className="dashboard-section">
          <h2>Shipment Overview</h2>

          <div className="stats-grid">
            <div className="stat-card">
              <h3>Total Shipments</h3>
              <p>{shipmentSummary.total_shipments ?? 0}</p>
            </div>

            <div className="stat-card">
              <h3>In Transit</h3>
              <p>{shipmentSummary.in_transit ?? 0}</p>
            </div>

            <div className="stat-card">
              <h3>Delayed</h3>
              <p>{shipmentSummary.delayed ?? 0}</p>
            </div>

            <div className="stat-card">
              <h3>Delivered</h3>
              <p>{shipmentSummary.delivered ?? 0}</p>
            </div>
          </div>
        </section>

        {/* Delivery Delay Prediction */}
        <section className="dashboard-section">
          <h2>Delivery Delay Prediction</h2>

          <p>
            Shipment delivery risks based on expected delivery dates
            and current shipment status.
          </p>

          {delayPredictions ? (
            <>
              <div className="stats-grid">
                <div className="stat-card">
                  <h3>On Track</h3>
                  <p>{predictionSummary["On Track"] ?? 0}</p>
                </div>

                <div className="stat-card">
                  <h3>At Risk</h3>
                  <p>{predictionSummary["At Risk"] ?? 0}</p>
                </div>

                <div className="stat-card">
                  <h3>Due Today</h3>
                  <p>{predictionSummary["Due Today"] ?? 0}</p>
                </div>

                <div className="stat-card">
                  <h3>Overdue</h3>
                  <p>{predictionSummary["Overdue"] ?? 0}</p>
                </div>

                <div className="stat-card">
                  <h3>Delivered</h3>
                  <p>{predictionSummary["Delivered"] ?? 0}</p>
                </div>
              </div>

              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Tracking Number</th>
                      <th>Product</th>
                      <th>Destination</th>
                      <th>Expected Delivery</th>
                      <th>Days Remaining</th>
                      <th>Current Status</th>
                      <th>Delivery Prediction</th>
                    </tr>
                  </thead>

                  <tbody>
                    {predictions.map((item) => (
                      <tr key={item.tracking_number}>
                        <td>{item.tracking_number}</td>
                        <td>{item.product_name}</td>
                        <td>{item.destination}</td>
                        <td>{item.expected_delivery}</td>
                        <td>{formatDaysRemaining(item)}</td>
                        <td>{item.current_status}</td>
                        <td>
                          <span
                            className={`prediction-label ${getPredictionClass(
                              item.delivery_prediction
                            )}`}
                          >
                            {item.delivery_prediction}
                          </span>
                        </td>
                      </tr>
                    ))}

                    {predictions.length === 0 && (
                      <tr>
                        <td colSpan="7">
                          No shipment predictions available.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <p>
                <strong>Generated:</strong>{" "}
                {delayPredictions.generated_date}
              </p>
            </>
          ) : (
            <p>Loading delivery predictions...</p>
          )}
        </section>

        {/* Inventory Overview */}
        <section className="dashboard-section">
          <h2>Inventory Overview</h2>

          <div className="stats-grid">
            <div className="stat-card">
              <h3>Inventory Items</h3>
              <p>{inventorySummary.total_inventory_items ?? 0}</p>
            </div>

            <div className="stat-card">
              <h3>Low Stock Items</h3>
              <p>{inventorySummary.low_stock_items ?? 0}</p>
            </div>
          </div>
        </section>

        {/* Register Shipment */}
        <section className="content-section">
          <h2>Register New Shipment</h2>

          <form onSubmit={registerShipment} className="form-grid">
            <input
              type="text"
              placeholder="Tracking Number"
              value={shipmentForm.tracking_number}
              onChange={(e) =>
                setShipmentForm({
                  ...shipmentForm,
                  tracking_number: e.target.value,
                })
              }
              required
            />

            <input
              type="text"
              placeholder="Product Name"
              value={shipmentForm.product_name}
              onChange={(e) =>
                setShipmentForm({
                  ...shipmentForm,
                  product_name: e.target.value,
                })
              }
              required
            />

            <input
              type="text"
              placeholder="Origin"
              value={shipmentForm.origin}
              onChange={(e) =>
                setShipmentForm({
                  ...shipmentForm,
                  origin: e.target.value,
                })
              }
              required
            />

            <input
              type="text"
              placeholder="Destination"
              value={shipmentForm.destination}
              onChange={(e) =>
                setShipmentForm({
                  ...shipmentForm,
                  destination: e.target.value,
                })
              }
              required
            />

            <div className="form-field">
              <label>Expected Delivery</label>
              <input
                type="date"
                value={shipmentForm.expected_delivery}
                onChange={(e) =>
                  setShipmentForm({
                    ...shipmentForm,
                    expected_delivery: e.target.value,
                  })
                }
                required
              />
            </div>

            <button type="submit">Register Shipment</button>
          </form>
        </section>

        {/* Shipment Management */}
        <section className="content-section">
          <h2>Shipment Management</h2>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Tracking Number</th>
                  <th>Product</th>
                  <th>Origin</th>
                  <th>Destination</th>
                  <th>Current Location</th>
                  <th>Status</th>
                  <th>Update Status</th>
                </tr>
              </thead>

              <tbody>
                {shipments.map((shipment) => (
                  <tr key={shipment.id}>
                    <td>{shipment.tracking_number}</td>
                    <td>{shipment.product_name}</td>
                    <td>{shipment.origin}</td>
                    <td>{shipment.destination}</td>
                    <td>{shipment.location || "Not updated"}</td>
                    <td>{shipment.status}</td>
                    <td>
                      <select
                        value={shipment.status}
                        onChange={(e) =>
                          updateStatus(
                            shipment.tracking_number,
                            e.target.value
                          )
                        }
                      >
                        {shipmentStatuses.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}

                {shipments.length === 0 && (
                  <tr>
                    <td colSpan="7">No shipments registered yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Update Location */}
        <section className="content-section">
          <h2>Update Shipment Location</h2>

          <form onSubmit={updateLocation} className="form-grid">
            <select
              value={locationForm.tracking_number}
              onChange={(e) =>
                setLocationForm({
                  ...locationForm,
                  tracking_number: e.target.value,
                })
              }
              required
            >
              <option value="">Choose Tracking Number</option>

              {shipments.map((shipment) => (
                <option
                  key={shipment.tracking_number}
                  value={shipment.tracking_number}
                >
                  {shipment.tracking_number}
                </option>
              ))}
            </select>

            <input
              type="text"
              placeholder="Enter Current Location (e.g. Chennai)"
              value={locationForm.location}
              onChange={(e) =>
                setLocationForm({
                  ...locationForm,
                  location: e.target.value,
                })
              }
              required
            />

            <button type="submit">Update Location</button>
          </form>
        </section>

        {/* Register Inventory */}
        <section className="content-section">
          <h2>Register New Inventory</h2>

          <form onSubmit={registerInventory} className="form-grid">
            <input
              type="text"
              placeholder="Product Name"
              value={inventoryForm.product_name}
              onChange={(e) =>
                setInventoryForm({
                  ...inventoryForm,
                  product_name: e.target.value,
                })
              }
              required
            />

            <input
              type="text"
              placeholder="Warehouse Name"
              value={inventoryForm.warehouse_name}
              onChange={(e) =>
                setInventoryForm({
                  ...inventoryForm,
                  warehouse_name: e.target.value,
                })
              }
              required
            />

            <input
              type="number"
              placeholder="Stock Quantity"
              min="0"
              value={inventoryForm.quantity}
              onChange={(e) =>
                setInventoryForm({
                  ...inventoryForm,
                  quantity: e.target.value,
                })
              }
              required
            />

            <input
              type="number"
              placeholder="Low Stock Threshold"
              min="0"
              value={inventoryForm.low_stock_threshold}
              onChange={(e) =>
                setInventoryForm({
                  ...inventoryForm,
                  low_stock_threshold: e.target.value,
                })
              }
              required
            />

            <button type="submit">Register Inventory</button>
          </form>
        </section>

        {/* Inventory Management */}
        <section className="content-section">
          <h2>Inventory Management</h2>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Warehouse</th>
                  <th>Quantity</th>
                  <th>Low Stock Threshold</th>
                  <th>New Quantity</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {inventory.map((item) => (
                  <tr key={item.id}>
                    <td>{item.product_name}</td>
                    <td>{item.warehouse_name}</td>
                    <td>{item.quantity}</td>
                    <td>{item.low_stock_threshold}</td>
                    <td>
                      <input
                        type="number"
                        min="0"
                        placeholder="New quantity"
                        value={stockUpdates[item.id] ?? ""}
                        onChange={(e) =>
                          setStockUpdates({
                            ...stockUpdates,
                            [item.id]: e.target.value,
                          })
                        }
                      />
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() =>
                          updateInventoryQuantity(item.id)
                        }
                      >
                        Update Stock
                      </button>
                    </td>
                  </tr>
                ))}

                {inventory.length === 0 && (
                  <tr>
                    <td colSpan="6">
                      No inventory items registered yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Low Stock Alerts */}
        <section className="content-section">
          <h2>Low Stock Alerts</h2>

          {lowStockItems.length > 0 ? (
            <div className="alert-grid">
              {lowStockItems.map((item, index) => (
                <div className="alert-card" key={index}>
                  <h3>{item.product_name}</h3>
                  <p>{item.warehouse_name}</p>
                  <p>
                    Stock: <strong>{item.quantity}</strong>
                  </p>
                  <p>
                    Threshold: <strong>{item.threshold}</strong>
                  </p>
                  <span className="low-stock-label">Low Stock</span>
                </div>
              ))}
            </div>
          ) : (
            <p>No low-stock alerts. Inventory levels are healthy.</p>
          )}
        </section>

        {/* Reports */}
        <section className="content-section">
          <h2>Supply Chain Reports</h2>

          {reports ? (
            <>
              <p>
                <strong>Report generated:</strong>{" "}
                {reports.generated_date}
              </p>

              <h3>Shipment Report</h3>

              <div className="stats-grid report-stats">
                <div className="stat-card">
                  <h3>Total Shipments</h3>
                  <p>{shipmentReport.total_shipments}</p>
                </div>

                {Object.entries(
                  shipmentReport.status_summary || {}
                ).map(([status, count]) => (
                  <div className="stat-card" key={status}>
                    <h3>{status}</h3>
                    <p>{count}</p>
                  </div>
                ))}
              </div>

              <h3 className="report-subheading">Shipment Details</h3>

              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Tracking Number</th>
                      <th>Product</th>
                      <th>Origin</th>
                      <th>Destination</th>
                      <th>Status</th>
                      <th>Expected Delivery</th>
                    </tr>
                  </thead>

                  <tbody>
                    {(shipmentReport.shipment_details || []).map(
                      (item) => (
                        <tr key={item.tracking_number}>
                          <td>{item.tracking_number}</td>
                          <td>{item.product_name}</td>
                          <td>{item.origin}</td>
                          <td>{item.destination}</td>
                          <td>{item.status}</td>
                          <td>{item.expected_delivery}</td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>

              <h3 className="report-subheading">Inventory Report</h3>

              <div className="stats-grid report-stats">
                <div className="stat-card">
                  <h3>Total Inventory Items</h3>
                  <p>{inventoryReport.total_inventory_items}</p>
                </div>

                <div className="stat-card">
                  <h3>Total Stock Quantity</h3>
                  <p>{inventoryReport.total_stock_quantity}</p>
                </div>

                <div className="stat-card">
                  <h3>Low Stock Items</h3>
                  <p>{inventoryReport.low_stock_items}</p>
                </div>
              </div>

              <h3 className="report-subheading">Inventory Details</h3>

              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Warehouse</th>
                      <th>Quantity</th>
                      <th>Threshold</th>
                      <th>Stock Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {(inventoryReport.inventory_details || []).map(
                      (item, index) => (
                        <tr key={index}>
                          <td>{item.product_name}</td>
                          <td>{item.warehouse_name}</td>
                          <td>{item.quantity}</td>
                          <td>{item.low_stock_threshold}</td>
                          <td>{item.stock_status}</td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <p>Loading reports...</p>
          )}
        </section>
      </main>

      <footer>
        <p>
          NEXUS – Intelligent Supply Chain Visibility and Operations
          Platform
        </p>
      </footer>
    </div>
  );
}

export default App;
