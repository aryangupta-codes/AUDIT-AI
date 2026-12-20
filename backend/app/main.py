"""AuditAI backend (FastAPI scaffold).

The frontend (frontend/js/modules/api-settings.js and checklist.js) expects:
  GET  /health      -> 200 OK when the backend is reachable
  POST /api/parse   -> multipart upload field "file"; returns {"rows": [...], "text": "..."}
"""
import csv
import io

from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from app.services.calculation_engine import compute_ratios  # noqa: F401  (available for future endpoints)

app = FastAPI(title="AuditAI API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # tighten for production
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/api/parse")
async def parse(file: UploadFile = File(...)):
    name = (file.filename or "").lower()
    data = await file.read()
    rows, text = [], ""

    if name.endswith(".csv"):
        decoded = data.decode("utf-8", errors="ignore")
        rows = [r for r in csv.reader(io.StringIO(decoded)) if any(c.strip() for c in r)]
    elif name.endswith((".xlsx", ".xls")):
        from openpyxl import load_workbook

        wb = load_workbook(io.BytesIO(data), data_only=True)
        for ws in wb.worksheets:
            for r in ws.iter_rows(values_only=True):
                cells = ["" if c is None else c for c in r]
                if any(str(c).strip() for c in cells):
                    rows.append(cells)
    elif name.endswith(".pdf"):
        from pypdf import PdfReader

        reader = PdfReader(io.BytesIO(data))
        text = "\n".join((p.extract_text() or "") for p in reader.pages)

    return {"rows": rows, "text": text}
