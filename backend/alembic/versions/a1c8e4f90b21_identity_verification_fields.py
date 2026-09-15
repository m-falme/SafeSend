"""identity fields on verification requests and listed_name on sellers

Revision ID: a1c8e4f90b21
Revises: 7b02d3a71a75
Create Date: 2026-09-15 21:52:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "a1c8e4f90b21"
down_revision: Union[str, Sequence[str], None] = "7b02d3a71a75"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    seller_cols = {c["name"] for c in inspector.get_columns("sellers")}
    if "listed_name" not in seller_cols:
        op.add_column("sellers", sa.Column("listed_name", sa.String(), nullable=True))

    vr_cols = {c["name"] for c in inspector.get_columns("verification_requests")}
    for name, col in [
        ("full_name", sa.Column("full_name", sa.String(), nullable=True)),
        ("id_number", sa.Column("id_number", sa.String(), nullable=True)),
        ("id_last4", sa.Column("id_last4", sa.String(), nullable=True)),
        ("id_hash", sa.Column("id_hash", sa.String(), nullable=True)),
        ("id_document_url", sa.Column("id_document_url", sa.String(), nullable=True)),
        ("id_document_public_id", sa.Column("id_document_public_id", sa.String(), nullable=True)),
        ("review_note", sa.Column("review_note", sa.Text(), nullable=True)),
    ]:
        if name not in vr_cols:
            op.add_column("verification_requests", col)


def downgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    vr_cols = {c["name"] for c in inspector.get_columns("verification_requests")}
    for name in [
        "review_note",
        "id_document_public_id",
        "id_document_url",
        "id_hash",
        "id_last4",
        "id_number",
        "full_name",
    ]:
        if name in vr_cols:
            op.drop_column("verification_requests", name)
    seller_cols = {c["name"] for c in inspector.get_columns("sellers")}
    if "listed_name" in seller_cols:
        op.drop_column("sellers", "listed_name")
