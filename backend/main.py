import os
import uuid
from datetime import date, datetime
from pathlib import Path

from fastapi import FastAPI, Depends, HTTPException, UploadFile, File
from pydantic import BaseModel, Field
from sqlalchemy import inspect, text
from sqlalchemy.orm import Session

import models
from database import engine, get_db
from notifications import send_notification
from prometheus_fastapi_instrumentator import Instrumentator

from azure.monitor.opentelemetry import configure_azure_monitor
from opentelemetry.instrumentation.fastapi import FastAPIInstrumentor

from azure.identity import DefaultAzureCredential
from azure.storage.blob import BlobServiceClient, ContentSettings


# ---------------- DATABASE ----------------

with engine.begin() as connection:
    models.Base.metadata.create_all(bind=connection)


# Add missing columns to existing databases
inspector = inspect(engine)

if "shipments" in inspector.get_table_names():
    shipment_columns = [
        column["name"]
        for column in inspector.get_columns("shipments")
    ]

    with engine.begin() as connection:

        if "location" not in shipment_columns:
            connection.execute(
                text(
                    "ALTER TABLE shipments "
                    "ADD COLUMN location VARCHAR(255)"
                )
            )

        if "created_at" not in shipment_columns:
            connection.execute(
                text(
                    "ALTER TABLE shipments "
                    "ADD COLUMN created_at DATE"
                )
            )

        if "delivered_at" not in shipment_columns:
            connection.execute(
                text(
                    "ALTER TABLE shipments "
                    "ADD COLUMN delivered_at DATE"
                )
            )

        if "latitude" not in shipment_columns:
            connection.execute(
                text(
                    "ALTER TABLE shipments "
                    "ADD COLUMN latitude FLOAT"
                )
            )

        if "longitude" not in shipment_columns:
            connection.execute(
                text(
                    "ALTER TABLE shipments "
                    "ADD COLUMN longitude FLOAT"
                )
            )


# ---------------- FASTAPI APPLICATION ----------------

app = FastAPI(
    title="NEXUS API",
    description="Intelligent Supply Chain Visibility and Operations Platform",
    version="1.4.0"
)


# ---------------- APPLICATION INSIGHTS ----------------

if os.getenv("APPLICATIONINSIGHTS_CONNECTION_STRING"):
    configure_azure_monitor()
    FastAPIInstrumentor.instrument_app(app)


# ---------------- PROMETHEUS MONITORING ----------------

Instrumentator().instrument(app).expose(
    app,
    endpoint="/metrics",
    include_in_schema=False
)


# ---------------- AZURE BLOB STORAGE ----------------

STORAGE_ACCOUNT_URL = os.getenv(
    "AZURE_STORAGE_ACCOUNT_URL",
    "https://nexusapstorage2026.blob.core.windows.net"
)

CONTAINER_NAME = os.getenv(
    "AZURE_STORAGE_CONTAINER",
    "nexus-documents"
)


def get_blob_container():
    try:
        credential = DefaultAzureCredential()

        blob_service = BlobServiceClient(
            account_url=STORAGE_ACCOUNT_URL,
            credential=credential
        )

        return blob_service.get_container_client(CONTAINER_NAME)

    except Exception as exc:
        raise HTTPException(
            status_code=503,
            detail="Azure Blob Storage is currently unavailable"
        ) from exc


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
    location: str = Field(min_length=1, max_length=255)
    latitude: float | None = Field(default=None, ge=-90, le=90)
    longitude: float | None = Field(default=None, ge=-180, le=180)


class InventoryCreate(BaseModel):
    product_name: str
    warehouse_name: str
    quantity: int = Field(ge=0)
    low_stock_threshold: int = Field(ge=0)


class InventoryQuantityUpdate(BaseModel):
    quantity: int = Field(ge=0)


# ---------------- DELIVERY TIME CALCULATION ----------------

