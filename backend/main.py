from fastapi import FastAPI, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from datetime import date

import models
from database import engine, get_db
from notifications import send_notification


# Create database tables
models.Base.metadata.create_all(bind=engine)

# Create FastAPI application
app = FastAPI(
    title="NEXUS API",
    description="Intelligent Supply Chain Visibility and Operations Platform",
    version="1.0.0"
)


# ---------------- SCHEMAS ----------------

class ShipmentCreate(BaseModel):
    tracking_number: str
    product_name: str
    origin: str
    destination: str
    expected_delivery: date


class ShipmentStatusUpdate(BaseModel):
    new_status: str


class ShipmentLocationUpdate(BaseModel):
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)


class InventoryCreate(BaseModel):
    product_name: str
    warehouse_name: str
    quantity: int = Field(ge=0)
    low_stock_threshold: int = Field(ge=0)


class InventoryQuantityUpdate(BaseModel):
    quantity: int = Field(ge=0)


# ---------------- HOME ----------------

@app.get("/")
def home():
    return {
        "message": "Welcome to NEXUS Supply Chain Platform",
        "status": "System Online"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "application": "NEXUS"
    }


# ---------------- SHIPMENT MANAGEMENT ----------------

@app.post("/shipments")
def create_shipment(
    shipment: ShipmentCreate,
    db: Session = Depends(get_db)
):
    existing = db.query(models.Shipment).filter(
        models.Shipment.tracking_number == shipment.tracking_number
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Tracking number already exists"
        )

    new_shipment = models.Shipment(**shipment.model_dump())

    db.add(new_shipment)
    db.commit()
    db.refresh(new_shipment)

    return new_shipment


@app.get("/shipments")
def get_shipments(db: Session = Depends(get_db)):
    return db.query(models.Shipment).all()


@app.get("/shipments/{tracking_number}")
def get_shipment(
    tracking_number: str,
    db: Session = Depends(get_db)
):
    shipment = db.query(models.Shipment).filter(
        models.Shipment.tracking_number == tracking_number
    ).first()

    if not shipment:
        raise HTTPException(
            status_code=404,
            detail="Shipment not found"
        )

    return shipment


@app.put("/shipments/{tracking_number}/status")
def update_shipment_status(
    tracking_number: str,
    update: ShipmentStatusUpdate,
    db: Session = Depends(get_db)
):
    allowed_statuses = [
        "Registered",
        "Dispatched",
        "In Transit",
        "Out for Delivery",
        "Delivered",
        "Delayed"
    ]

    if update.new_status not in allowed_statuses:
        raise HTTPException(
            status_code=400,
            detail="Invalid shipment status"
        )

    shipment = db.query(models.Shipment).filter(
        models.Shipment.tracking_number == tracking_number
    ).first()

    if not shipment:
        raise HTTPException(
            status_code=404,
            detail="Shipment not found"
        )

    previous_status = shipment.status

    shipment.status = update.new_status

    db.commit()
    db.refresh(shipment)

    notification_status = "Not required"

    # Send email only when status changes to Delayed
    if (
        update.new_status == "Delayed"
        and previous_status != "Delayed"
    ):
        subject = "NEXUS Alert: Shipment Delayed"

        body = f"""
A shipment has been marked as delayed.

Tracking Number: {shipment.tracking_number}
Product: {shipment.product_name}
Origin: {shipment.origin}
Destination: {shipment.destination}
Expected Delivery: {shipment.expected_delivery}

Please review the shipment status.
"""

        sent, notification_status = send_notification(
            subject,
            body
        )

    return {
        "message": "Shipment status updated successfully",
        "notification": notification_status,
        "shipment": shipment
    }


@app.put("/shipments/{tracking_number}/location")
def update_shipment_location(
    tracking_number: str,
    location: ShipmentLocationUpdate,
    db: Session = Depends(get_db)
):
    shipment = db.query(models.Shipment).filter(
        models.Shipment.tracking_number == tracking_number
    ).first()

    if not shipment:
        raise HTTPException(
            status_code=404,
            detail="Shipment not found"
        )

    shipment.latitude = location.latitude
    shipment.longitude = location.longitude

    db.commit()
    db.refresh(shipment)

    return {
        "message": "Shipment location updated successfully",
        "shipment": shipment
    }


# ---------------- INVENTORY MANAGEMENT ----------------

@app.post("/inventory")
def create_inventory(
    inventory: InventoryCreate,
    db: Session = Depends(get_db)
):
    new_inventory = models.Inventory(**inventory.model_dump())

    db.add(new_inventory)
    db.commit()
    db.refresh(new_inventory)

    notification_status = "Not required"

    # Alert if newly registered inventory is already low
    if new_inventory.quantity <= new_inventory.low_stock_threshold:

        subject = "NEXUS Alert: Low Inventory Stock"

        body = f"""
A new inventory item has been registered with low stock.

Product: {new_inventory.product_name}
Warehouse: {new_inventory.warehouse_name}
Available Quantity: {new_inventory.quantity}
Low Stock Threshold: {new_inventory.low_stock_threshold}

Please review and replenish the stock.
"""

        sent, notification_status = send_notification(
            subject,
            body
        )

    return {
        "message": "Inventory registered successfully",
        "notification": notification_status,
        "inventory": new_inventory
    }


