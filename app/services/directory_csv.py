"""Import the Contacts and Companies CSV templates within the current tenant."""
import csv
import io

from fastapi import HTTPException
from pydantic import ValidationError
from sqlalchemy.exc import DataError, IntegrityError


def import_directory(db, user, content, model, schema):
    contact = model.__tablename__ == "contacts"
    required = "first_name" if contact else "name"
    columns = (("first_name", "last_name", "designation", "email", "phone") if contact
               else ("name", "industry", "location", "website", "phone", "email"))
    aliases = ({"name": "first_name", "firstname": "first_name", "lastname": "last_name"}
               if contact else {"company_name": "name"})
    total = imported = 0
    errors = []
    try:
        reader = csv.reader(io.StringIO(content.decode("utf-8-sig"), newline=""), strict=True)
        headers = ["_".join(h.strip().lower().split()) for h in next(reader, [])]
        headers = [aliases.get(h, h) for h in headers]
        if required not in headers or len(headers) != len(set(headers)):
            raise HTTPException(422, f"Use unique CSV headers including {required}.")
        for values in reader:
            if not any(v.strip() for v in values):
                continue
            total += 1
            row = dict(zip(headers, (v.strip() or None for v in values)))
            if len(values) > len(headers):
                reason = "Too many columns. Quote values containing commas."
            elif not row.get(required):
                reason = f"Missing {required}"
            else:
                try:
                    data = schema(**{k: row.get(k) for k in columns})
                    with db.begin_nested():
                        db.add(model(**data.model_dump(include=set(columns)), tenant_id=user.tenant_id,
                                     directory_entry=True, status="active",
                                     owner_id=user.id if user.role in ("executive", "manager", "sales_executive", "sales_manager") else None))
                        db.flush()
                    imported += 1
                    continue
                except ValidationError as exc:
                    reason = "Invalid " + ", ".join(str(e["loc"][0]) for e in exc.errors())
                except (DataError, IntegrityError):
                    reason = "Invalid field length, duplicate or database constraint violation"
            if len(errors) < 20:
                errors.append(f"Row {reader.line_num}: {reason}")
    except (UnicodeDecodeError, csv.Error):
        db.rollback()
        raise HTTPException(422, "Upload a valid UTF-8 CSV with correctly quoted fields.")
    if not total:
        raise HTTPException(422, "The CSV contains no data rows.")
    db.commit()
    return total, imported, total - imported, errors