def calculate_delivery_statistics(shipments):
    delivered_shipments = [
        shipment
        for shipment in shipments
        if shipment.status == "Delivered"
    ]

    dated_deliveries = [
        shipment
        for shipment in delivered_shipments
        if shipment.created_at is not None
        and shipment.delivered_at is not None
    ]

    delivery_days = [
        (shipment.delivered_at - shipment.created_at).days
        for shipment in dated_deliveries
    ]

    average_delivery_time = (
        round(sum(delivery_days) / len(delivery_days), 2)
        if delivery_days
        else None
    )

    return {
        "completed_deliveries": len(delivered_shipments),
        "average_delivery_time_days": average_delivery_time
    }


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
    db.flush()

    # Record the initial shipment status
    initial_history = models.ShipmentStatusHistory(
        shipment_id=new_shipment.id,
        previous_status=None,
        new_status=new_shipment.status,
        changed_at=datetime.utcnow()
    )

    db.add(initial_history)
    db.commit()
    db.refresh(new_shipment)

    return new_shipment


@app.get("/shipments")
def get_shipments(db: Session = Depends(get_db)):
    return db.query(models.Shipment).all()


@app.get("/delay-predictions")
def get_delay_predictions(db: Session = Depends(get_db)):
    """
    Classify shipments using their expected delivery date and current status.
    This is rule-based delivery-risk guidance, not a machine-learning forecast.
    """
    today = date.today()
    shipments = db.query(models.Shipment).all()

    predictions = []

    for shipment in shipments:
        days_until_delivery = (shipment.expected_delivery - today).days

        if shipment.status == "Delivered":
            prediction = "Delivered"
        elif days_until_delivery < 0:
            prediction = "Overdue"
        elif days_until_delivery == 0:
            prediction = "Due Today"
        elif days_until_delivery <= 3 or shipment.status == "Delayed":
            prediction = "At Risk"
        else:
            prediction = "On Track"

        predictions.append({
            "tracking_number": shipment.tracking_number,
            "product_name": shipment.product_name,
            "origin": shipment.origin,
            "destination": shipment.destination,
            "expected_delivery": shipment.expected_delivery,
            "current_status": shipment.status,
            "days_until_delivery": days_until_delivery,
            "delivery_prediction": prediction
        })

    summary = {
        category: sum(
            1 for item in predictions
            if item["delivery_prediction"] == category
        )
        for category in [
            "On Track",
            "At Risk",
            "Due Today",
            "Overdue",
            "Delivered"
        ]
    }

    return {
        "generated_date": today,
        "total_shipments": len(predictions),
        "summary": summary,
        "predictions": predictions
    }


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

    # Avoid recording duplicate status changes
    if previous_status == update.new_status:
        return {
            "message": "Shipment is already in this status",
            "notification": "Not required",
            "shipment": shipment
        }

    shipment.status = update.new_status

    # Record the first delivery date
    if (
        update.new_status == "Delivered"
        and shipment.delivered_at is None
    ):
        shipment.delivered_at = date.today()

    # Save shipment status history
    history = models.ShipmentStatusHistory(
        shipment_id=shipment.id,
        previous_status=previous_status,
        new_status=update.new_status,
        changed_at=datetime.utcnow()
    )

    db.add(history)
    db.commit()
    db.refresh(shipment)

    notification_status = "Not required"

    # Send notification when shipment becomes delayed
    if update.new_status == "Delayed" and previous_status != "Delayed":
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

        sent, notification_status = send_notification(subject, body)

    return {
        "message": "Shipment status updated successfully",
        "notification": notification_status,
        "shipment": shipment
    }


# ---------------- SHIPMENT STATUS HISTORY ----------------

