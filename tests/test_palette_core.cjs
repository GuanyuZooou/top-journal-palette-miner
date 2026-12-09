"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { test } = require("node:test");

const source = fs.readFileSync(path.join(__dirname, "../docs/palette-core.js"), "utf8");
const core = vm.runInNewContext(source + "\nPaletteLabCore;");
const canonical = (value) => JSON.parse(JSON.stringify(value));

test("extracts deterministic colours, shares and stable English role identifiers", () => {
  const pixels = [
    ...Array(94).fill([255, 255, 255]),
    ...Array(5).fill([72, 129, 200]),
    [48, 53, 59],
  ];
  const result = canonical(core.extractPalette(pixels, 3));
  assert.deepEqual(result, [
    { rgb: [255, 255, 255], count: 94, share: 0.94 },
    { rgb: [72, 129, 200], count: 5, share: 0.05 },
    { rgb: [48, 53, 59], count: 1, share: 0.01 },
  ]);
  assert.deepEqual(result.map(({ rgb, share }) => core.roleFor(rgb, share)),
    ["Background neutral", "Data colour", "Dark anchor"]);
  assert.equal(core.roleFor([229, 158, 20], 0.001), "Rare accent");
});

test("reserves an accent for explicit intent and keeps the transfer JSON mapping contract", () => {
  const background = { rgb: [255, 255, 255], hex: "#FFFFFF", candidate_role: "Background neutral" };
  const dark = { rgb: [48, 53, 59], hex: "#30353B", candidate_role: "Dark anchor" };
  const blue = { rgb: [72, 129, 200], hex: "#4881C8", candidate_role: "Data colour" };
  const accent = { rgb: [229, 158, 20], hex: "#E59E14", candidate_role: "Rare accent" };
  const reference = [background, dark, blue, accent];
  const quiet = core.transferRecommendation(reference, [], 2, "");
  const emphasis = core.transferRecommendation(reference, [], 2, "阈值");
  assert.equal(quiet.mapping.some((entry) => entry.key === "accentUse"), false);
  assert.equal(quiet.notes.some((entry) => entry.key === "noAccentIntent"), true);
  assert.equal(quiet.dataColours.length, 1);
  assert.deepEqual(canonical(quiet.notes.find((entry) => entry.key === "fewData").args),
    { available: 1, requested: 2 });
  assert.deepEqual(canonical(emphasis.mapping.map((entry) => entry.legacy)), [
    { target_use: "Target series 1", hex: "#4881C8", reason: "Reference data-colour candidate; limited by requested series count." },
    { target_use: "Axes / labels", hex: "#30353B", reason: "Low-luminance reference candidate for structural anchoring." },
    { target_use: "Key emphasis: 阈值", hex: "#E59E14", reason: "The only rare accent allocation; scientific importance was specified by the researcher." },
  ]);
});

test("keeps accessibility findings separate from simplification messages", () => {
  const first = { rgb: [180, 200, 210], hex: "#B4C8D2", candidate_role: "Data colour" };
  const second = { rgb: [182, 202, 212], hex: "#B6CAD4", candidate_role: "Data colour" };
  const recommendation = core.transferRecommendation([first, second], [], 2, "");
  assert.deepEqual(canonical(recommendation.dataWarnings.map((entry) => entry.key)),
    ["similar", "grayscale", "lowContrast", "lowContrast"]);
  assert.equal(recommendation.notes.some((entry) => entry.key === "lowContrast"), false);
});
