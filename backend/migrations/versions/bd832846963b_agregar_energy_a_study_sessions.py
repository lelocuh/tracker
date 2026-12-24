"""agregar energy a study_sessions

Revision ID: bd832846963b
Revises: b2e289932691
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = 'bd832846963b'
down_revision: Union[str, Sequence[str], None] = 'b2e289932691'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    with op.batch_alter_table('study_sessions') as batch_op:
        batch_op.add_column(sa.Column('energy', sa.Integer(), nullable=True))


def downgrade() -> None:
    with op.batch_alter_table('study_sessions') as batch_op:
        batch_op.drop_column('energy')