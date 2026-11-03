# app/services/report_registry.py
# ═══════════════════════════════════════════════════════════════════
# One ReportDef per report category. This is the ONLY file that knows
# about your CRM models. Everything else (filters, sorting, summary,
# charts, CSV/XLSX/PDF) is generic and driven by these definitions.
#
# !! Every model_path / attr below is an ASSUMPTION. Open your real
# !! models (step 1 of your plan) and fix names before running.
#
# Security: only attributes listed here can be selected, sorted or
# filtered, so users can never ask for arbitrary columns.
# ═══════════════════════════════════════════════════════════════════
from __future__ import annotations
from dataclasses import dataclass
from typing import Optional, Tuple


@dataclass(frozen=True)
class Col:
    key: str                 # name used by the API / frontend
    label: str               # header text
    attr: str                # model attribute; "account.name" follows a relationship
    type: str = "text"       # text | number | money | date | status
    default: bool = True     # shown when the user hasn't picked columns


@dataclass(frozen=True)
class ReportDef:
    key: str
    label: str
    model_path: str                      # "app.models.deal:Deal"
    columns: Tuple[Col, ...]
    date_attr: str = "created_at"        # column the date filter applies to
    owner_attr: Optional[str] = "owner_id"
    status_attr: Optional[str] = "status"
    search_attrs: Tuple[str, ...] = ()   # columns the free-text search hits
    sum_attr: Optional[str] = None       # money column totalled in the summary
    sum_label: str = "Total value"
    default_sort: str = "created_at"
    tenant_attr: str = "tenant_id"
    default_filters: Optional[dict] = None  # applied when the category is opened, e.g. won only


REPORTS: dict[str, ReportDef] = {}


def _reg(d: ReportDef) -> None:
    REPORTS[d.key] = d


_reg(ReportDef(
    key="accounts_contacts", label="Account and contact reports",
    model_path="app.models.contact:Contact",
    columns=(
        Col("name", "Name", "name"), Col("email", "Email", "email"),
        Col("phone", "Phone", "phone"), Col("account", "Account", "account.name"),
        Col("status", "Status", "status", "status"),
        Col("owner", "Owner ID", "owner_id", "number", False),
        Col("created", "Created", "created_at", "date"),
    ),
    search_attrs=("name", "email", "phone"),
))

_reg(ReportDef(
    key="deals", label="Deal reports", model_path="app.models.deal:Deal",
    columns=(
        Col("name", "Deal", "name"), Col("account", "Account", "account.name"),
        Col("amount", "Amount", "amount", "money"), Col("stage", "Stage", "stage", "status"),
        Col("close", "Expected close", "expected_close_date", "date"),
        Col("owner", "Owner ID", "owner_id", "number", False),
        Col("created", "Created", "created_at", "date"),
    ),
    status_attr="stage", search_attrs=("name",), sum_attr="amount", sum_label="Won value",
    # "Deal reports" opens showing WON records only. The value must match your DB
    # exactly (case-insensitive), e.g. "won" vs "closed_won".
    default_filters={"status": "won", "date_preset": "all_time"},
))

_reg(ReportDef(
    key="campaigns", label="Campaign reports", model_path="app.models.campaign:Campaign",
    columns=(
        Col("name", "Campaign", "name"), Col("type", "Type", "type"),
        Col("status", "Status", "status", "status"), Col("budget", "Budget", "budget", "money"),
        Col("start", "Start", "start_date", "date"), Col("end", "End", "end_date", "date"),
        Col("created", "Created", "created_at", "date", False),
    ),
    search_attrs=("name", "type"), sum_attr="budget", sum_label="Total budget",
))

_reg(ReportDef(
    key="products", label="Product reports", model_path="app.models.product:Product",
    columns=(
        Col("name", "Product", "name"), Col("sku", "SKU", "sku"),
        Col("category", "Category", "category"), Col("price", "Price", "price", "money"),
        Col("stock", "Stock", "stock_quantity", "number"),
        Col("status", "Status", "status", "status"),
        Col("created", "Created", "created_at", "date", False),
    ),
    owner_attr=None, search_attrs=("name", "sku", "category"),
))

_reg(ReportDef(
    key="vendors", label="Vendor reports", model_path="app.models.vendor:Vendor",
    columns=(
        Col("name", "Vendor", "name"), Col("email", "Email", "email"),
        Col("phone", "Phone", "phone"), Col("category", "Category", "category"),
        Col("status", "Status", "status", "status"),
        Col("created", "Created", "created_at", "date"),
    ),
    search_attrs=("name", "email", "category"),
))

_reg(ReportDef(
    key="quotes", label="Quote reports", model_path="app.models.quote:Quote",
    columns=(
        Col("number", "Quote #", "quote_number"), Col("account", "Account", "account.name"),
        Col("total", "Total", "total", "money"), Col("status", "Status", "status", "status"),
        Col("valid_until", "Valid until", "valid_until", "date"),
        Col("owner", "Owner ID", "owner_id", "number", False),
        Col("created", "Created", "created_at", "date"),
    ),
    search_attrs=("quote_number",), sum_attr="total", sum_label="Quoted value",
))

_reg(ReportDef(
    key="invoices", label="Invoice reports", model_path="app.models.invoice:Invoice",
    columns=(
        Col("number", "Invoice #", "invoice_number"), Col("account", "Account", "account.name"),
        Col("total", "Total", "total", "money"), Col("status", "Status", "status", "status"),
        Col("due", "Due date", "due_date", "date"),
        Col("created", "Created", "created_at", "date"),
    ),
    owner_attr=None, search_attrs=("invoice_number",), sum_attr="total", sum_label="Invoiced value",
))

_reg(ReportDef(
    key="meetings", label="Meeting reports", model_path="app.models.meeting:Meeting",
    columns=(
        Col("title", "Meeting", "title"), Col("start", "Starts", "start_time", "date"),
        Col("location", "Location", "location"), Col("status", "Status", "status", "status"),
        Col("owner", "Owner ID", "owner_id", "number", False),
    ),
    date_attr="start_time", search_attrs=("title", "location"), default_sort="start_time",
))