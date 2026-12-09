# Top-Journal Palette Miner

[English](README.md) | [简体中文](README.zh-CN.md)

> Extract the colour logic, not just the colour codes.

Preparing a figure for a paper? Palette Lab helps you see how a reference figure uses colour for data, axes and emphasis, then plan colours for a figure of your own.

## Try Palette Lab

[**Open Palette Lab**](https://guanyuzooou.github.io/top-journal-palette-miner/?lang=en) · [Explore the gallery](https://guanyuzooou.github.io/top-journal-palette-miner/?lang=en#examples) · [Use the CLI](#quick-start)

- **Analyse a figure (Inspect).** Start with the bundled example or choose an image. See the extracted colours, how much area they cover, their possible uses and how they contrast with white. Copy a HEX value or export JSON and CSS.
- **Find colours for your figure (Transfer).** Add a reference and your own figure, then specify how many series need distinct colours and what you want to highlight. Review the proposed uses and download a plain-language report, JSON or CSS. Apply the plan in your own plotting tool.

Images are processed in your browser. Switch between English and Simplified Chinese during a session to keep the active tool, images, settings and results. The text report follows the selected language. JSON field names, role identifiers and CSS variables remain stable.

![Original synthetic line chart with two colour-coded conditions and distinct marker shapes](examples/gallery/trajectory-study.png)

This original synthetic line chart uses blue circles and coral squares for the two conditions, with dark neutral ink for axes and labels. [Analyse the gallery examples](https://guanyuzooou.github.io/top-journal-palette-miner/?lang=en#examples) to compare deliberate design choices with the candidates extracted from pixels.

## Why it is different

Most palette extractors return dominant RGB values. Scientific figures need more context:

- colours may belong to different panels and never co-occur;
- rare accents can matter more than dominant backgrounds;
- anti-aliasing, transparency, compression, and resizing create false colours;
- colour roles matter more than raw frequency;
- a palette must survive small marks, grayscale output, and colour-vision variation.

## Status

**v0.3.0: interactive Inspect and Transfer Labs, panel-aware CLI analysis, and four traceable CC BY 4.0 publication cases.** The tools supply evidence for review rather than pretending visual semantics can be inferred perfectly from pixels alone.

The command-line tools accept raster images supported by Pillow. `analyze_panels.py` conservatively proposes panel candidates from near-white gutters and produces an annotated review image. PDF/SVG ingestion and perceptual clustering remain roadmap items.

## Gallery: colour roles change with figure type

![Three original scientific figure examples for paired categories, ordered response, and rare emphasis](examples/gallery-overview.png)

The gallery contains original, locally generated examples rather than borrowed journal artwork. Each one tests a different decision a flat palette extractor cannot make alone:

| Figure family | What to preserve | Example |
| --- | --- | --- |
| Paired categories | Comparable visual weight, uncertainty, and structural neutrals | <img src="examples/gallery/trajectory-study.png" width="300" alt="Paired categories trajectory plot"> |
| Ordered response | Monotonic lightness and a meaningful neutral midpoint | <img src="examples/gallery/response-surface.png" width="300" alt="Ordered response surface"> |
| Rare emphasis | Quiet contextual data and a visually distinct exception | <img src="examples/gallery/group-separation.png" width="300" alt="Group separation scatter plot"> |

See [`examples/ASSETS.md`](examples/ASSETS.md) for asset provenance and the policy for future licensed third-party examples.

## Openly licensed publication case studies

The gallery above is original project artwork. The cases below are real, publisher-hosted figures chosen only after checking an explicit article-level **CC BY 4.0** licence and the selected figure caption for a third-party-material exclusion. Each case keeps its DOI, direct source URL, SHA-256, licence evidence, full attribution, and change record beside the asset.

The repository's MIT License does **not** relicense these figures or their derived palette previews; see [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) and [`examples/licensed-figures/`](examples/licensed-figures/). The previews are candidate extractions, not publisher-authorised palettes.

| Real CC BY 4.0 source | Derived candidate palette | Colour lesson |
| --- | --- | --- |
| <img src="examples/licensed-figures/scientific-reports-2024-s41598-024-55775-2-fig-1/source-figure.png" width="300" alt="Two world maps using four hazard categories"> <br> [Stalhandske et al., 2024, Fig. 1](examples/licensed-figures/scientific-reports-2024-s41598-024-55775-2-fig-1/) | <img src="examples/licensed-figures/scientific-reports-2024-s41598-024-55775-2-fig-1/palette-preview.png" width="260" alt="Candidate palette for multi-hazard maps"> | Semantic category colours can occupy very little area. |
| <img src="examples/licensed-figures/nature-communications-2017-s41467-017-01124-z-fig-2/source-figure.webp" width="300" alt="Continuous spectral figure"> <br> [Dahlberg et al., 2017, Fig. 2](examples/licensed-figures/nature-communications-2017-s41467-017-01124-z-fig-2/) | <img src="examples/licensed-figures/nature-communications-2017-s41467-017-01124-z-fig-2/palette-preview.png" width="260" alt="Candidate palette for continuous energy map"> | A continuous field, contours, and axes need different roles. |
| <img src="examples/licensed-figures/nature-communications-2021-s41467-021-23807-4-fig-2/source-figure.webp" width="300" alt="Dense multichannel cell-type figure"> <br> [Park et al., 2021, Fig. 2](examples/licensed-figures/nature-communications-2021-s41467-021-23807-4-fig-2/) | <img src="examples/licensed-figures/nature-communications-2021-s41467-021-23807-4-fig-2/palette-preview.png" width="260" alt="Candidate palette for multichannel cell figure"> | Multichannel figures demand panel-level review. |
| <img src="examples/licensed-figures/plant-phenomics-2020-1969142-fig-5/source-figure.jpg" width="300" alt="Hierarchical association figure with a red accent"> <br> [Petegrosso et al., 2020, Fig. 5](examples/licensed-figures/plant-phenomics-2020-1969142-fig-5/) | <img src="examples/licensed-figures/plant-phenomics-2020-1969142-fig-5/palette-preview.png" width="260" alt="Candidate palette for rare red accent figure"> | A rare red trace can be the main semantic emphasis. |

All four article links, licences, and complete attribution statements are in their case folders. The figures are used under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); no author, journal, or publisher endorsement is implied.

## Candidate extractor example

| Synthetic scientific figure | Extracted candidate palette |
| --- | --- |
| ![Synthetic scientific figure](examples/synthetic-scientific-figure.png) | ![Extracted palette preview](examples/palette-preview.png) |

The bundled example is synthetic and contains no third-party journal artwork.

## Quick start

Requires Python 3.10 or newer.

```bash
python -m pip install -r requirements.txt
python examples/generate_example.py
python skills/top-journal-palette-miner/scripts/mine_palette.py examples/synthetic-scientific-figure.png --output-dir output
python skills/top-journal-palette-miner/scripts/analyze_panels.py examples/gallery-overview.png --output-dir panel-output
```

Run these commands from the repository root. The palette command writes these files:

- `output/palette.json`: machine-readable candidates and extraction metadata;
- `output/palette.csv`: a compact table for analysis or spreadsheet use;
- `output/palette-preview.png`: a visual review sheet.

The panel command creates:

- `panel-output/panel-analysis.json`: panel candidates, per-panel colours, settings, and caveats;
- `panel-output/panels-annotated.png`: a visual review image showing the proposed bounds.

The detector uses near-white separator bands, so it should be treated as a review aid—not an assertion that it understands a figure's scientific layout.

Useful options:

```text
--colors 8          Number of candidate clusters
--max-pixels 120000 Maximum pixels sampled after resizing
--seed 17           Random seed for deterministic clustering
```

Run `python skills/top-journal-palette-miner/scripts/mine_palette.py --help` for the complete CLI reference.

## Install as a Codex skill

Copy [`skills/top-journal-palette-miner`](skills/top-journal-palette-miner) into your Codex skills directory, or install it from this repository with your normal Codex skill workflow. Then invoke:

```text
Use $top-journal-palette-miner to analyse this scientific figure and recommend a reusable palette.
```

The Python extractor produces candidates; the skill guides semantic review, accessibility checks, and transfer to a target figure. See the [output schema](skills/top-journal-palette-miner/references/output-schema.md) and [accessibility notes](skills/top-journal-palette-miner/references/accessibility.md).

## Limitations

- Candidate roles are heuristic labels, not ground truth.
- RGB clustering is not yet perceptually uniform.
- Area share can overemphasise large backgrounds and understate thin but important marks.
- Anti-aliasing and compression may introduce colours that were not intentionally designed.
- Automatic panel candidates work best with near-white gutters and still require panel-level human review.
- Palette Lab runs on a browser-scaled raster preview; it is a fast review surface, not a substitute for publication-size inspection.

## Copyright and responsible use

- Do not redistribute journal figures unless their licence permits it.
- Prefer original, synthetic, or openly licensed public examples.
- Record source provenance and describe screenshot-derived colours as approximate.
- Do not present extracted colours as a publisher's official palette.

The code here is an original implementation. No third-party MATLAB code is included. This project is not affiliated with or endorsed by any journal or publisher.

## Roadmap

- preview recolouring for explicitly supported chart structures, built on the v0.3 transfer schema;
- perceptual clustering in OKLab;
- manual panel crop and palette-role overrides in Palette Lab;
- panel-level co-occurrence detection;
- colour-vision simulation and contrast reports;
- manual click-to-sample review interface;
- searchable palette-library records and format exports.

## Contributing

Issues and pull requests are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) before contributing. In particular, do not upload copyrighted journal figures without permission or a compatible licence.

## Citation and licence

Use [`CITATION.cff`](CITATION.cff) to cite the project. Released under the [MIT License](LICENSE).
