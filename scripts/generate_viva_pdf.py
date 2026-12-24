#!/usr/bin/env python3
"""Generate docs/DevArena-Viva-Guide.pdf from docs/PRESENTATION-GUIDE.md using reportlab."""

from __future__ import annotations

import re
import sys
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.pdfgen import canvas
from reportlab.platypus import (
    HRFlowable,
    ListFlowable,
    ListItem,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

ROOT_DIR = Path(__file__).resolve().parent.parent
INPUT_MD = ROOT_DIR / "docs" / "PRESENTATION-GUIDE.md"
OUTPUT_PDF = ROOT_DIR / "docs" / "DevArena-Viva-Guide.pdf"
DOC_TITLE = "DevArena - Viva & Oral Presentation Guide"

EMBER = colors.HexColor("#C93812")
INK = colors.HexColor("#171717")
BODY = colors.HexColor("#2C2C2C")
MUTED = colors.HexColor("#5C5C5C")
BORDER = colors.HexColor("#D4D4D4")
HEADER_BG = colors.HexColor("#F5F5F5")
CALLOUT_BG = colors.HexColor("#FBE9E3")
WHITE = colors.white

ASCII_REPLACEMENTS = {
    "\u2014": " - ",  # em dash
    "\u2013": "-",    # en dash
    "\u2018": "'",    # left single quote
    "\u2019": "'",    # right single quote
    "\u201c": '"',    # left double quote
    "\u201d": '"',    # right double quote
    "\u2026": "...",  # ellipsis
    "\u2192": "->",   # right arrow
    "\u2190": "<-",   # left arrow
    "\u2022": "-",    # bullet
    "\u00a0": " ",    # non-breaking space
    "\u2265": ">=",
    "\u2264": "<=",
    "\u00d7": "x",
}


def to_safe_ascii(text: str) -> str:
    for src, dst in ASCII_REPLACEMENTS.items():
        text = text.replace(src, dst)
    return text.encode("ascii", errors="ignore").decode("ascii")


def escape_xml(text: str) -> str:
    return (
        text.replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
    )


def format_inline(text: str) -> str:
    """Convert inline markdown (**bold**, *italic*, `code`) to simple Helvetica ReportLab tags."""
    safe = escape_xml(to_safe_ascii(text.strip()))
    # Strip backticks cleanly (code-free formatting) while giving a subtle bold look
    safe = re.sub(r"`([^`]+)`", r"<b>\1</b>", safe)
    safe = re.sub(r"\*\*([^*]+)\*\*", r"<b>\1</b>", safe)
    safe = re.sub(r"(?<!\*)\*([^*]+)\*(?!\*)", r"<i>\1</i>", safe)
    return safe


def build_styles():
    base = getSampleStyleSheet()
    return {
        "title": ParagraphStyle(
            "GuideTitle",
            parent=base["Title"],
            fontName="Helvetica-Bold",
            fontSize=20,
            leading=24,
            textColor=EMBER,
            spaceAfter=4,
            alignment=0,
        ),
        "subtitle": ParagraphStyle(
            "GuideSubtitle",
            parent=base["Normal"],
            fontName="Helvetica",
            fontSize=9.5,
            leading=13.5,
            textColor=MUTED,
            spaceAfter=8,
        ),
        "h2": ParagraphStyle(
            "SectionH2",
            parent=base["Heading2"],
            fontName="Helvetica-Bold",
            fontSize=12.0,
            leading=15,
            textColor=EMBER,
            spaceBefore=9,
            spaceAfter=3.5,
            keepWithNext=True,
        ),
        "h3": ParagraphStyle(
            "SectionH3",
            parent=base["Heading3"],
            fontName="Helvetica-Bold",
            fontSize=9.6,
            leading=12.8,
            textColor=INK,
            spaceBefore=5.5,
            spaceAfter=1.5,
            keepWithNext=True,
        ),
        "body": ParagraphStyle(
            "BodyText",
            parent=base["Normal"],
            fontName="Helvetica",
            fontSize=8.9,
            leading=12.4,
            textColor=BODY,
            spaceAfter=3.5,
        ),
        "bullet": ParagraphStyle(
            "BulletText",
            parent=base["Normal"],
            fontName="Helvetica",
            fontSize=8.7,
            leading=12.0,
            textColor=BODY,
            spaceAfter=1.0,
        ),
        "cell": ParagraphStyle(
            "TableCell",
            parent=base["Normal"],
            fontName="Helvetica",
            fontSize=7.8,
            leading=10.2,
            textColor=BODY,
        ),
        "cell_header": ParagraphStyle(
            "TableHeader",
            parent=base["Normal"],
            fontName="Helvetica-Bold",
            fontSize=8.0,
            leading=10.2,
            textColor=INK,
        ),
    }


def is_table_separator(line: str) -> bool:
    stripped = line.strip()
    if not (stripped.startswith("|") and stripped.endswith("|")):
        return False
    cells = [c.strip() for c in stripped.strip("|").split("|")]
    return all(bool(re.fullmatch(r":?-{3,}:?", c)) for c in cells)


def parse_table_row(line: str) -> list[str]:
    return [c.strip() for c in line.strip().strip("|").split("|")]


def compute_col_widths(headers: list[str], total_width: float) -> list[float]:
    count = len(headers)
    if count == 3:
        first = headers[0].lower()
        if "group" in first:
            return [total_width * 0.16, total_width * 0.25, total_width * 0.59]
        if "service" in first:
            return [total_width * 0.20, total_width * 0.34, total_width * 0.46]
        if "time" in first:
            return [total_width * 0.14, total_width * 0.34, total_width * 0.52]
        return [total_width * 0.24, total_width * 0.32, total_width * 0.44]
    return [total_width / max(count, 1)] * count


def build_table_flowable(rows: list[list[str]], styles: dict, total_width: float) -> Table:
    headers = rows[0]
    data = [[Paragraph(format_inline(h), styles["cell_header"]) for h in headers]]
    for row in rows[1:]:
        padded = row + [""] * (len(headers) - len(row))
        data.append([Paragraph(format_inline(c), styles["cell"]) for c in padded[: len(headers)]])

    col_widths = compute_col_widths(headers, total_width)
    table = Table(data, colWidths=col_widths, repeatRows=1, splitByRow=1)
    table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), HEADER_BG),
                ("TEXTCOLOR", (0, 0), (-1, 0), INK),
                ("GRID", (0, 0), (-1, -1), 0.75, BORDER),
                ("LINEBELOW", (0, 0), (-1, 0), 1.0, EMBER),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("LEFTPADDING", (0, 0), (-1, -1), 5),
                ("RIGHTPADDING", (0, 0), (-1, -1), 5),
                ("TOPPADDING", (0, 0), (-1, -1), 3.0),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 3.0),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [WHITE, colors.HexColor("#FAFAFA")]),
            ]
        )
    )
    return table


