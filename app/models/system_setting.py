from sqlalchemy import Column, Integer, DateTime, Numeric
from sqlalchemy.sql import func
from app.db.database import Base


class SystemSettings(Base):
    __tablename__ = "system_settings"

    id                              = Column(Integer, primary_key=True)
    bharat_verify_balance           = Column(Numeric(14, 2), default=0)
    bharat_verify_last_synced_at    = Column(DateTime(timezone=True), nullable=True)
    updated_at                      = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())