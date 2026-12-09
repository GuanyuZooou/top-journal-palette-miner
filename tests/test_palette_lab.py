from __future__ import annotations

import json
import re
import unittest
from html.parser import HTMLParser
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"
EXAMPLES = ROOT / "examples"


class LabMarkup(HTMLParser):
    def __init__(self, document: str) -> None:
        super().__init__()
        self.ids: set[str] = set()
        self.translations: set[str] = set()
        self.resources: set[str] = set()
        self.feed(document)
        self.close()

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attributes = dict(attrs)
        if element_id := attributes.get("id"):
            if element_id in self.ids:
                raise ValueError(f"Duplicate id: {element_id}")
            self.ids.add(element_id)
        self.translations.update(
            value for name, value in attrs if name.startswith("data-i18n") and value
        )
        if tag == "script" and attributes.get("src"):
            self.resources.add(attributes["src"])
        if tag == "link" and attributes.get("rel") == "stylesheet":
            self.resources.add(attributes["href"])


class PaletteLabTests(unittest.TestCase):
    def test_example_entry_points_to_the_maintained_pages_source(self) -> None:
        example = (EXAMPLES / "palette-lab.html").read_text(encoding="utf-8")
        self.assertIn('url=../docs/index.html', example)
        self.assertIn('href="../docs/index.html"', example)

    def test_static_lab_keeps_controls_and_local_resources(self) -> None:
        markup = LabMarkup((DOCS / "index.html").read_text(encoding="utf-8"))
        self.assertLessEqual({
            "imageCanvas", "fileInput", "colorCount", "swatches", "exportJson", "exportCss",
            "inspectTab", "transferTab", "referenceFileInput", "targetFileInput", "seriesCount",
            "runTransfer", "loadTransferDemo", "exportTransferJson", "exportTransferReport",
            "exportTransferCss",
        }, markup.ids)
        for resource in markup.resources:
            self.assertTrue((DOCS / resource).is_file(), resource)

        application = (DOCS / "palette-lab.js").read_text(encoding="utf-8")
        self.assertIn("FileReader", application)
        self.assertNotRegex(application, r"\b(?:fetch|XMLHttpRequest|sendBeacon|WebSocket)\s*\(")

    def test_all_static_labels_have_chinese_copy(self) -> None:
        markup = LabMarkup((DOCS / "index.html").read_text(encoding="utf-8"))
        locale_file = (DOCS / "i18n.js").read_text(encoding="utf-8")
        chinese_copy = locale_file.split("const Chinese = {", 1)[1].split("const messages", 1)[0]
        chinese_keys = set(re.findall(r'^\s*(?:"([\w-]+)"|(\w+)):', chinese_copy, re.MULTILINE))
        self.assertEqual(markup.translations, {first or second for first, second in chinese_keys})

    def test_gallery_points_to_original_assets_and_traceable_candidate_colours(self) -> None:
        gallery = (DOCS / "gallery.js").read_text(encoding="utf-8")
        source_paths = re.findall(r'path: "(licensed-figures/[^"]+)"', gallery)
        self.assertEqual(len(source_paths), 4)
        self.assertEqual({(EXAMPLES / path).parent for path in source_paths},
                         set(path for path in (EXAMPLES / "licensed-figures").iterdir() if path.is_dir()))
        for path in re.findall(r'path: "(gallery/[^"]+)"', gallery):
            self.assertTrue((EXAMPLES / path).is_file(), path)
        for path in source_paths:
            with self.subTest(case=path):
                source = EXAMPLES / path
                self.assertTrue(source.is_file())
                entry = gallery.split(f'path: "{path}"', 1)[1].split("\n    },", 1)[0]
                fields = re.search(r'doi: "([^"]+)"', entry)
                self.assertIsNotNone(fields)
                self.assertIn(fields[1], source.with_name("metadata.yml").read_text(encoding="utf-8"))
                palette = json.loads(source.with_name("palette.json").read_text(encoding="utf-8"))
                gallery_colours = re.findall(r"#[0-9A-F]{6}", entry)
                self.assertTrue(gallery_colours)
                self.assertLessEqual(set(gallery_colours), {colour["hex"] for colour in palette["colours"]})


if __name__ == "__main__":
    unittest.main()
