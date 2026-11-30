"""add login_throttles table

Revision ID: c4e91b7a2d08
Revises: a1c8e4f90b21
Create Date: 2026-11-30 18:45:00.000000

Replacement for a migration that was applied to production but never
committed. Production is already stamped c4e91b7a2d08 with this table
present, so upgrade() is idempotent: it only creates the table when it is
missing. The schema matches the live table exactly.
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "c4e91b7a2d08"
down_revision: Union[str, Sequence[str], None] = "a1c8e4f90b21"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if "login_throttles" in inspector.get_table_names():
        return
    op.create_table(
        "login_throttles",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("subject", sa.String(), nullable=False),
        sa.Column("failures", sa.Integer(), nullable=False, server_default=sa.text("0")),
        sa.Column("locked_until", sa.DateTime(timezone=True), nullable=True),
        sa.PrimaryKeyConstraint("id", name="login_throttles_pkey"),
    )
    op.create_index(
        "ix_login_throttles_subject", "login_throttles", ["subject"], unique=True
    )


def downgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if "login_throttles" in inspector.get_table_names():
        op.drop_index("ix_login_throttles_subject", table_name="login_throttles")
        op.drop_table("login_throttles")