def parse_markdown_to_story(md_text: str, styles: dict, content_width: float) -> list:
    lines = md_text.splitlines()
    story: list = []
    i = 0
    seen_title = False
    is_subtitle_pending = False

    while i < len(lines):
        raw = lines[i].rstrip()
        stripped = raw.strip()

        if not stripped:
            i += 1
            continue

        # Horizontal rule
        if re.fullmatch(r"-{3,}", stripped):
            story.append(Spacer(1, 2))
            story.append(HRFlowable(width="100%", thickness=0.6, color=BORDER, spaceBefore=2, spaceAfter=4))
            i += 1
            continue

        # Title (# ...)
        if stripped.startswith("# ") and not stripped.startswith("## "):
            title_text = stripped[2:].strip()
            story.append(Paragraph(format_inline(title_text), styles["title"]))
            story.append(HRFlowable(width="100%", thickness=1.5, color=EMBER, spaceBefore=2, spaceAfter=6))
            seen_title = True
            is_subtitle_pending = True
            i += 1
            continue

        # Section heading (## ...)
        if stripped.startswith("## "):
            is_subtitle_pending = False
            story.append(Paragraph(format_inline(stripped[3:].strip()), styles["h2"]))
            i += 1
            continue

        # Subheading (### ...)
        if stripped.startswith("### "):
            is_subtitle_pending = False
            story.append(Paragraph(format_inline(stripped[4:].strip()), styles["h3"]))
            i += 1
            continue

        # Markdown Table
        if stripped.startswith("|") and i + 1 < len(lines) and is_table_separator(lines[i + 1]):
            is_subtitle_pending = False
            table_rows = [parse_table_row(stripped)]
            i += 2  # skip header + separator
            while i < len(lines) and lines[i].strip().startswith("|"):
                table_rows.append(parse_table_row(lines[i].strip()))
                i += 1
            story.append(build_table_flowable(table_rows, styles, content_width))
            story.append(Spacer(1, 6))
            continue

        # Bullet list
        if stripped.startswith("- "):
            is_subtitle_pending = False
            items = []
            while i < len(lines) and lines[i].strip().startswith("- "):
                item_text = lines[i].strip()[2:].strip()
                items.append(ListItem(Paragraph(format_inline(item_text), styles["bullet"]), leftIndent=12))
                i += 1
            story.append(
                ListFlowable(
                    items,
                    bulletType="bullet",
                    bulletFontName="Helvetica-Bold",
                    bulletFontSize=8,
                    bulletColor=EMBER,
                    leftIndent=14,
                    bulletOffsetY=0.5,
                    spaceBefore=1,
                    spaceAfter=4,
                )
            )
            continue

        # Numbered list
        if re.match(r"^\d+\.\s+", stripped):
            is_subtitle_pending = False
            items = []
            while i < len(lines) and re.match(r"^\d+\.\s+", lines[i].strip()):
                item_text = re.sub(r"^\d+\.\s+", "", lines[i].strip())
                items.append(ListItem(Paragraph(format_inline(item_text), styles["bullet"]), leftIndent=14))
                i += 1
            story.append(
                ListFlowable(
                    items,
                    bulletType="1",
                    bulletFontName="Helvetica-Bold",
                    bulletFontSize=8.5,
                    bulletColor=EMBER,
                    leftIndent=16,
                    spaceBefore=1,
                    spaceAfter=4,
                )
            )
            continue

        # Regular paragraph (join consecutive non-special lines)
        para_lines = [stripped]
        i += 1
        while i < len(lines):
            nxt = lines[i].strip()
            if (
                not nxt
                or nxt.startswith("#")
                or nxt.startswith("- ")
                or nxt.startswith("|")
                or re.fullmatch(r"-{3,}", nxt)
                or re.match(r"^\d+\.\s+", nxt)
            ):
                break
            para_lines.append(nxt)
            i += 1

        paragraph_text = " ".join(para_lines)
        if seen_title and is_subtitle_pending:
            story.append(Paragraph(format_inline(paragraph_text), styles["subtitle"]))
            is_subtitle_pending = False
        else:
            para = Paragraph(format_inline(paragraph_text), styles["body"])
            # Keep short intro lines attached to an immediately following table
            j = i
            while j < len(lines) and not lines[j].strip():
                j += 1
            if j + 1 < len(lines) and lines[j].strip().startswith("|") and is_table_separator(lines[j + 1]):
                para.keepWithNext = True
            story.append(para)

    return story


