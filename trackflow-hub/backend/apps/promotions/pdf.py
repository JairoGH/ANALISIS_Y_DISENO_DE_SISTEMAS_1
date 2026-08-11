from datetime import date, datetime
from html import escape
from io import BytesIO

from django.http import HttpResponse
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.pdfgen import canvas as pdf_canvas
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle


BRAND_DARK = colors.HexColor("#101828")
BRAND_MUTED = colors.HexColor("#667085")
BRAND_GREEN = colors.HexColor("#22c55e")
BRAND_GREEN_DARK = colors.HexColor("#15803d")
BRAND_GREEN_SOFT = colors.HexColor("#ecfdf3")
BRAND_LINE = colors.HexColor("#e4e7ec")
BRAND_PANEL = colors.HexColor("#f8fafc")
BRAND_CANVAS = colors.HexColor("#f6f7f5")
BRAND_AMBER = colors.HexColor("#f59e0b")
BRAND_BLUE = colors.HexColor("#0284c7")
BRAND_RED = colors.HexColor("#dc2626")


def _money(value):
    return f"Q{float(value or 0):.2f}"


def _safe_text(value):
    if value is None:
        return "-"
    if isinstance(value, datetime):
        return value.strftime("%d/%m/%Y %H:%M")
    if isinstance(value, date):
        return value.strftime("%d/%m/%Y")
    return escape(str(value))


def _styles():
    base = getSampleStyleSheet()
    base.add(
        ParagraphStyle(
            name="ReportTitle",
            parent=base["Title"],
            fontName="Helvetica-Bold",
            fontSize=21,
            leading=25,
            textColor=BRAND_DARK,
            alignment=TA_LEFT,
            spaceAfter=6,
        )
    )
    base.add(
        ParagraphStyle(
            name="ReportSubtitle",
            parent=base["Normal"],
            fontName="Helvetica",
            fontSize=9,
            leading=13,
            textColor=BRAND_MUTED,
            alignment=TA_LEFT,
        )
    )
    base.add(
        ParagraphStyle(
            name="SectionTitle",
            parent=base["Heading2"],
            fontName="Helvetica-Bold",
            fontSize=12,
            leading=15,
            textColor=BRAND_DARK,
            spaceBefore=15,
            spaceAfter=8,
        )
    )
    base.add(
        ParagraphStyle(
            name="Cell",
            parent=base["Normal"],
            fontName="Helvetica",
            fontSize=7.4,
            leading=9.4,
            textColor=BRAND_DARK,
        )
    )
    base.add(
        ParagraphStyle(
            name="HeaderCell",
            parent=base["Normal"],
            fontName="Helvetica-Bold",
            fontSize=7.4,
            leading=9,
            textColor=BRAND_DARK,
            alignment=TA_CENTER,
        )
    )
    base.add(
        ParagraphStyle(
            name="MetricValue",
            parent=base["Normal"],
            fontName="Helvetica-Bold",
            fontSize=18,
            leading=21,
            textColor=BRAND_DARK,
            spaceAfter=2,
        )
    )
    base.add(
        ParagraphStyle(
            name="BrandKicker",
            parent=base["Normal"],
            fontName="Helvetica-Bold",
            fontSize=8,
            leading=10,
            textColor=BRAND_GREEN_DARK,
            alignment=TA_LEFT,
        )
    )
    base.add(
        ParagraphStyle(
            name="Empty",
            parent=base["Italic"],
            fontSize=8,
            leading=11,
            textColor=BRAND_MUTED,
        )
    )
    return base


def _cell(value, style):
    return Paragraph(_safe_text(value), style)


def _normalize_rows(rows, column_count):
    normalized = []
    for row in list(rows or []):
        if isinstance(row, dict):
            values = list(row.values())
        elif isinstance(row, (list, tuple)):
            values = list(row)
        else:
            values = [row]

        if len(values) < column_count:
            values = values + [""] * (column_count - len(values))
        if len(values) > column_count:
            values = values[:column_count]
        normalized.append(values)
    return normalized


