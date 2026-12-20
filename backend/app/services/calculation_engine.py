"""Calculation engine (server-side mirror).

Mirrors the ratio formulas that currently live inside generateFinalReport()
in frontend/js/modules/report.js. The frontend code was NOT modified; this is
the place to move/extend calculations when you decide to compute on the server.
"""
from typing import Optional


def compute_ratios(
    current_assets: Optional[float],
    current_liabilities: Optional[float],
    inventory: Optional[float],
    total_liabilities: Optional[float],
    equity: Optional[float],
    pat: Optional[float],
    revenue: Optional[float],
) -> dict:
    inv = inventory or 0
    current = (
        current_assets / current_liabilities
        if current_assets is not None and current_liabilities not in (None, 0)
        else None
    )
    quick = (
        (current_assets - inv) / current_liabilities
        if current_assets is not None and current_liabilities not in (None, 0)
        else None
    )
    debt_to_equity = (
        total_liabilities / equity
        if total_liabilities is not None and equity not in (None, 0)
        else None
    )
    net_margin = (
        (pat / revenue) * 100
        if pat is not None and revenue not in (None, 0)
        else None
    )
    return {
        "current_ratio": current,
        "quick_ratio": quick,
        "debt_to_equity": debt_to_equity,
        "net_profit_margin_pct": net_margin,
    }