class NumberedCanvas(canvas.Canvas):
    """Two-pass canvas that adds a clean footer with document title and 'Page X of Y'."""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._saved_page_states: list[dict] = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        page_count = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self._draw_footer(page_count)
            super().showPage()
        super().save()

    def _draw_footer(self, page_count: int):
        width, _height = A4
        margin_x = 15 * mm
        y_line = 12.5 * mm
        y_text = 8.5 * mm

        self.saveState()
        self.setStrokeColor(BORDER)
        self.setLineWidth(0.6)
        self.line(margin_x, y_line, width - margin_x, y_line)

        self.setFont("Helvetica", 7.8)
        self.setFillColor(MUTED)
        self.drawString(margin_x, y_text, to_safe_ascii(DOC_TITLE))
        self.drawRightString(width - margin_x, y_text, f"Page {self._pageNumber} of {page_count}")
        self.restoreState()


def main() -> int:
    if not INPUT_MD.exists():
        print(f"ERROR: Source file not found: {INPUT_MD}", file=sys.stderr)
        return 1

    md_text = INPUT_MD.read_text(encoding="utf-8")
    OUTPUT_PDF.parent.mkdir(parents=True, exist_ok=True)

    page_w, page_h = A4
    margin_x = 15 * mm
    margin_top = 13 * mm
    margin_bottom = 16.5 * mm
    content_width = page_w - 2 * margin_x

    doc = SimpleDocTemplate(
        str(OUTPUT_PDF),
        pagesize=A4,
        leftMargin=margin_x,
        rightMargin=margin_x,
        topMargin=margin_top,
        bottomMargin=margin_bottom,
        title=DOC_TITLE,
        author="DevArena",
    )

    styles = build_styles()
    story = parse_markdown_to_story(md_text, styles, content_width)
    doc.build(story, canvasmaker=NumberedCanvas)

    size_bytes = OUTPUT_PDF.stat().st_size
    print(f"Generated {OUTPUT_PDF} ({size_bytes} bytes)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