def _table(headers, rows, styles):
    headers = list(headers or [])
    if not headers:
        return None

    normalized_rows = _normalize_rows(rows, len(headers))
    if not normalized_rows:
        return None

    data = [[_cell(header, styles["HeaderCell"]) for header in headers]]
    data.extend([[_cell(value, styles["Cell"]) for value in row] for row in normalized_rows])

    usable_width = 7.2 * inch
    col_width = usable_width / max(len(headers), 1)
    table = Table(data, repeatRows=1, colWidths=[col_width] * len(headers), hAlign="LEFT")
    table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), BRAND_GREEN_SOFT),
                ("LINEBELOW", (0, 0), (-1, 0), 1.1, BRAND_GREEN),
                ("GRID", (0, 0), (-1, -1), 0.35, BRAND_LINE),
                ("BOX", (0, 0), (-1, -1), 0.7, BRAND_LINE),
                ("LEFTPADDING", (0, 0), (-1, -1), 6),
                ("RIGHTPADDING", (0, 0), (-1, -1), 6),
                ("TOPPADDING", (0, 0), (-1, -1), 5),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, BRAND_PANEL]),
            ]
        )
    )
    return table


def _metric_cards(rows, styles):
    rows = list(rows or [])
    if not rows:
        return None

    cards = []
    for label, value in rows[:8]:
        cards.append(
            [
                Paragraph(f"<b>{_safe_text(value)}</b>", styles["MetricValue"]),
                Paragraph(_safe_text(label).replace("_", " "), styles["ReportSubtitle"]),
            ]
        )

    grid_rows = []
    for index in range(0, len(cards), 4):
        row_cards = cards[index:index + 4]
        while len(row_cards) < 4:
            row_cards.append([Paragraph("", styles["Cell"])])
        grid_rows.append(row_cards)

    table = Table(grid_rows, colWidths=[1.75 * inch] * 4, hAlign="LEFT")
    table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, -1), colors.white),
                ("BOX", (0, 0), (-1, -1), 0.5, BRAND_LINE),
                ("INNERGRID", (0, 0), (-1, -1), 0.35, BRAND_LINE),
                ("LINEBEFORE", (0, 0), (-1, -1), 1.2, BRAND_GREEN),
                ("LEFTPADDING", (0, 0), (-1, -1), 7),
                ("RIGHTPADDING", (0, 0), (-1, -1), 7),
                ("TOPPADDING", (0, 0), (-1, -1), 7),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ]
        )
    )
    return table


def _chart_table(chart, styles):
    data = chart.get("data") or []
    points = []
    for item in data:
        label = item.get("label", "-")
        try:
            value = float(item.get("value") or 0)
        except (TypeError, ValueError):
            value = 0
        points.append((label, value))

    if not points:
        return None

    total = sum(value for _, value in points)
    max_value = max((value for _, value in points), default=0)
    if total <= 0 and max_value <= 0:
        return None

    rows = [[_cell("Categoria", styles["HeaderCell"]), _cell("Valor", styles["HeaderCell"]), _cell("Visual", styles["HeaderCell"])]]
    palette = [BRAND_GREEN, BRAND_BLUE, BRAND_AMBER, BRAND_RED, colors.HexColor("#7c3aed"), colors.HexColor("#0f766e")]
    row_styles = [
        ("BACKGROUND", (0, 0), (-1, 0), BRAND_GREEN_SOFT),
        ("LINEBELOW", (0, 0), (-1, 0), 1.1, BRAND_GREEN),
        ("GRID", (0, 0), (-1, -1), 0.35, BRAND_LINE),
        ("BOX", (0, 0), (-1, -1), 0.7, BRAND_LINE),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, BRAND_PANEL]),
    ]

    for index, (label, value) in enumerate(points):
        percent = (value / total * 100) if total else 0
        bar_units = max(round((value / max_value) * 18), 1) if max_value else 1
        visual = f"{'=' * bar_units} {percent:.1f}%"
        rows.append([
            _cell(label, styles["Cell"]),
            _cell(int(value) if value.is_integer() else f"{value:.2f}", styles["Cell"]),
            _cell(visual, styles["Cell"]),
        ])
        row_styles.append(("TEXTCOLOR", (2, index + 1), (2, index + 1), palette[index % len(palette)]))

    table = Table(rows, colWidths=[2.45 * inch, 1 * inch, 3.75 * inch], hAlign="LEFT")
    table.setStyle(TableStyle(row_styles))
    return table


