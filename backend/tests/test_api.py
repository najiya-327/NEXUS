import os

# Use an isolated in-memory database for testing.
os.environ["DATABASE_URL"] = "sqlite://"

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

import main
from database import Base, get_db


# Create a separate test database.
test_engine = create_engine(
    "sqlite://",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)

TestingSessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=test_engine,
)


# Override the application's database dependency.
def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


main.app.dependency_overrides[get_db] = override_get_db


# Test client fixture.
@pytest.fixture
def client(monkeypatch):
    # Prevent real emails from being sent during tests.
    monkeypatch.setattr(
        main,
        "send_notification",
        lambda subject, body: (True, "Test notification"),
    )

    Base.metadata.drop_all(bind=test_engine)
    Base.metadata.create_all(bind=test_engine)

    with TestClient(main.app) as test_client:
        yield test_client


# Test data.
def shipment_payload():
    return {
        "tracking_number": "NEXUS-TEST-001",
        "product_name": "Laptop",
        "origin": "Kochi",
        "destination": "Bengaluru",
        "expected_delivery": "2026-12-20",
    }


def inventory_payload():
    return {
        "product_name": "Laptop",
        "warehouse_name": "Kochi Warehouse",
        "quantity": 5,
        "low_stock_threshold": 10,
    }


# 1. Health check.
def test_health_check(client):
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json()["status"] == "healthy"


# 2. Register shipment.
def test_register_shipment(client):
    response = client.post(
        "/shipments",
        json=shipment_payload(),
    )

    assert response.status_code == 200
    assert response.json()["tracking_number"] == "NEXUS-TEST-001"


# 3. Reject duplicate shipment.
def test_duplicate_shipment_rejected(client):
    payload = shipment_payload()

    client.post("/shipments", json=payload)

    response = client.post("/shipments", json=payload)

    assert response.status_code == 400


# 4. Retrieve shipment.
def test_retrieve_shipment(client):
    client.post("/shipments", json=shipment_payload())

    response = client.get("/shipments/NEXUS-TEST-001")

    assert response.status_code == 200
    assert response.json()["tracking_number"] == "NEXUS-TEST-001"


# 5. Update shipment status.
def test_update_shipment_status(client):
    client.post("/shipments", json=shipment_payload())

    response = client.put(
        "/shipments/NEXUS-TEST-001/status",
        json={"new_status": "In Transit"},
    )

    assert response.status_code == 200
    assert response.json()["shipment"]["status"] == "In Transit"


# 6. Reject invalid shipment status.
def test_invalid_shipment_status(client):
    client.post("/shipments", json=shipment_payload())

    response = client.put(
        "/shipments/NEXUS-TEST-001/status",
        json={"new_status": "Unknown"},
    )

    assert response.status_code == 400


# 7. Register inventory.
def test_register_inventory(client):
    response = client.post(
        "/inventory",
        json=inventory_payload(),
    )

    assert response.status_code == 200

    # Verify the API response.
    assert response.json()["inventory"]["product_name"] == "Laptop"


# 8. Detect low-stock inventory.
def test_low_stock_detection(client):
    client.post("/inventory", json=inventory_payload())

    response = client.get("/inventory/low-stock")

    assert response.status_code == 200
    assert response.json()["total_low_stock_items"] == 1


# 9. Update inventory quantity.
def test_update_inventory_quantity(client):
    create_response = client.post(
        "/inventory",
        json=inventory_payload(),
    )

    assert create_response.status_code == 200

    inventory_id = create_response.json()["inventory"]["id"]

    response = client.put(
        f"/inventory/{inventory_id}/quantity",
        json={"quantity": 20},
    )

    assert response.status_code == 200


# 10. Dashboard and reports.
def test_dashboard_and_reports(client):
    client.post("/shipments", json=shipment_payload())
    client.post("/inventory", json=inventory_payload())

    dashboard = client.get("/dashboard")
    reports = client.get("/reports")

    assert dashboard.status_code == 200
    assert "shipment_summary" in dashboard.json()
    assert "inventory_summary" in dashboard.json()

    assert reports.status_code == 200
    assert "shipment_report" in reports.json()
    assert "inventory_report" in reports.json()