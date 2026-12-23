from sqlalchemy import Column, Integer, String, Date, Float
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

    # Current shipment location
    location = Column(String, nullable=True)

    # Retained for compatibility with existing records
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)


# Inventory database model
class Inventory(Base):
    __tablename__ = "inventory"

    id = Column(Integer, primary_key=True, index=True)
    product_name = Column(String, nullable=False)
    warehouse_name = Column(String, nullable=False)
    quantity = Column(Integer, nullable=False, default=0)
    low_stock_threshold = Column(Integer, nullable=False, default=10)