
from datetime import date, datetime

from sqlalchemy import (
    Column,
    Integer,
    String,
    Date,
    Float,
    DateTime,
    ForeignKey
)

from database import Base


# Shipment database model
class Shipment(Base):
    __tablename__ = "shipments"

    id = Column(Integer, primary_key=True, index=True)
    tracking_number = Column(String, unique=True, index=True, nullable=False)
    product_name = Column(String, nullable=False)
    origin = Column(String, nullable=False)
    destination = Column(String, nullable=False)
    expected_delivery = Column(Date, nullable=False)
    status = Column(String, default="Registered")

    # Shipment dates
    created_at = Column(Date, default=date.today, nullable=True)
    delivered_at = Column(Date, nullable=True)

    # Current shipment location
    location = Column(String, nullable=True)

    # GPS coordinates
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)


# Shipment status history model
class ShipmentStatusHistory(Base):
    __tablename__ = "shipment_status_history"

    id = Column(Integer, primary_key=True, index=True)

    shipment_id = Column(
        Integer,
        ForeignKey("shipments.id"),
        nullable=False,
        index=True
    )

    previous_status = Column(String, nullable=True)
    new_status = Column(String, nullable=False)

    changed_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )


# Inventory database model
class Inventory(Base):
    __tablename__ = "inventory"

    id = Column(Integer, primary_key=True, index=True)
    product_name = Column(String, nullable=False)
    warehouse_name = Column(String, nullable=False)
    quantity = Column(Integer, nullable=False, default=0)
    low_stock_threshold = Column(Integer, nullable=False, default=10)
