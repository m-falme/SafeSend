from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Column,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    JSON,
    String,
    Text,
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base


class Seller(Base):
    __tablename__ = "sellers"

    id = Column(Integer, primary_key=True, index=True)
    till_number = Column(String, index=True, nullable=True)
    phone_number = Column(String, index=True, nullable=True)
    instagram_handle = Column(String, index=True, nullable=True)
    business_name = Column(String, nullable=True)
    pickup_location = Column(String, nullable=True)
    is_verified = Column(Boolean, nullable=False, default=False, server_default="false")
    verified_at = Column(DateTime(timezone=True), nullable=True)
    listed_name = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    reports = relationship("Report", back_populates="seller")
    verification_requests = relationship("VerificationRequest", back_populates="seller")


class Report(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True)
    seller_id = Column(Integer, ForeignKey("sellers.id"), nullable=True)
    description = Column(Text, nullable=True)
    chat_excerpt = Column(Text, nullable=True)
    risk_level = Column(String, nullable=True)
    screenshot_url = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    seller = relationship("Seller", back_populates="reports")

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class Investigation(Base):
    __tablename__ = "investigations"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    submitted_evidence = Column(JSON, nullable=True)
    trust_score = Column(Integer, nullable=True)
    risk_level = Column(String, nullable=True)
    reasoning = Column(Text, nullable=True)
    recommendations = Column(JSON, nullable=True)
    matched_report_ids = Column(JSON, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class VerificationRequest(Base):
    __tablename__ = "verification_requests"
    __table_args__ = (
        CheckConstraint(
            "status IN ('pending', 'payment_initiated', 'payment_confirmed', 'approved', 'rejected')",
            name="ck_verification_requests_status",
        ),
        Index("ix_verification_requests_seller", "seller_id"),
    )

    id = Column(Integer, primary_key=True, index=True)
    seller_id = Column(Integer, ForeignKey("sellers.id"), nullable=False)
    requested_by_user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    contact_phone = Column(String, nullable=False)
    status = Column(String, nullable=False, default="pending", server_default="pending")
    full_name = Column(String, nullable=True)
    id_number = Column(String, nullable=True)
    id_last4 = Column(String, nullable=True)
    id_hash = Column(String, nullable=True)
    id_document_url = Column(String, nullable=True)
    id_document_public_id = Column(String, nullable=True)
    review_note = Column(Text, nullable=True)
    mpesa_checkout_request_id = Column(String, nullable=True)
    mpesa_receipt = Column(String, nullable=True)
    amount = Column(Integer, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    resolved_at = Column(DateTime(timezone=True), nullable=True)

    seller = relationship("Seller", back_populates="verification_requests")
    requested_by = relationship("User")