@app.get("/shipments/{tracking_number}/history")
def get_shipment_status_history(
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

    history = db.query(
        models.ShipmentStatusHistory
    ).filter(
        models.ShipmentStatusHistory.shipment_id == shipment.id
    ).order_by(
        models.ShipmentStatusHistory.changed_at.asc(),
        models.ShipmentStatusHistory.id.asc()
    ).all()

    return {
        "tracking_number": tracking_number,
        "current_status": shipment.status,
        "total_status_changes": len(history),
        "history": [
            {
                "previous_status": item.previous_status,
                "new_status": item.new_status,
                "changed_at": item.changed_at
            }
            for item in history
        ]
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

    location_name = location.location.strip()

    if not location_name:
        raise HTTPException(
            status_code=400,
            detail="Location cannot be empty"
        )

    # Latitude and longitude must be provided together
    if (
        (location.latitude is None)
        != (location.longitude is None)
    ):
        raise HTTPException(
            status_code=400,
            detail="Both latitude and longitude must be provided together"
        )

    shipment.location = location_name

    if location.latitude is not None:
        shipment.latitude = location.latitude
        shipment.longitude = location.longitude

    db.commit()
    db.refresh(shipment)

    return {
        "message": "Shipment location updated successfully",
        "shipment": shipment
    }


# ---------------- SHIPMENT DOCUMENTS ----------------

@app.post("/shipments/{tracking_number}/documents")
def upload_shipment_document(
    tracking_number: str,
    file: UploadFile = File(...),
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

    if not file.filename:
        raise HTTPException(
            status_code=400,
            detail="Filename is required"
        )

    safe_filename = Path(file.filename).name

    if safe_filename != file.filename or safe_filename in (".", ".."):
        raise HTTPException(
            status_code=400,
            detail="Invalid filename"
        )

    allowed_extensions = {".pdf", ".png", ".jpg", ".jpeg"}

    if Path(safe_filename).suffix.lower() not in allowed_extensions:
        raise HTTPException(
            status_code=400,
            detail="Only PDF, PNG and JPG documents are allowed"
        )

    blob_name = (
        f"shipments/{tracking_number}/"
        f"{uuid.uuid4().hex}_{safe_filename}"
    )

    container = get_blob_container()

    try:
        blob_client = container.get_blob_client(blob_name)

        blob_client.upload_blob(
            file.file,
            overwrite=False,
            metadata={
                "tracking_number": tracking_number
            },
            content_settings=ContentSettings(
                content_type=file.content_type or "application/octet-stream"
            )
        )

        return {
            "message": "Shipment document uploaded successfully",
            "tracking_number": tracking_number,
            "filename": safe_filename,
            "blob_name": blob_name
        }

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail="Unable to upload shipment document"
        ) from exc

    finally:
        file.file.close()


@app.get("/shipments/{tracking_number}/documents")
def list_shipment_documents(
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

    container = get_blob_container()

    try:
        prefix = f"shipments/{tracking_number}/"

        documents = [
            {
                "filename": blob.name.split("/")[-1],
                "blob_name": blob.name,
                "size_bytes": blob.size
            }
            for blob in container.list_blobs(
                name_starts_with=prefix
            )
        ]

        return {
            "tracking_number": tracking_number,
            "total_documents": len(documents),
            "documents": documents
        }

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve shipment documents"
        ) from exc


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

        sent, notification_status = send_notification(subject, body)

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
        models.Inventory.quantity <= models.Inventory.low_stock_threshold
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

        sent, notification_status = send_notification(subject, body)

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

    delivery_statistics = calculate_delivery_statistics(shipments)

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
            ),
            **delivery_statistics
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

    delivery_statistics = calculate_delivery_statistics(shipments)

    return {
        "report_title": "NEXUS Operations Report",
        "generated_date": date.today(),
        "shipment_report": {
            "total_shipments": len(shipments),
            "status_summary": shipment_status_summary,
            **delivery_statistics,
            "shipment_details": [
                {
                    "tracking_number": item.tracking_number,
                    "product_name": item.product_name,
                    "origin": item.origin,
                    "destination": item.destination,
                    "location": item.location,
                    "latitude": item.latitude,
                    "longitude": item.longitude,
                    "status": item.status,
                    "expected_delivery": item.expected_delivery,
                    "created_at": item.created_at,
                    "delivered_at": item.delivered_at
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
