"""Read-only scoped aggregates. Ranges are inclusive calendar dates, never rolling hours."""

from datetime import date, timedelta
from fastapi import HTTPException
from sqlalchemy import func, case
from app.core.scoping import scope_users, scope_query, scope_leads
from app.models.lead import Lead as L
from app.models.user import User
from app.models.tenant import Tenant
from app.models.task import Task as T
from app.models.proposal import Proposal
from app.models.calendar_event import CalendarEvent as Event
from app.models.meeting import Meeting
from app.models.lead_schedule import LeadSchedule as Schedule
from app.models.fintech import LoanApplication as Loan, LoanStage, Lender, Commission
from app.routes.fintech_common_routes import scope_loans
from app.services.industry_module_service import tenant_enabled_keys


def label(value):
    return str(getattr(value, "value", value) or "Unknown").replace("_", " ").title()


def ratio(n, total):
    return round(n * 100 / total, 1) if total else 0


def build_view(db, user, tenant, industry, view, start, end, member):
    tiles, charts, sections, members, agenda = {}, {}, [], [], []
    defaults = []
    pair = []
    notes = []
    today = date.today()

    def scoped(model, owner):
        return scope_query(db.query(model), user, db, owner_field=owner)

    def period(q, col):
        return q.filter(col >= start, col < end + timedelta(days=1)) if start else q

    def tile(key, title, value, unit="", path=None, **params):
        tiles[key] = dict(title=title, value=value, unit=unit, path=path, params=params)

    def graph(key, title, values, kind="category", money=False):
        charts[key] = dict(
            title=title,
            kind=kind,
            money=money,
            points=[dict(name=str(k), value=v) for k, v in values],
        )

    def trend(key, title, q, col, amount=None):
        grain = "month" if not start or (end - start).days > 100 else "day"
        bucket = func.date_trunc(grain, col)
        measure = func.count() if amount is None else func.sum(amount)
        rows = (
            q.with_entities(bucket, measure)
            .filter(col.isnot(None))
            .group_by(bucket)
            .order_by(bucket)
            .all()
        )
        graph(
            key,
            title,
            [
                (d.strftime("%Y-%m" if grain == "month" else "%d %b"), float(n or 0))
                for d, n in rows
            ],
            "trend",
            amount is not None,
        )

    def groups(q, col, amount=None):
        metric = func.count() if amount is None else func.sum(amount)
        return {
            str(getattr(k, "value", k) or ""): float(n or 0)
            for k, n in q.with_entities(col, metric)
            .group_by(col)
            .order_by(metric.desc(), col)
        }

    def section(title, columns, rows):
        sections.append(dict(title=title, columns=columns, rows=list(rows)))

    def total(q, col):
        return float(q.with_entities(func.sum(col)).scalar() or 0)

    def events(q, col, title, kind, status):
        if view != "calendar":
            return
        for d, name, s in (
            q.with_entities(col, title, status)
            .filter(col.isnot(None))
            .order_by(col)
            .limit(501)
        ):
            agenda.append(
                dict(date=d.isoformat(), name=name, kind=kind, status=label(s))
            )

    lead = scope_leads(db.query(L), user, db)
    task = scoped(T, "assigned_to")
    if view == "team":
        members = [
            dict(id=i, name=n, status=s)
            for i, n, s in scope_users(db.query(User), user, db)
            .with_entities(User.id, User.full_name, User.status)
            .order_by(User.full_name)
        ]
        if member is not None:
            if not any(x["id"] == member for x in members):
                raise HTTPException(403, "Member outside team")
            lead = lead.filter(L.assigned_to == member)
            task = task.filter(T.assigned_to == member)
    else:
        member = None
    leads = period(lead, L.created_at)
    tasks = period(task, T.due_date)

    def leadtile(key, title, n, unit="", **filters):
        tile(key, title, n, unit, "/leads", owner=member, **filters)

    if view != "calendar":
        notes.append(
            "Lead metrics show current outcomes for leads created in the range. Won value uses lead estimates."
        )
        labels = (
            ((tenant.settings or {}).get("lead_status_labels") or {}) if tenant else {}
        )
        counts = groups(leads, L.status)
        amounts = groups(leads, L.status, L.estimated_value)
        statuses = list(
            dict.fromkeys(
                [
                    "new",
                    "attempt_to_call",
                    "call_again",
                    "contacted",
                    "qualified",
                    "proposal_sent",
                    "won",
                    "lost",
                    *labels,
                    *counts,
                ]
            )
        )
        n = sum(counts.values())
        won = counts.get("won", 0)
        tile(
            "qualifiedRate",
            "Qualification rate",
            ratio(counts.get("qualified", 0), n),
            "%",
        )
        tile("lostRate", "Loss rate", ratio(counts.get("lost", 0), n), "%")
        tile(
            "highest",
            "Highest lead value",
            float(leads.with_entities(func.max(L.estimated_value)).scalar() or 0),
            "money",
        )
        leadtile("leads", "Total leads", n)
        leadtile("value", "Lead value", sum(amounts.values()), "money")
        for s in statuses:
            if not s:
                continue
            name = labels.get(s) or label(s)
            leadtile("lead." + s, name + " leads", counts.get(s, 0), status=s)
            leadtile(
                "value." + s, name + " value", amounts.get(s, 0), "money", status=s
            )
            tile("share." + s, name + " share", ratio(counts.get(s, 0), n), "%")
        by_source = (
            leads.with_entities(
                L.source,
                func.count().filter(L.status == "won"),
                func.count().filter(L.status == "lost"),
            )
            .group_by(L.source)
            .order_by(L.source)
        )
        charts["comparison"] = dict(
            title="Wins and losses by source",
            kind="multi",
            money=False,
            points=[dict(name=label(k), value=w, second=l) for k, w, l in by_source],
        )
        open_count = n - won - counts.get("lost", 0)
        leadtile("open", "Open deals", open_count, assignment="open")
        leadtile(
            "pipeline",
            "Pipeline value",
            sum(v for k, v in amounts.items() if k not in ("won", "lost")),
            "money",
            assignment="open",
        )
        tile("conversion", "Conversion rate", ratio(won, n), "%")
        tile("win", "Win rate", ratio(won, won + counts.get("lost", 0)), "%")
        tile(
            "average", "Average lead value", sum(amounts.values()) / max(1, n), "money"
        )
        unassigned = leads.filter(L.assigned_to.is_(None)).count()
        leadtile("unassigned", "Unassigned leads", unassigned, assignment="unassigned")
        leadtile("assigned", "Assigned leads", n - unassigned, assignment="assigned")
        graph(
            "funnel",
            "Sales pipeline",
            [
                ("Leads", n),
                (
                    "Qualified or later",
                    sum(
                        counts.get(k, 0) for k in ("qualified", "proposal_sent", "won")
                    ),
                ),
                ("Proposal or won", counts.get("proposal_sent", 0) + won),
                ("Won", won),
            ],
            "funnel",
        )
        graph(
            "status",
            "Lead status",
            [(labels.get(k) or label(k), v) for k, v in counts.items()],
        )
        graph(
            "values",
            "Value by status",
            [(labels.get(k) or label(k), v) for k, v in amounts.items()],
            money=True,
        )
        graph(
            "outcomes", "Won vs lost", [("Won", won), ("Lost", counts.get("lost", 0))]
        )
        graph(
            "assignment",
            "Lead assignment",
            [("Assigned", n - unassigned), ("Unassigned", unassigned)],
        )
        trend("generation", "Lead generation", leads, L.created_at)
        trend(
            "wonValue",
            "Won value by lead creation",
            leads.filter(L.status == "won"),
            L.created_at,
            L.estimated_value,
        )
        trend(
            "pipelineTrend", "Lead value trend", leads, L.created_at, L.estimated_value
        )
        for key, col in [
            ("priority", L.priority),
            ("source", L.source),
            ("industry", L.industry_group),
        ]:
            values = groups(leads, col)
            graph(key, "Leads by " + key, [(label(k), v) for k, v in values.items()])
            if key == "priority":
                for k in ["low", "medium", "high", "urgent"]:
                    values.setdefault(k, 0)
            if key != "industry":
                for k, v in values.items():
                    if k:
                        leadtile(key + "." + k, label(k) + " " + key, v, **{key: k})
        if view == "lead":
            agents = (
                scope_users(db.query(User), user, db)
                .with_entities(User.id, User.full_name)
                .subquery()
            )
            owners = (
                leads.outerjoin(agents, L.assigned_to == agents.c.id)
                .with_entities(
                    agents.c.full_name,
                    func.count(L.id),
                    func.count(L.id).filter(L.status == "won"),
                    func.sum(L.estimated_value),
                )
                .group_by(agents.c.id, agents.c.full_name)
                .order_by(func.count(L.id).desc())
                .all()
            )
            graph(
                "owner",
                "Leads by owner",
                [(a or "Unassigned / other", b) for a, b, c, d in owners],
            )
            section(
                "Owner performance",
                ["Owner", "Leads", "Won", "Value"],
                (
                    [a or "Unassigned / other", b, c, float(d or 0)]
                    for a, b, c, d in owners
                ),
            )
        if view in ("combined", "lead"):
            section(
                "Recent leads",
                ["Lead", "Status", "Source", "Value"],
                (
                    [a, labels.get(b) or label(b), c, float(d or 0)]
                    for a, b, c, d in leads.with_entities(
                        L.name, L.status, L.source, L.estimated_value
                    )
                    .order_by(L.created_at.desc())
                    .limit(8)
                ),
            )
            src = (
                leads.with_entities(
                    L.source,
                    func.count(),
                    func.count().filter(L.status == "qualified"),
                    func.count().filter(L.status == "won"),
                )
                .group_by(L.source)
                .order_by(func.count().desc())
                .all()
            )
            section(
                "Lead sources",
                ["Source", "Leads", "Qualified", "Won", "Conversion"],
                ([a or "Other", b, c, d, str(ratio(d, b)) + "%"] for a, b, c, d in src),
            )
        defaults = ["leads", "lead.qualified", "pipeline", "value.won", "conversion"]
        pair = ["funnel", "wonValue"]
        if view == "lead":
            defaults = ["leads", "lead.new", "lead.qualified", "lead.won", "conversion"]
            pair = ["funnel", "generation"]
            age = case(
                (L.created_at >= today - timedelta(days=7), "0–7 days"),
                (L.created_at >= today - timedelta(days=15), "8–15 days"),
                (L.created_at >= today - timedelta(days=30), "16–30 days"),
                (L.created_at >= today - timedelta(days=60), "31–60 days"),
                else_="61+ days",
            )
            graph("age", "Lead age", groups(leads, age).items())
            section(
                "Highest value leads",
                ["Lead", "Priority", "Expected close", "Value"],
                (
                    [a, label(b), c, float(d or 0)]
                    for a, b, c, d in leads.with_entities(
                        L.name, L.priority, L.expected_close_date, L.estimated_value
                    )
                    .order_by(L.estimated_value.desc().nullslast())
                    .limit(8)
                ),
            )
        if view == "combined":
            proposals = groups(
                period(scoped(Proposal, "created_by"), Proposal.created_at),
                Proposal.status,
            )
            tile("proposals", "Total proposals", sum(proposals.values()))
            for k in {
                "draft",
                "sent",
                "negotiation",
                "accepted",
                "declined",
                *proposals,
            }:
                tile("proposal." + k, label(k) + " proposals", proposals.get(k, 0))
            graph(
                "proposals",
                "Proposal status",
                [(label(k), v) for k, v in proposals.items()],
            )
    if view in ("combined", "team", "calendar"):
        notes.append(
            "Tasks use due dates. Meetings, events and follow-ups use scheduled dates."
        )
        tc = groups(tasks, T.status)

        def tasktile(key, title, value, status=""):
            tile(key, title, value, "", "/tasks", taskStatus=status, owner=member)

        tasktile("tasks", "Tasks due" if start else "Total tasks", sum(tc.values()))
        for s in ("pending", "in_progress", "completed", "cancelled"):
            tasktile("task." + s, label(s) + " tasks", tc.get(s, 0), s)
        late = tasks.filter(
            T.due_date < today, T.status.in_(["pending", "in_progress"])
        )
        tasktile("late", "Overdue tasks", late.count(), "overdue")
        tile(
            "completion",
            "Task completion",
            ratio(tc.get("completed", 0), sum(tc.values())),
            "%",
        )
        graph("taskStatus", "Task performance", [(label(k), v) for k, v in tc.items()])
        trend("due", "Tasks due", tasks, T.due_date)
        events(tasks, T.due_date, T.title, "Task", T.status)
        section(
            "Tasks by due date",
            ["Task", "Due", "Priority", "Status"],
            (
                [a, b, label(c), label(d)]
                for a, b, c, d in tasks.with_entities(
                    T.title, T.due_date, T.priority, T.status
                )
                .order_by(T.due_date.asc().nullslast())
                .limit(12)
            ),
        )
    if view == "combined":
        # Place the two half-width cards before the full-width source table.
        recent = next(i for i, item in enumerate(sections) if item["title"] == "Recent leads")
        sections.insert(recent + 1, sections.pop())
    if view in ("combined", "team"):
        stats = leads.with_entities(
            L.assigned_to,
            func.count(),
            func.count().filter(L.status == "won"),
            func.sum(L.estimated_value).filter(L.status == "won"),
        ).group_by(L.assigned_to)
        by_id = {i: (c, w, float(v or 0)) for i, c, w, v in stats}
        people = (
            members
            if view == "team"
            else [
                dict(id=i, name=n)
                for i, n in scope_users(db.query(User), user, db)
                .with_entities(User.id, User.full_name)
                .filter(User.id.in_([i for i in by_id if i]))
            ]
        )
        people = [x for x in people if not member or x["id"] == member]
        work = groups(tasks, T.assigned_to)
        rows = []
        for x in people:
            c, w, v = by_id.get(x["id"], (0, 0, 0))
            rows.append(
                [x["name"], c, w, str(ratio(w, c)) + "%", work.get(str(x["id"]), 0), v]
            )
        rows.sort(key=lambda r: r[-1], reverse=True)
        section(
            "Team performance",
            ["Member", "Leads", "Won", "Conversion", "Tasks", "Won value"],
            rows,
        )
        for key, index, title in [
            ("owners", 1, "Leads by member"),
            ("deals", 2, "Wins by member"),
            ("work", 4, "Task workload"),
            ("sales", 5, "Won value by member"),
        ]:
            graph(key, title, [(r[0], r[index]) for r in rows], money=index == 5)
        if view == "team":
            tile("members", "Team members", len(people))
            tile(
                "active", "Active members", sum(x["status"] == "active" for x in people)
            )
            if user.role == "admin" and not member and len(people) <= 200:
                tiles["members"]["path"] = "/team"
                tiles["active"].update(path="/team", params={"status": "active"})
            defaults = ["members", "active", "assigned", "lead.won", "value.won"]
            pair = ["owners", "wonValue"]
            notes.append("Member counts reflect current membership.")
    if view in ("combined", "calendar", "lead", "team"):
        distribution = []
        for model, owner, col, key, title, attr in [
            (
                Schedule,
                "user_id",
                Schedule.scheduled_at,
                "follow",
                "Lead activities",
                Schedule.activity_type,
            ),
            (
                Meeting,
                "created_by",
                Meeting.scheduled_at,
                "meetings",
                "Meetings",
                Meeting.status,
            ),
            (
                Event,
                "created_by",
                Event.start_time,
                "events",
                "Calendar events",
                Event.event_type,
            ),
        ]:
            if view == "lead" and model != Schedule:
                continue
            q = period(scoped(model, owner), col)
            if member:
                q = q.filter(getattr(model, owner) == member)
            values = groups(q, attr)

            def calendar_tile(id_, caption, count, category=None):
                tile(
                    id_,
                    caption,
                    count,
                    "",
                    "/calendar",
                    origin=key,
                    category=category,
                    owner=member,
                )

            calendar_tile(key, title, sum(values.values()))
            distribution.append((title, sum(values.values())))
            for k, v in values.items():
                calendar_tile(key + "." + k, label(k) + " · " + title, v, k)
            if model == Schedule:
                for k in ("follow_up", "call"):
                    calendar_tile(
                        key + "." + k, label(k) + " activities", values.get(k, 0), k
                    )
                tile(
                    "missed",
                    "Overdue lead activities",
                    q.filter(Schedule.status == "PENDING", col < func.now()).count(),
                )
            graph(key, title, [(label(k), v) for k, v in values.items()])
            trend(key + "Trend", title + " trend", q, col)
            events(q, col, model.title, title, attr)
            if model == Schedule:
                section(
                    "Lead activities",
                    ["Activity", "Scheduled", "Status"],
                    (
                        [a, b, label(c)]
                        for a, b, c in q.with_entities(model.title, col, model.status)
                        .order_by(col.desc())
                        .limit(10)
                    ),
                )
        if view == "calendar":
            defaults = [
                "events",
                "meetings",
                "follow.follow_up",
                "task.pending",
                "late",
            ]
            graph(
                "activity",
                "Activity distribution",
                distribution + [("Tasks", sum(tc.values()))],
            )
            pair = ["activity", "eventsTrend"]
            agenda.sort(key=lambda a: a["date"])
            if len(agenda) > 500:
                notes.append(
                    "Showing the first 500 agenda items. Narrow the range to see later entries."
                )
    if view in ("industry", "combined"):
        enabled = tenant_enabled_keys(db, tenant) if tenant else set()
        if industry == "fintech" and "loans" in enabled:
            base = scope_loans(db.query(Loan).filter(Loan.tenant_id == tenant.id), user)
            apps = period(base, Loan.created_at)

            def loan_tile(key, title, v, unit="", **filters):
                tile(key, title, v, unit, "/fintech/applications", **filters)

            loan_tile("apps", "Total applications", apps.count())
            loan_tile(
                "applied",
                "Applied amount",
                total(apps, func.coalesce(Loan.requested_amount, Loan.loan_amount)),
                "money",
            )
            from app.models.bank_login import BankLogin, BankLoginQuery
            from app.models.fintech import KYCDocument

            scoped_ids = base.with_entities(Loan.id)
            logins = db.query(BankLogin).filter(
                BankLogin.tenant_id == tenant.id, BankLogin.loan_id.in_(scoped_ids)
            )
            queries = db.query(BankLoginQuery).filter(
                BankLoginQuery.bank_login_id.in_(logins.with_entities(BankLogin.id))
            )
            docs = db.query(KYCDocument).filter(
                KYCDocument.tenant_id == tenant.id, KYCDocument.loan_id.in_(scoped_ids)
            )
            for name, title, query, model, when, keys in [
                ("logins", "Bank logins", logins, BankLogin, BankLogin.login_date, []),
                (
                    "queries",
                    "Banker queries",
                    queries,
                    BankLoginQuery,
                    BankLoginQuery.raised_at,
                    ["pending", "resolved", "reopened"],
                ),
                (
                    "kyc",
                    "KYC documents",
                    docs,
                    KYCDocument,
                    KYCDocument.created_at,
                    ["pending", "verified", "rejected"],
                ),
            ]:
                sliced = period(query, when)
                dist = groups(sliced, model.status)
                tile(name, title, sum(dist.values()))
                for k in dict.fromkeys([*keys, *dist]):
                    tile(name + "." + k, label(k) + " " + title, dist.get(k, 0))
                graph(name, title, [(label(k), v) for k, v in dist.items()])
                if name == "queries":
                    tile(
                        "queries.overdue",
                        "Overdue banker queries",
                        sliced.filter(
                            model.status.in_(["pending", "reopened"]),
                            model.due_at < func.now(),
                        ).count(),
                    )
                    section(
                        "Banker queries",
                        ["Status", "Count"],
                        ([label(k), v] for k, v in dist.items()),
                    )

            for stage in LoanStage:
                k = stage.value
                field = {
                    "sanctioned": Loan.sanctioned_at,
                    "disbursed": Loan.disbursed_at,
                    "rejected": Loan.rejected_at,
                }.get(k)
                col = (
                    func.coalesce(field, Loan.created_at)
                    if field is not None
                    else Loan.created_at
                )
                q = period(base.filter(Loan.stage == stage), col)
                amount = {
                    "sanctioned": Loan.approved_amount,
                    "disbursed": Loan.disbursed_amount,
                }.get(k, func.coalesce(Loan.requested_amount, Loan.loan_amount))
                count = q.count()
                loan_tile(k, label(k), count, stage=k, stageDate="1")
                loan_tile(
                    k + "Value",
                    label(k) + " value",
                    total(q, amount),
                    "money",
                    stage=k,
                    stageDate="1",
                )
                if k == "disbursed":
                    trend("disTrend", "Disbursement trend", q, col, amount)
                    lenders = (
                        q.outerjoin(
                            Lender,
                            (Lender.id == Loan.lender_id)
                            & (Lender.tenant_id == tenant.id),
                        )
                        .with_entities(
                            Lender.name, func.count(Loan.id), func.sum(amount)
                        )
                        .group_by(Lender.name)
                        .order_by(func.sum(amount).desc().nullslast())
                        .all()
                    )
                    section(
                        "Top lenders",
                        ["Lender", "Disbursed", "Value"],
                        ([a or "Unassigned", b, float(c or 0)] for a, b, c in lenders),
                    )
                    graph(
                        "lenders",
                        "Lender performance",
                        [(a or "Unassigned", float(c or 0)) for a, b, c in lenders],
                        money=True,
                    )
            counts = groups(apps, Loan.stage)
            total_apps = sum(counts.values())
            tile(
                "approvalRate",
                "Sanctioned or disbursed",
                ratio(
                    counts.get("sanctioned", 0) + counts.get("disbursed", 0), total_apps
                ),
                "%",
            )
            tile(
                "disbursementRate",
                "Disbursement rate",
                ratio(counts.get("disbursed", 0), total_apps),
                "%",
            )
            tile(
                "rejectionRate",
                "Rejection rate",
                ratio(counts.get("rejected", 0), total_apps),
                "%",
            )
            tile(
                "ticketSize",
                "Average applied amount",
                tiles["applied"]["value"] / max(1, total_apps),
                "money",
            )
            trend(
                "appliedTrend",
                "Applied amount trend",
                apps,
                Loan.created_at,
                func.coalesce(Loan.requested_amount, Loan.loan_amount),
            )
            graph(
                "loanStages",
                "Application stages",
                [(label(s), counts.get(s.value, 0)) for s in LoanStage],
            )
            graph(
                "loanFunnel",
                "Loan pipeline",
                [
                    ("Applications", sum(counts.values())),
                    (
                        "Sanctioned or paid",
                        counts.get("sanctioned", 0) + counts.get("disbursed", 0),
                    ),
                    ("Disbursed", counts.get("disbursed", 0)),
                ],
                "funnel",
            )
            types = groups(apps, Loan.loan_type)
            for k, v in types.items():
                if k:
                    loan_tile("type." + k, label(k) + " applications", v, loanType=k)
            graph("types", "Loan types", [(label(k), v) for k, v in types.items()])
            trend("applicationTrend", "Applications", apps, Loan.created_at)
            commission = scope_loans(
                db.query(Commission)
                .join(Loan, Loan.id == Commission.loan_id)
                .filter(Commission.tenant_id == tenant.id, Loan.tenant_id == tenant.id),
                user,
            )
            tile(
                "commissionExpected",
                "Expected commission",
                total(
                    period(commission, Commission.created_at),
                    Commission.expected_amount,
                ),
                "money",
            )
            trend(
                "commissionTrend",
                "Commission received",
                period(commission, Commission.received_date),
                Commission.received_date,
                Commission.received_amount,
            )
            tile(
                "commission",
                "Commission received",
                total(
                    period(commission, Commission.received_date),
                    Commission.received_amount,
                ),
                "money",
            )
            section(
                "Recent applications",
                ["Applicant", "Loan type", "Stage", "Amount"],
                (
                    [a, label(b), label(c), float(d or 0)]
                    for a, b, c, d in apps.with_entities(
                        Loan.applicant_name,
                        Loan.loan_type,
                        Loan.stage,
                        Loan.loan_amount,
                    )
                    .order_by(Loan.created_at.desc())
                    .limit(10)
                ),
            )
            if view == "industry":
                defaults = [
                    "apps",
                    "sanctioned",
                    "disbursed",
                    "disbursedValue",
                    "commission",
                ]
            pair = ["loanFunnel", "disTrend"]
            notes.append(
                "Stage tiles use the current stage and decision date when available, otherwise creation. The pipeline groups applications by creation date."
            )
        elif view == "industry":
            defaults, pair = industry_data(
                industry,
                tenant,
                leads,
                scoped,
                period,
                groups,
                tile,
                graph,
                trend,
                total,
                section,
                db,
                notes,
                defaults,
                pair,
            )
    return dict(
        tiles=tiles,
        charts=charts,
        defaults=defaults,
        pair=pair,
        sections=sections,
        members=members,
        agenda=agenda[:500],
        notes=notes,
    )