@app.get("/inventory")
def get_inventory(db: Session = Depends(get_db)):
    return db.query(models.Inventory).all()


@app.get("/inventory/low-stock")
def get_low_stock(db: Session = Depends(get_db)):
    items = db.query(models.Inventory).filter(
        models.Inventory.quantity <=
        models.Inventory.low_stock_threshold
    ).all()

    return {
        "total_low_stock_items": len(items),
        "low_stock_items": [
            {
                "product_name": item.product_name,
                "warehouse_name": item.warehouse_name,
                "quantity": item.quantity,
                "threshold": item.low_stock_threshold
            }
            for item in items
        ]
    }


@app.put("/inventory/{inventory_id}/quantity")
def update_inventory_quantity(
    inventory_id: int,
    update: InventoryQuantityUpdate,
    db: Session = Depends(get_db)
):
    item = db.query(models.Inventory).filter(
        models.Inventory.id == inventory_id
    ).first()

    if not item:
        raise HTTPException(
            status_code=404,
            detail="Inventory item not found"
        )

    previous_quantity = item.quantity

    item.quantity = update.quantity

    db.commit()
    db.refresh(item)

    notification_status = "Not required"

    # Alert only when stock crosses from healthy to low
    if (
        previous_quantity > item.low_stock_threshold
        and item.quantity <= item.low_stock_threshold
    ):

        subject = "NEXUS Alert: Low Inventory Stock"

        body = f"""
An inventory item has reached its low-stock threshold.

Product: {item.product_name}
Warehouse: {item.warehouse_name}
Available Quantity: {item.quantity}
Low Stock Threshold: {item.low_stock_threshold}

Please review and replenish the stock.
"""

        sent, notification_status = send_notification(
            subject,
            body
        )

    return {
        "message": "Inventory quantity updated successfully",
        "notification": notification_status,
        "inventory": item
    }


# ---------------- DASHBOARD ----------------

@app.get("/dashboard")
def get_dashboard(db: Session = Depends(get_db)):

    shipments = db.query(models.Shipment).all()
    inventory = db.query(models.Inventory).all()

    low_stock_items = [
        item for item in inventory
        if item.quantity <= item.low_stock_threshold
    ]

    return {
        "shipment_summary": {
            "total_shipments": len(shipments),
            "in_transit": sum(
                1 for item in shipments
                if item.status == "In Transit"
            ),
            "delayed": sum(
                1 for item in shipments
                if item.status == "Delayed"
            ),
            "delivered": sum(
                1 for item in shipments
                if item.status == "Delivered"
            )
        },

        "inventory_summary": {
            "total_inventory_items": len(inventory),
            "low_stock_items": len(low_stock_items)
        },

        "alerts": {
            "low_stock_alerts": [
                {
                    "product_name": item.product_name,
                    "warehouse_name": item.warehouse_name,
                    "quantity": item.quantity,
                    "threshold": item.low_stock_threshold
                }
                for item in low_stock_items
            ]
        }
    }


# ---------------- REPORTS ----------------

@app.get("/reports")
def get_reports(db: Session = Depends(get_db)):

    shipments = db.query(models.Shipment).all()
    inventory = db.query(models.Inventory).all()

    low_stock_items = [
        item for item in inventory
        if item.quantity <= item.low_stock_threshold
    ]

    shipment_status_summary = {
        status: sum(
            1 for shipment in shipments
            if shipment.status == status
        )
        for status in [
            "Registered",
            "Dispatched",
            "In Transit",
            "Out for Delivery",
            "Delivered",
            "Delayed"
        ]
    }

    return {
        "report_title": "NEXUS Operations Report",
        "generated_date": date.today(),

        "shipment_report": {
            "total_shipments": len(shipments),
            "status_summary": shipment_status_summary,
            "shipment_details": [
                {
                    "tracking_number": item.tracking_number,
                    "product_name": item.product_name,
                    "origin": item.origin,
                    "destination": item.destination,
                    "status": item.status,
                    "expected_delivery": item.expected_delivery
                }
                for item in shipments
            ]
        },

        "inventory_report": {
            "total_inventory_items": len(inventory),
            "total_stock_quantity": sum(
                item.quantity for item in inventory
            ),
            "low_stock_items": len(low_stock_items),
            "inventory_details": [
                {
                    "product_name": item.product_name,
                    "warehouse_name": item.warehouse_name,
                    "quantity": item.quantity,
                    "low_stock_threshold": item.low_stock_threshold,
                    "stock_status": (
                        "Low Stock"
                        if item.quantity <= item.low_stock_threshold
                        else "Healthy"
                    )
                }
                for item in inventory
            ]
        }
    }