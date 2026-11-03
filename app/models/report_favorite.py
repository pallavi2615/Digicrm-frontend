# app/models/report_favorite.py
# Per-user favorites. A favorite is either a saved report OR a built-in
# report category (report_key), never both. Create an Alembic migration.
from sqlalchemy import Column, DateTime, ForeignKey, Integer, String, UniqueConstraint, func

from app.db.database import Base


class ReportFavorite(Base):
    __tablename__ = "report_favorites"
    __table_args__ = (
        UniqueConstraint("user_id", "saved_report_id", "report_key", name="uq_report_favorite"),
    )

    id = Column(Integer, primary_key=True)
    tenant_id = Column(Integer, index=True, nullable=False)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    saved_report_id = Column(Integer, ForeignKey("saved_reports.id", ondelete="CASCADE"), nullable=True)
    report_key = Column(String(100), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())