def industry_data(
    industry,
    tenant,
    leads,
    scoped,
    period,
    groups,
    tile,
    graph,
    trend,
    total,
    section,
    db,
    notes,
    defaults,
    pair,
):
    if industry == "platform":
        category = func.coalesce(Tenant.industry_template, Tenant.industry, "General")
        q = leads.outerjoin(Tenant, L.tenant_id == Tenant.id)
        values = groups(q, category)
        graph("industries", "Leads by workspace", values.items())
        section(
            "Industry comparison",
            ["Workspace", "Leads", "Won"],
            (
                [label(a), b, c]
                for a, b, c in q.with_entities(
                    category, func.count(), func.count().filter(L.status == "won")
                ).group_by(category)
            ),
        )
        return defaults, ["industries", "generation"]
    if industry == "education":
        from app.models.education import EduBatch, EduBranch, EduCourse

        for key, model in [
            ("courses", EduCourse),
            ("branches", EduBranch),
            ("batches", EduBatch),
        ]:
            q = period(
                db.query(model).filter(model.tenant_id == tenant.id), model.created_at
            )
            tile(key, label(key), q.count())
            tile(
                key + "Active",
                "Active " + key,
                q.filter(model.is_active.is_(True)).count(),
            )
            trend(key, label(key) + " created", q, model.created_at)
            section(
                label(key),
                ["Name", "Created", "Status"],
                (
                    [a, b, "Active" if c else "Inactive"]
                    for a, b, c in q.with_entities(
                        model.name, model.created_at, model.is_active
                    )
                    .order_by(model.created_at.desc())
                    .limit(10)
                ),
            )
        return ["leads", "lead.qualified", "courses", "batches", "branches"], [
            "funnel",
            "courses",
        ]

    def dataset(key, title, model, field, owner, amount=None, when=None):
        col = when if when is not None else model.created_at
        q = period(scoped(model, owner).filter(model.tenant_id == tenant.id), col)
        tile(key, title, q.count())
        values = groups(q, field)
        graph(key, title + " by stage", [(label(k), v) for k, v in values.items()])
        trend(key + "Trend", title + " trend", q, col)
        if amount is not None:
            tile(key + "Value", title + " value", total(q, amount), "money")
            trend(key + "Amount", title + " value trend", q, col, amount)
        for k, v in values.items():
            tile(key + "." + k, label(k) + " " + title, v)
        section(title, ["Stage", "Count"], ([label(k), v] for k, v in values.items()))
        return q

    if industry == "realestate":
        from app.models.realestate import ReProperty as P, ReDeal as D, ReSiteVisit as V

        p = dataset("properties", "Properties", P, P.status, "owner_id", P.price)
        dataset("visits", "Site visits", V, V.status, "owner_id", when=V.scheduled_at)
        dataset("deals", "Deals", D, D.stage, "owner_id", D.expected_value)
        booked = period(
            scoped(D, "owner_id").filter(
                D.tenant_id == tenant.id, D.booking_date.isnot(None)
            ),
            D.booking_date,
        )
        tile("bookings", "Bookings", booked.count())
        tile("bookingValue", "Booking amount", total(booked, D.booking_amount), "money")
        tile(
            "available",
            "Available properties",
            p.filter(P.status == "available").count(),
        )
        trend("bookingTrend", "Booking trend", booked, D.booking_date)
        notes.append(
            "Properties and deals use creation dates. Visits and bookings use their scheduled and booking dates."
        )
        return ["properties", "available", "visits", "bookings", "bookingValue"], [
            "deals",
            "bookingTrend",
        ]
    if industry == "it":
        from app.models.it_project import ITProject as P
        from app.models.it_ticket import ITTicket as I

        dataset("projects", "Projects", P, P.stage, "owner_id", P.value)
        tickets = dataset("tickets", "Tickets", I, I.status, "assignee_id")
        tile("openTickets", "Open tickets", tickets.filter(I.status == "open").count())
        tile(
            "lateTickets",
            "Overdue tickets",
            tickets.filter(
                I.due_date < date.today(), ~I.status.in_(["closed", "resolved"])
            ).count(),
        )
        return ["projects", "tickets", "openTickets", "projectsValue", "lateTickets"], [
            "projects",
            "projectsAmount",
        ]
    notes.append(
        "Showing lead performance for this workspace. No tenant-scoped industry dataset is connected."
    )
    return defaults, ["status", "generation"]


def calendar_items(db, user, origin, start, end, category, owner):
    sources = {
        "events": (Event, Event.start_time, Event.event_type, "created_by", "calendar"),
        "meetings": (
            Meeting,
            Meeting.scheduled_at,
            Meeting.status,
            "created_by",
            "meeting",
        ),
        "follow": (
            Schedule,
            Schedule.scheduled_at,
            Schedule.activity_type,
            "user_id",
            "schedule",
        ),
    }
    if origin not in sources:
        raise HTTPException(422, "Unknown calendar source")
    model, col, field, owner_field, kind = sources[origin]
    q = scope_query(db.query(model), user, db, owner_field=owner_field)
    if owner:
        q = q.filter(getattr(model, owner_field) == owner)
    if category:
        q = q.filter(field == category)
    if start:
        q = q.filter(col >= start, col < end + timedelta(days=1))
    return [
        dict(
            id=i,
            date=d,
            title=n,
            origin=kind,
            type="schedule" if kind == "schedule" else "meeting",
        )
        for i, d, n in q.with_entities(model.id, col, model.title).order_by(col)
    ]