def _header_footer(canvas, doc):
    canvas.saveState()
    canvas.setFillColor(BRAND_CANVAS)
    canvas.rect(0, 0, letter[0], letter[1], fill=1, stroke=0)
    canvas.setFillColor(BRAND_DARK)
    canvas.rect(0, letter[1] - 0.42 * inch, letter[0], 0.42 * inch, fill=1, stroke=0)
    canvas.setFillColor(BRAND_GREEN)
    canvas.rect(0, letter[1] - 0.45 * inch, letter[0], 0.03 * inch, fill=1, stroke=0)
    canvas.setFillColor(colors.white)
    canvas.setFont("Helvetica-Bold", 8)
    canvas.drawString(0.55 * inch, letter[1] - 0.26 * inch, "TrackFlow-HUB")
    canvas.setFillColor(BRAND_MUTED)
    canvas.setStrokeColor(BRAND_LINE)
    canvas.line(0.55 * inch, 0.52 * inch, letter[0] - 0.55 * inch, 0.52 * inch)
    canvas.setFont("Helvetica", 7)
    canvas.drawRightString(letter[0] - 0.55 * inch, 0.32 * inch, f"Pagina {doc.page}")
    canvas.restoreState()


def build_report_pdf(title, subtitle, sections):
    buffer = BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        rightMargin=0.45 * inch,
        leftMargin=0.45 * inch,
        topMargin=0.74 * inch,
        bottomMargin=0.52 * inch,
    )
    styles = _styles()

    story = [
        Paragraph("TRACKFLOW-HUB / ADMIN", styles["BrandKicker"]),
        Paragraph(title, styles["ReportTitle"]),
        Paragraph(subtitle, styles["ReportSubtitle"]),
        Spacer(1, 0.18 * inch),
    ]

    for section in sections or []:
        story.append(Paragraph(_safe_text(section.get("title", "Reporte")), styles["SectionTitle"]))
        if section.get("note"):
            story.append(Paragraph(_safe_text(section["note"]), styles["ReportSubtitle"]))
            story.append(Spacer(1, 0.08 * inch))

        chart = _chart_table(section.get("chart") or {}, styles)
        if chart:
            story.append(chart)
            story.append(Spacer(1, 0.1 * inch))

        rows = list(section.get("rows") or [])
        headers = section.get("headers") or []
        table = _table(headers, rows, styles)
        if table:
            if len(headers) == 2 and len(rows) <= 10:
                cards = _metric_cards(rows, styles)
                if cards:
                    story.append(cards)
                    story.append(Spacer(1, 0.1 * inch))
            story.append(table)
        else:
            story.append(Paragraph("Sin datos registrados para este reporte.", styles["Empty"]))
        story.append(Spacer(1, 0.16 * inch))

    doc.build(story, onFirstPage=_header_footer, onLaterPages=_header_footer)
    buffer.seek(0)
    return buffer.getvalue()


def pdf_response(content, filename):
    response = HttpResponse(content, content_type="application/pdf")
    response["Content-Disposition"] = f'attachment; filename="{filename}"'
    return response


def format_money(value):
    return _money(value)


def build_fallback_pdf(title, message):
    buffer = BytesIO()
    canvas = pdf_canvas.Canvas(buffer, pagesize=letter)
    canvas.setFillColor(BRAND_DARK)
    canvas.rect(0, letter[1] - 0.55 * inch, letter[0], 0.55 * inch, fill=1, stroke=0)
    canvas.setFillColor(colors.white)
    canvas.setFont("Helvetica-Bold", 12)
    canvas.drawString(0.55 * inch, letter[1] - 0.34 * inch, "TrackFlow-HUB")

    canvas.setFillColor(BRAND_DARK)
    canvas.setFont("Helvetica-Bold", 18)
    canvas.drawString(0.65 * inch, letter[1] - 1.25 * inch, title)
    canvas.setFont("Helvetica", 10)
    canvas.setFillColor(BRAND_MUTED)
    canvas.drawString(0.65 * inch, letter[1] - 1.58 * inch, "El reporte no pudo generarse con la plantilla avanzada.")
    canvas.drawString(0.65 * inch, letter[1] - 1.82 * inch, message[:100])
    canvas.showPage()
    canvas.save()
    buffer.seek(0)
    return buffer.getvalue()
