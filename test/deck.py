"""Optional offline integration test. See README for isolated dependencies."""
import io
import json
import os
from pathlib import Path
import struct
import subprocess
import unittest
from zipfile import ZipFile, ZIP_DEFLATED

from lxml import etree
from openpyxl import load_workbook
from PIL import Image
from pptx import Presentation
from pptx.util import Inches

FIXTURES = Path(__file__).with_name("fixtures")


def png(color):
    buf = io.BytesIO()
    Image.new("RGB", (160, 80), color).save(buf, "PNG")
    return buf.getvalue()


def template():
    deck = Presentation()
    for n in range(3):
        page = deck.slides.add_slide(deck.slide_layouts[5])
        page.shapes.title.text = f"Page {n+1}"
        page.shapes.add_picture(io.BytesIO(png("blue")), Inches(1), Inches(2))
        page.notes_slide.notes_text_frame.text = f"Speaker {n+1}"
    deck.slides[2].shapes.title.click_action.target_slide = deck.slides[0]
    raw, cleaned = io.BytesIO(), io.BytesIO()
    deck.save(raw)
    # Only the synthetic fixture is normalized. Binary printer profiles are prohibited.
    with ZipFile(raw) as src, ZipFile(cleaned, "w", ZIP_DEFLATED) as dst:
        for path in src.namelist():
            if path.endswith(".bin"):
                continue
            data = src.read(path)
            if path in ("[Content_Types].xml", "ppt/_rels/presentation.xml.rels"):
                root = etree.fromstring(data)
                for entry in list(root):
                    if entry.get("Extension") == "bin" or entry.get("Target", "").endswith(".bin"):
                        root.remove(entry)
                data = etree.tostring(root)
            dst.writestr(path, data)
    return cleaned.getvalue()


def verify_template(original, saved):
    deck = Presentation(io.BytesIO(saved))
    assert [p.slide_id for p in deck.slides] == [258, 256, 257]
    assert [p.shapes[1].image.blob for p in deck.slides] == [png("blue"), png("blue"), png("red")]
    assert [p.notes_slide.notes_text_frame.text for p in deck.slides] == ["Speaker 3", "Speaker 1", "Speaker 2"]
    assert deck.slides[0].shapes.title.click_action.target_slide.slide_id == 256
    with ZipFile(io.BytesIO(original)) as src, ZipFile(io.BytesIO(saved)) as dst:
        for path in src.namelist():
            if path.startswith(("ppt/slideMasters/", "ppt/slideLayouts/", "ppt/notesSlides/", "ppt/media/")):
                assert src.read(path) == dst.read(path)


def verify_chart(data):
    deck = Presentation(io.BytesIO(data))
    table = deck.slides[-2].shapes[1].table
    assert [cell.text for cell in table.rows[1].cells] == ["May", "12"]
    chart = deck.slides[-1].shapes[1].chart
    assert chart.chart_title.text_frame.text == "Visits"
    assert list(chart.series[0].values) == [12, 34]
    assert [c.label for c in chart.plots[0].categories] == ["May", "June"]
    with ZipFile(io.BytesIO(data)) as z:
        embedded = next(path for path in z.namelist() if path.endswith(".xlsx"))
        sheet = load_workbook(io.BytesIO(z.read(embedded))).active
        assert list(sheet.values)[-2:] == [("May", 12), ("June", 34)]


def transform(params, source=None, images=(), reject=False):
    files = ([source] if source else []) + list(images)
    header = json.dumps(dict(profile="pptx", action="transform", params=params,
                             hasSource=bool(source), sizes=list(map(len, files)))).encode()
    data = struct.pack(">I", len(header)) + header + b"".join(files)
    reply = subprocess.check_output([os.environ["AIDES_OFFICE"]], input=data, timeout=15)
    end = struct.unpack(">I", reply[:4])[0] + 4
    body = json.loads(reply[4:end])
    if reject:
        assert body.get("error") in ("invalid", "denied") and not reply[end:], body
        return
    assert body.get("size") == len(reply[end:]) > 0, body
    return body["result"], reply[end:]


class DeckTests(unittest.TestCase):
    contracts = [item["input"]["params"] for item in json.loads((FIXTURES / "contracts.json").read_text())
                 if item["operation"] == "stage" and item["expect"] == "accept"]

    def test_shared_image_and_reorder(self):
        source = template()
        result, saved = transform(self.contracts[1], source, [png("red")])
        assert all(not s["notes"] for s in result["slides"])
        verify_template(source, saved)

    def test_table_and_chart(self):
        verify_chart(transform(self.contracts[0])[1])

    def test_long_title(self):
        title = "标题" * 500
        result, saved = transform({"edits": [{"op": "text", "slide": 257, "shape": 2, "text": title}]}, template())
        assert "text-overflow:257:2" in result["warnings"]
        assert Presentation(io.BytesIO(saved)).slides[1].shapes.title.text == title

    def test_denied(self):
        for edit in [{"op": "order", "slides": [256, 257, 257]},
                     {"op": "notes", "slide": 257, "text": "No"},
                     {"op": "remove", "slide": 257},
                     {"op": "add", "title": "Chart", "chart": {"title": "X", "labels": ["A"], "values": [1, 2]}}]:
            with self.subTest(edit=edit):
                transform({"edits": [edit]}, template(), reject=True)


if __name__ == "__main__":
    unittest.main()
