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

async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API}${endpoint}`, options);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.detail || data.message || "Something went wrong. Please try again."
    );
  }

  return data;
}

function getMapUrl(latitude, longitude) {
  const lat = Number(latitude);
  const lon = Number(longitude);
  const offset = 0.05;

  const bbox = [
    lon - offset,
    lat - offset,
    lon + offset,
    lat + offset,
  ].join(",");

  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat}%2C${lon}`;
}

function formatHistoryDate(dateString) {
  if (!dateString) return "Not available";

  const date = new Date(
    dateString.endsWith("Z") ? dateString : `${dateString}Z`
  );

  if (Number.isNaN(date.getTime())) return dateString;

  return date.toLocaleString();
}

function App() {
  const [dashboard, setDashboard] = useState(null);
  const [shipments, setShipments] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [reports, setReports] = useState(null);
  const [delayPredictions, setDelayPredictions] = useState(null);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [shipmentHistory, setShipmentHistory] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyTrackingNumber, setHistoryTrackingNumber] = useState("");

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
    latitude: "",
    longitude: "",
  });

  const [inventoryForm, setInventoryForm] = useState({
    product_name: "",
    warehouse_name: "",
    quantity: "",
    low_stock_threshold: "",
  });

  const [stockUpdates, setStockUpdates] = useState({});

  async function loadData() {
    try {
      const [
        dashboardData,
        shipmentData,
        inventoryData,
        reportsData,
        predictionData,
      ] = await Promise.all([
        apiRequest("/dashboard"),
        apiRequest("/shipments"),
        apiRequest("/inventory"),
        apiRequest("/reports"),
        apiRequest("/delay-predictions"),
      ]);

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
    let cancelled = false;

    async function fetchInitialData() {
      try {
        const [
          dashboardData,
          shipmentData,
          inventoryData,
          reportsData,
          predictionData,
        ] = await Promise.all([
          apiRequest("/dashboard"),
          apiRequest("/shipments"),
          apiRequest("/inventory"),
          apiRequest("/reports"),
          apiRequest("/delay-predictions"),
        ]);

        if (cancelled) return;

        setDashboard(dashboardData);
        setShipments(shipmentData);
        setInventory(inventoryData);
        setReports(reportsData);
        setDelayPredictions(predictionData);
        setError("");
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
        }
      }
    }

    fetchInitialData();

    return () => {
      cancelled = true;
    };
  }, []);

  function showMessage(text) {
    setMessage(text);
    setError("");
  }

  function showError(text) {
    setError(text);
    setMessage("");
  }

  async function viewShipmentHistory(trackingNumber) {
    if (historyTrackingNumber === trackingNumber && shipmentHistory) {
      setShipmentHistory(null);
      setHistoryTrackingNumber("");
      return;
    }

    setHistoryLoading(true);
    setShipmentHistory(null);
    setHistoryTrackingNumber(trackingNumber);

    try {
      const data = await apiRequest(
        `/shipments/${encodeURIComponent(trackingNumber)}/history`
      );

      setShipmentHistory(data);
    } catch (err) {
      showError(err.message);
      setHistoryTrackingNumber("");
    } finally {
      setHistoryLoading(false);
    }
  }

  async function registerShipment(event) {
    event.preventDefault();

    try {
      await apiRequest("/shipments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(shipmentForm),
      });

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

  async function updateStatus(trackingNumber, newStatus) {
    try {
      await apiRequest(
        `/shipments/${encodeURIComponent(trackingNumber)}/status`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ new_status: newStatus }),
        }
      );

      showMessage("Shipment status updated successfully!");

      if (historyTrackingNumber === trackingNumber) {
        const historyData = await apiRequest(
          `/shipments/${encodeURIComponent(trackingNumber)}/history`
        );
        setShipmentHistory(historyData);
      }

      await loadData();
    } catch (err) {
      showError(err.message);
    }
  }

  async function updateLocation(event) {
    event.preventDefault();

    const latitude = locationForm.latitude.trim();
    const longitude = locationForm.longitude.trim();

    if ((latitude && !longitude) || (!latitude && longitude)) {
      showError("Please enter both latitude and longitude.");
      return;
    }

    const requestBody = {
      location: locationForm.location.trim(),
    };

    if (latitude && longitude) {
      const lat = Number(latitude);
      const lon = Number(longitude);

      if (
        !Number.isFinite(lat) ||
        !Number.isFinite(lon) ||
        lat < -90 ||
        lat > 90 ||
        lon < -180 ||
        lon > 180
      ) {
        showError("Please enter valid latitude and longitude coordinates.");
        return;
      }

      requestBody.latitude = lat;
      requestBody.longitude = lon;
    }

    try {
      await apiRequest(
        `/shipments/${encodeURIComponent(locationForm.tracking_number)}/location`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(requestBody),
        }
      );

      setLocationForm({
        tracking_number: "",
        location: "",
        latitude: "",
        longitude: "",
      });

      showMessage("Shipment location updated successfully!");
      await loadData();
    } catch (err) {
      showError(err.message);
    }
  }

  async function registerInventory(event) {
    event.preventDefault();

    try {
      await apiRequest("/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_name: inventoryForm.product_name,
          warehouse_name: inventoryForm.warehouse_name,
          quantity: Number(inventoryForm.quantity),
          low_stock_threshold: Number(inventoryForm.low_stock_threshold),
        }),
      });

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

  async function updateInventoryQuantity(inventoryId) {
    const quantity = stockUpdates[inventoryId];

    if (quantity === undefined || quantity === "") {
      showError("Please enter a stock quantity.");
      return;
    }

    if (!Number.isFinite(Number(quantity)) || Number(quantity) < 0) {
      showError("Please enter a valid non-negative quantity.");
      return;
    }

    try {
      await apiRequest(`/inventory/${inventoryId}/quantity`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity: Number(quantity) }),
      });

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

  const shipmentsWithCoordinates = shipments.filter(
    (shipment) =>
      shipment.latitude !== null &&
      shipment.latitude !== undefined &&
      shipment.longitude !== null &&
      shipment.longitude !== undefined &&
      Number.isFinite(Number(shipment.latitude)) &&
      Number.isFinite(Number(shipment.longitude)) &&
      Number(shipment.latitude) >= -90 &&
      Number(shipment.latitude) <= 90 &&
      Number(shipment.longitude) >= -180 &&
      Number(shipment.longitude) <= 180
  );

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

        {message && (
          <div className="success-message" role="status">
            {message}
          </div>
        )}

        {error && (
          <div className="error-message" role="alert">
            {error}
          </div>
        )}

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

        <section className="content-section">
          <h2>Register New Shipment</h2>

          <form onSubmit={registerShipment} className="form-grid">
            <input
              type="text"
              placeholder="Tracking Number"
              value={shipmentForm.tracking_number}
              onChange={(e) =>
                setShipmentForm((previous) => ({
                  ...previous,
                  tracking_number: e.target.value,
                }))
              }
              required
            />

            <input
              type="text"
              placeholder="Product Name"
              value={shipmentForm.product_name}
              onChange={(e) =>
                setShipmentForm((previous) => ({
                  ...previous,
                  product_name: e.target.value,
                }))
              }
              required
            />

            <input
              type="text"
              placeholder="Origin"
              value={shipmentForm.origin}
              onChange={(e) =>
                setShipmentForm((previous) => ({
                  ...previous,
                  origin: e.target.value,
                }))
              }
              required
            />

            <input
              type="text"
              placeholder="Destination"
              value={shipmentForm.destination}
              onChange={(e) =>
                setShipmentForm((previous) => ({
                  ...previous,
                  destination: e.target.value,
                }))
              }
              required
            />

            <div className="form-field">
              <label>Expected Delivery</label>
              <input
                type="date"
                value={shipmentForm.expected_delivery}
                onChange={(e) =>
                  setShipmentForm((previous) => ({
                    ...previous,
                    expected_delivery: e.target.value,
                  }))
                }
                required
              />
            </div>

            <button type="submit">Register Shipment</button>
          </form>
        </section>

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
                  <th>Status History</th>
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
                    <td>
                      <button
                        type="button"
                        onClick={() =>
                          viewShipmentHistory(shipment.tracking_number)
                        }
                      >
                        {historyTrackingNumber === shipment.tracking_number &&
                        shipmentHistory
                          ? "Hide History"
                          : "View History"}
                      </button>
                    </td>
                  </tr>
                ))}

                {shipments.length === 0 && (
                  <tr>
                    <td colSpan="8">No shipments registered yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {historyLoading && (
            <div className="content-section">
              <p>Loading shipment history...</p>
            </div>
          )}

          {shipmentHistory && (
            <div className="content-section">
              <h3>
                Shipment History: {shipmentHistory.tracking_number}
              </h3>

              <p>
                <strong>Current Status:</strong>{" "}
                {shipmentHistory.current_status}
              </p>

              <p>
                <strong>Total History Entries:</strong>{" "}
                {shipmentHistory.total_status_changes}
              </p>

              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Previous Status</th>
                      <th>New Status</th>
                      <th>Date and Time</th>
                    </tr>
                  </thead>

                  <tbody>
                    {(shipmentHistory.history || []).map((item, index) => (
                      <tr key={`${item.changed_at}-${index}`}>
                        <td>{item.previous_status || "Initial Status"}</td>
                        <td>{item.new_status}</td>
                        <td>{formatHistoryDate(item.changed_at)}</td>
                      </tr>
                    ))}

                    {(!shipmentHistory.history ||
                      shipmentHistory.history.length === 0) && (
                      <tr>
                        <td colSpan="3">
                          No status history available.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>

        <section className="content-section">
          <h2>Update Shipment Location</h2>

          <form onSubmit={updateLocation} className="form-grid">
            <select
              value={locationForm.tracking_number}
              onChange={(e) =>
                setLocationForm((previous) => ({
                  ...previous,
                  tracking_number: e.target.value,
                }))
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
                setLocationForm((previous) => ({
                  ...previous,
                  location: e.target.value,
                }))
              }
              required
            />

            <input
              type="number"
              step="any"
              min="-90"
              max="90"
              placeholder="Latitude (e.g. 12.9716)"
              value={locationForm.latitude}
              onChange={(e) =>
                setLocationForm((previous) => ({
                  ...previous,
                  latitude: e.target.value,
                }))
              }
            />

            <input
              type="number"
              step="any"
              min="-180"
              max="180"
              placeholder="Longitude (e.g. 77.5946)"
              value={locationForm.longitude}
              onChange={(e) =>
                setLocationForm((previous) => ({
                  ...previous,
                  longitude: e.target.value,
                }))
              }
            />

            <button type="submit">Update Location</button>
          </form>

          <p>
            Enter both coordinates to display the shipment on the map.
            Coordinates can be simulated for project demonstration.
          </p>
        </section>

        <section className="content-section">
          <h2>Shipment Map Tracking</h2>

          <p>View the recorded shipment locations on the map.</p>

          {shipmentsWithCoordinates.length > 0 ? (
            <div className="shipment-map-grid">
              {shipmentsWithCoordinates.map((shipment) => (
                <div
                  className="shipment-map-card"
                  key={shipment.tracking_number}
                >
                  <h3>{shipment.tracking_number}</h3>

                  <p>
                    <strong>Product:</strong> {shipment.product_name}
                  </p>

                  <p>
                    <strong>Current Location:</strong>{" "}
                    {shipment.location || "Not updated"}
                  </p>

                  <p>
                    <strong>Status:</strong> {shipment.status}
                  </p>

                  <p>
                    <strong>Coordinates:</strong>{" "}
                    {Number(shipment.latitude).toFixed(4)},{" "}
                    {Number(shipment.longitude).toFixed(4)}
                  </p>

                  <iframe
                    title={`Map for ${shipment.tracking_number}`}
                    src={getMapUrl(
                      shipment.latitude,
                      shipment.longitude
                    )}
                    width="100%"
                    height="300"
                    style={{
                      border: "1px solid #ddd",
                      borderRadius: "8px",
                    }}
                    loading="lazy"
                  />

                  <p>
                    <a
                      href={`https://www.openstreetmap.org/?mlat=${shipment.latitude}&mlon=${shipment.longitude}#map=12/${shipment.latitude}/${shipment.longitude}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Open larger map
                    </a>
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p>
              No shipment coordinates available. Update a shipment with
              latitude and longitude to display its map location.
            </p>
          )}
        </section>

        <section className="content-section">
          <h2>Register New Inventory</h2>

          <form onSubmit={registerInventory} className="form-grid">
            <input
              type="text"
              placeholder="Product Name"
              value={inventoryForm.product_name}
              onChange={(e) =>
                setInventoryForm((previous) => ({
                  ...previous,
                  product_name: e.target.value,
                }))
              }
              required
            />

            <input
              type="text"
              placeholder="Warehouse Name"
              value={inventoryForm.warehouse_name}
              onChange={(e) =>
                setInventoryForm((previous) => ({
                  ...previous,
                  warehouse_name: e.target.value,
                }))
              }
              required
            />

            <input
              type="number"
              placeholder="Stock Quantity"
              min="0"
              value={inventoryForm.quantity}
              onChange={(e) =>
                setInventoryForm((previous) => ({
                  ...previous,
                  quantity: e.target.value,
                }))
              }
              required
            />

            <input
              type="number"
              placeholder="Low Stock Threshold"
              min="0"
              value={inventoryForm.low_stock_threshold}
              onChange={(e) =>
                setInventoryForm((previous) => ({
                  ...previous,
                  low_stock_threshold: e.target.value,
                }))
              }
              required
            />

            <button type="submit">Register Inventory</button>
          </form>
        </section>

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
                          setStockUpdates((previous) => ({
                            ...previous,
                            [item.id]: e.target.value,
                          }))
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

        <section className="content-section">
          <h2>Low Stock Alerts</h2>

          {lowStockItems.length > 0 ? (
            <div className="alert-grid">
              {lowStockItems.map((item) => (
                <div
                  className="alert-card"
                  key={`${item.product_name}-${item.warehouse_name}`}
                >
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
                  <p>{shipmentReport.total_shipments ?? 0}</p>
                </div>

                <div className="stat-card">
                  <h3>Completed Deliveries</h3>
                  <p>{shipmentReport.completed_deliveries ?? 0}</p>
                </div>

                <div className="stat-card">
                  <h3>Average Delivery Time (Days)</h3>
                  <p>
                    {shipmentReport.average_delivery_time_days ?? "N/A"}
                  </p>
                </div>

                {Object.entries(shipmentReport.status_summary || {}).map(
                  ([status, count]) => (
                    <div className="stat-card" key={status}>
                      <h3>{status}</h3>
                      <p>{count}</p>
                    </div>
                  )
                )}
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
                  <p>{inventoryReport.total_inventory_items ?? 0}</p>
                </div>

                <div className="stat-card">
                  <h3>Total Stock Quantity</h3>
                  <p>{inventoryReport.total_stock_quantity ?? 0}</p>
                </div>

                <div className="stat-card">
                  <h3>Low Stock Items</h3>
                  <p>{inventoryReport.low_stock_items ?? 0}</p>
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
                        <tr
                          key={`${item.product_name}-${item.warehouse_name}-${index}`}
                        >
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