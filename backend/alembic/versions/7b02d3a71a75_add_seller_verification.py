"""add seller verification

Revision ID: 7b02d3a71a75
Revises: ca802d7f44a4
Create Date: 2026-09-14 00:12:36.215523

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = "7b02d3a71a75"
down_revision: Union[str, Sequence[str], None] = "ca802d7f44a4"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Seller verification schema.

    This Neon database already has `sellers.is_verified`, `sellers.verified_at`,
    and `verification_requests` from an earlier SafeSend attempt. Autogenerate
    therefore had nothing to create. We only add the missing id index and leave
    the leftover `users.user_id` column alone (unrelated to this checkpoint).
    """
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    tables = inspector.get_table_names()

    seller_cols = {c["name"] for c in inspector.get_columns("sellers")}
    if "is_verified" not in seller_cols:
        op.add_column(
            "sellers",
            sa.Column("is_verified", sa.Boolean(), server_default="false", nullable=False),
        )
    if "verified_at" not in seller_cols:
        op.add_column("sellers", sa.Column("verified_at", sa.DateTime(timezone=True), nullable=True))

    if "verification_requests" not in tables:
        op.create_table(
            "verification_requests",
            sa.Column("id", sa.Integer(), nullable=False),
            sa.Column("seller_id", sa.Integer(), nullable=False),
            sa.Column("requested_by_user_id", sa.Integer(), nullable=True),
            sa.Column("contact_phone", sa.String(), nullable=False),
            sa.Column("status", sa.String(), server_default="pending", nullable=False),
            sa.Column("mpesa_checkout_request_id", sa.String(), nullable=True),
            sa.Column("mpesa_receipt", sa.String(), nullable=True),
            sa.Column("amount", sa.Integer(), nullable=True),
            sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=True),
            sa.Column("resolved_at", sa.DateTime(timezone=True), nullable=True),
            sa.CheckConstraint(
                "status IN ('pending', 'payment_initiated', 'payment_confirmed', 'approved', 'rejected')",
                name="ck_verification_requests_status",
            ),
            sa.ForeignKeyConstraint(["seller_id"], ["sellers.id"]),
            sa.ForeignKeyConstraint(["requested_by_user_id"], ["users.id"]),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index("ix_verification_requests_seller", "verification_requests", ["seller_id"])

    vr_indexes = {i["name"] for i in inspector.get_indexes("verification_requests")}
    if "ix_verification_requests_id" not in vr_indexes:
        op.create_index("ix_verification_requests_id", "verification_requests", ["id"])


def downgrade() -> None:
    """Do not drop verification objects — they predated this revision on this database."""
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    vr_indexes = {i["name"] for i in inspector.get_indexes("verification_requests")}
    if "ix_verification_requests_id" in vr_indexes:
        op.drop_index("ix_verification_requests_id", table_name="verification_requests")
