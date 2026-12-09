"use strict";

(() => {
  const { t, setLocale } = PaletteLabLocale;
  const { clamp, rgbToHex, roleFor, contrastRatio, samplePixelsFrom, extractPalette, recordsFor, transferRecommendation } = PaletteLabCore;
  const byId = (id) => document.getElementById(id);
  const canvas = byId("imageCanvas");
  const context = canvas.getContext("2d", { willReadFrequently: true });
  const colorCount = byId("colorCount");
  const figureType = byId("figureType");
  const seriesCount = byId("seriesCount");
  const emphasisIntent = byId("emphasisIntent");
  const roleCards = byId("roleCards");
  const swatches = byId("swatches");
  const paletteStrip = byId("paletteStrip");
  const transferResults = byId("transferResults");
  const modes = { inspect: byId("inspectTab"), transfer: byId("transferTab") };
  const statusMessages = new Map();
  const transferInputs = Object.fromEntries(["reference", "target"].map((kind) => {
    const preview = byId(kind + "Canvas");
    return [kind, {
      kind, canvas: preview, context: preview.getContext("2d", { willReadFrequently: true }),
      figure: null, request: 0, pending: false,
    }];
  }));
  const limitations = [
    ["roleLimit", "Candidate roles are deterministic pixel-based heuristics, not ground truth."],
    ["intentLimit", "The researcher specifies scientific importance; the tool only translates that intent into a visual hierarchy."],
    ["outputLimit", "Review the target at final publication size and add non-colour cues where needed."],
  ];

  let source = { name: "Starter figure", message: "starter", width: 960, height: 580 };
  let latestRecords = [];
  let pixelCount = 0;
  let selectedHex = null;
  let inspectRequest = 0;
  let inspectLoading = false;
  let demoIntent = false;
  let latestTransfer = null;

  function showStatus(id, key, args, tone) {
    statusMessages.set(id, { key, args, tone });
    renderStatus(id);
  }

  function renderStatus(id) {
    const { key, args, tone } = statusMessages.get(id);
    const element = byId(id);
    element.textContent = key ? t(key, args) : "";
    element.dataset.tone = tone || "";
  }

  function displayName(figure) {
    if (figure.message) return t(figure.message);
    if (figure.example) return PaletteGallery.exampleText(figure.example, "title");
    return figure.name;
  }

  function formatNumber(number) {
    return new Intl.NumberFormat(PaletteLabLocale.language).format(number);
  }

  function renderFileMeta() {
    const name = displayName(source);
    canvas.setAttribute("aria-label", t("preview", { name }));
    byId("fileMeta").textContent = name + " · " + formatNumber(source.width) + " × " + formatNumber(source.height) + " px";
  }

  function percent(share) {
    return (100 * share).toFixed(1);
  }

  function renderSelection() {
    const selected = latestRecords.find((record) => rgbToHex(record.rgb) === selectedHex);
    byId("copyHex").hidden = !selected;
    if (!selected) {
      byId("selectionDetail").textContent = t("selectionEmpty");
      return;
    }
    const ratio = contrastRatio(selected.rgb, [255, 255, 255]);
    const guidance = t(ratio >= 4.5 ? "contrastGood" : ratio >= 3 ? "contrastMedium" : "contrastLow");
    byId("selectionDetail").textContent = t("selection", {
      hex: selectedHex, role: t(roleFor(selected.rgb, selected.share)), ratio: ratio.toFixed(2), guidance,
    });
  }

  function renderPalette() {
    paletteStrip.replaceChildren();
    paletteStrip.setAttribute("aria-label", t("strip", { count: latestRecords.length }));
    swatches.replaceChildren();

    latestRecords.forEach((record) => {
      const hex = rgbToHex(record.rgb);
      const share = percent(record.share);
      const role = t(roleFor(record.rgb, record.share));
      const segment = document.createElement("span");
      segment.style.background = hex;
      segment.style.flexBasis = Math.max(record.share * 100, 0.5) + "%";
      segment.title = hex + " · " + share + "%";
      paletteStrip.append(segment);

      const item = document.createElement("li");
      const row = document.createElement("button");
      row.type = "button";
      row.className = "swatch-row";
      row.setAttribute("aria-pressed", String(hex === selectedHex));
      row.setAttribute("aria-label", t("pixelShare", { hex, share, role }));
      const swatch = document.createElement("span");
      swatch.className = "swatch";
      swatch.style.background = hex;
      const label = document.createElement("span");
      const code = document.createElement("code");
      code.className = "hex";
      code.textContent = hex;
      const purpose = document.createElement("span");
      purpose.className = "role";
      purpose.textContent = role;
      label.append(code, purpose);
      const amount = document.createElement("span");
      amount.className = "share";
      amount.textContent = share + "%";
      row.append(swatch, label, amount);
      row.addEventListener("click", () => {
        selectedHex = hex;
        swatches.querySelectorAll("button").forEach((button) => button.setAttribute("aria-pressed", String(button === row)));
        byId("copyStatus").hidden = true;
        renderSelection();
      });
      item.append(row);
      swatches.append(item);
    });
    renderSelection();
  }

  function analyze() {
    const pixels = samplePixelsFrom(context, canvas);
    pixelCount = pixels.length;
    latestRecords = extractPalette(pixels, Number(colorCount.value));
    if (!latestRecords.some((record) => rgbToHex(record.rgb) === selectedHex)) selectedHex = null;
    renderPalette();
    renderFileMeta();
    byId("colorCountValue").value = colorCount.value;
    byId("copyStatus").hidden = true;
    if (!inspectLoading) reportSampleCount();
  }

  function reportSampleCount() {
    showStatus("analysisStatus", "sampled", { colours: latestRecords.length, pixels: formatNumber(pixelCount) });
  }

  function imageDimensions(image) {
    return { width: image.naturalWidth || image.width, height: image.naturalHeight || image.height };
  }

  function drawImage(image, destination, painter, maxDimension) {
    const { width, height } = imageDimensions(image);
    const scale = Math.min(1, maxDimension / Math.max(width, height));
    destination.width = Math.max(1, Math.round(width * scale));
    destination.height = Math.max(1, Math.round(height * scale));
    painter.fillStyle = "#FFFFFF";
    painter.fillRect(0, 0, destination.width, destination.height);
    painter.drawImage(image, 0, 0, destination.width, destination.height);
  }

  function openImage(url) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject("fileDecode");
      image.src = url;
    });
  }

  async function openFile(file) {
    if (file.type === "image/svg+xml" || (!file.type.startsWith("image/") && !/\.(png|jpe?g|webp|gif|tiff?|bmp|avif)$/i.test(file.name))) {
      throw "fileType";
    }
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject("fileRead");
      reader.readAsDataURL(file);
    });
    return openImage(dataUrl);
  }

  async function loadInspect(input) {
    const request = ++inspectRequest;
    inspectLoading = true;
    showStatus("analysisStatus", input.example ? "exampleLoading" : "fileLoading");
    try {
      const image = await (input.example ? openImage(PaletteGallery.asset(input.example.path)) : openFile(input.file));
      if (request !== inspectRequest) return;
      source = { name: input.name, example: input.example, ...imageDimensions(image) };
      drawImage(image, canvas, context, 1200);
      selectedHex = null;
      inspectLoading = false;
      analyze();
    } catch (key) {
      if (request !== inspectRequest) return;
      inspectLoading = false;
      showStatus("analysisStatus", input.example ? "exampleFailed" : typeof key === "string" ? key : "fileDecode", {}, "error");
    }
  }

  function renderTransferPreview(input) {
    input.canvas.hidden = !input.figure;
    byId(input.kind + "Empty").hidden = Boolean(input.figure);
    const name = input.figure ? displayName(input.figure) : "";
    input.canvas.setAttribute("aria-label", t("preview", { name }));
    byId(input.kind + "Meta").textContent = name;
  }

  function setPlanPending() {
    const pending = Object.values(transferInputs).some((input) => input.pending);
    byId("runTransfer").disabled = pending;
    return pending;
  }

  function clearPlan() {
    latestTransfer = null;
    transferResults.hidden = true;
  }

  async function loadTransferFile(file, input) {
    const request = ++input.request;
    input.pending = true;
    setPlanPending();
    showStatus("transferStatus", "fileLoading");
    try {
      const image = await openFile(file);
      if (request !== input.request) return;
      input.figure = { name: file.name };
      drawImage(image, input.canvas, input.context, 900);
      renderTransferPreview(input);
      clearPlan();
      input.pending = false;
      const pending = setPlanPending();
      showStatus("transferStatus", pending ? "fileLoading"
        : transferInputs.reference.figure && transferInputs.target.figure ? "ready" : "addOther");
    } catch (key) {
      if (request !== input.request) return;
      input.pending = false;
      setPlanPending();
      showStatus("transferStatus", typeof key === "string" ? key : "fileDecode", {}, "error");
    }
  }

  function createPlan() {
    const reference = transferInputs.reference;
    const target = transferInputs.target;
    const requestedSeries = clamp(Number.parseInt(seriesCount.value, 10) || 1, 1, 12);
    seriesCount.value = String(requestedSeries);
    const referenceRecords = recordsFor(reference.context, reference.canvas);
    const targetRecords = recordsFor(target.context, target.canvas);
    const intent = demoIntent ? "highlighted response" : emphasisIntent.value.trim();
    const recommendation = transferRecommendation(referenceRecords, targetRecords, requestedSeries, intent);
    const observedColour = (record) => ({
      hex: record.hex, rgb: record.rgb, area_fraction: Number(record.share.toFixed(6)),
    });

    const payload = {
      schema_version: 1,
      algorithm_version: "0.3.0-web",
      reference: {
        filename: reference.figure.name,
        palette: referenceRecords.map(observedColour),
        roles: referenceRecords.map(({ hex, candidate_role }) => ({ hex, candidate_role })),
      },
      target: {
        filename: target.figure.name,
        figure_type: figureType.value,
        requested_series_count: requestedSeries,
        emphasis_intent: intent,
        observed_palette: targetRecords.map((record) => ({ ...observedColour(record), candidate_role: record.candidate_role })),
      },
      recommendation: {
        background_neutral: recommendation.background,
        structural_neutrals: recommendation.structural,
        data_colours: recommendation.dataColours,
        dark_anchor: recommendation.darkAnchor,
        rare_accent: recommendation.rareAccent,
        mapping: recommendation.mapping.map((entry) => entry.legacy),
        simplification_advice: recommendation.notes.map((entry) => entry.legacy),
        accessibility_notes: recommendation.dataWarnings.map((entry) => entry.legacy),
      },
      limitations: limitations.map(([, legacy]) => legacy),
    };

    return {
      payload, demoIntent, reference: reference.figure, target: target.figure,
      mapping: recommendation.mapping, notes: [...recommendation.notes, ...recommendation.dataWarnings],
    };
  }

  function planIntent(plan) {
    return plan.demoIntent ? t("demoIntent") : plan.payload.target.emphasis_intent;
  }

  function planNotes(plan) {
    return [...plan.notes.map(({ key, args }) => t(key, args)), ...limitations.map(([key]) => t(key))];
  }

  function planSummary(plan) {
    return t("intentSummary", {
      type: t(plan.payload.target.figure_type),
      series: plan.payload.target.requested_series_count,
      intent: planIntent(plan) || t("noIntent"),
    });
  }

  function planMapping(plan) {
    return plan.mapping.map((entry) => ({
      use: t(entry.key, entry.key === "accentUse" ? { intent: planIntent(plan) } : entry.args),
      hex: entry.legacy.hex,
      reason: t(entry.reasonKey),
    }));
  }

  function renderObserved(plan) {
    const observed = byId("observedColours");
    observed.replaceChildren();
    [["reference", plan.payload.reference.palette], ["target", plan.payload.target.observed_palette]].forEach(([kind, colours]) => {
      const column = document.createElement("div");
      const title = document.createElement("h4");
      title.textContent = t(kind);
      const list = document.createElement("ul");
      colours.forEach((record) => {
        const item = document.createElement("li");
        item.append(PaletteGallery.colour(record.hex), percent(record.area_fraction) + "%");
        list.append(item);
      });
      column.append(title, list);
      observed.append(column);
    });
  }

  function renderTransfer(plan) {
    const recommendation = plan.payload.recommendation;
    roleCards.replaceChildren();
    const roles = [
      ["Background neutral", [recommendation.background_neutral].filter(Boolean)],
      ["Structural neutral", recommendation.structural_neutrals],
      ["Dark anchor", [recommendation.dark_anchor].filter(Boolean)],
      ["Rare accent", [recommendation.rare_accent].filter(Boolean)],
      ["dataRole", recommendation.data_colours],
    ];
    roles.forEach(([label, records]) => {
      const card = document.createElement("div");
      card.className = "role-card";
      const role = document.createElement("span");
      role.className = "role";
      role.textContent = t(label);
      card.append(role);
      if (!records.length) card.append(t("none"));
      records.forEach((record) => card.append(PaletteGallery.colour(record.hex)));
      if (label === "Rare accent" && records.length && !planIntent(plan)) {
        const note = document.createElement("p");
        note.className = "small-note";
        note.textContent = t("accentUnused");
        card.append(note);
      }
      roleCards.append(card);
    });
    byId("transferEvidence").textContent = planSummary(plan);
    renderObserved(plan);
    const rows = byId("mappingRows");
    rows.replaceChildren();
    planMapping(plan).forEach((entry) => {
      const row = document.createElement("tr");
      row.insertCell().textContent = entry.use;
      row.insertCell().append(PaletteGallery.colour(entry.hex));
      row.insertCell().textContent = entry.reason;
      rows.append(row);
    });
    byId("mappingEmpty").hidden = Boolean(plan.mapping.length);
    byId("mappingTable").hidden = !plan.mapping.length;
    const notes = byId("transferNotes");
    notes.replaceChildren();
    planNotes(plan).forEach((note) => {
      const item = document.createElement("li");
      item.textContent = note;
      notes.append(item);
    });
    transferResults.hidden = false;
  }

  function runTransferAnalysis(isDemo = false) {
    if (!transferInputs.reference.figure || !transferInputs.target.figure) {
      showStatus("transferStatus", "missingFigure", {}, "error");
      return;
    }
    latestTransfer = createPlan();
    renderTransfer(latestTransfer);
    showStatus("transferStatus", isDemo ? "demoReady" : "transferDone", {
      reference: latestTransfer.payload.reference.palette.length, target: latestTransfer.payload.target.observed_palette.length,
    });
  }

  const starter = document.createElement("canvas");
  function loadTransferDemoFigure() {
    Object.values(transferInputs).forEach((input) => {
      input.request += 1;
      input.pending = false;
      input.canvas.width = starter.width;
      input.canvas.height = starter.height;
      input.context.drawImage(starter, 0, 0);
      input.figure = { name: input.kind === "reference" ? "Palette Lab reference demo" : "Palette Lab target demo", message: input.kind + "Demo" };
      renderTransferPreview(input);
    });
    setPlanPending();
    demoIntent = true;
    emphasisIntent.value = t("demoIntent");
    seriesCount.value = "3";
    runTransferAnalysis(true);
    byId("transferStatus").scrollIntoView({ block: "nearest" });
  }

  function transferReport(plan) {
    const mapping = planMapping(plan).map(({ use, hex, reason }) => "- " + use + " · " + hex + " — " + reason);
    return [
      t("reportTitle"), "", t("reportBoundary"), "",
      t("reportRef", { name: displayName(plan.reference) }),
      t("reportTarget", { name: displayName(plan.target) }),
      planSummary(plan), "", t("mapping"),
      ...(mapping.length ? mapping : [t("noMapping")]),
      "", t("reviewNotes"), ...planNotes(plan).map((note) => "- " + note), "",
    ].join("\n");
  }

  function palettePayload() {
    return {
      algorithm_version: "0.2.0-web",
      source: { name: source.name, original_size_px: [source.width, source.height], review_scope: "full-figure" },
      sampling_note: "Candidate colours are approximate and require visual and semantic review.",
      colours: latestRecords.map((record, index) => ({
        rank: index + 1,
        hex: rgbToHex(record.rgb),
        rgb: record.rgb,
        area_fraction: Number(record.share.toFixed(6)),
        candidate_role: roleFor(record.rgb, record.share),
      })),
    };
  }

  function download(filename, mimeType, content) {
    const url = URL.createObjectURL(new Blob([content], { type: mimeType }));
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.hidden = true;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function downloadCss(filename, entries) {
    const variables = entries.map(([key, hex]) => "  --" + key + ": " + hex + ";").join("\n");
    download(filename, "text/css", ":root {\n" + variables + "\n}\n");
  }

  function connectPicker(button, input, open) {
    byId(button).addEventListener("click", () => byId(input).click());
    byId(input).addEventListener("change", (event) => {
      const file = event.currentTarget.files[0];
      if (file) open(file);
      event.currentTarget.value = "";
    });
  }

  function selectMode(mode, focus = false) {
    Object.entries(modes).forEach(([name, tab]) => {
      const active = mode === name;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      byId(tab.getAttribute("aria-controls")).hidden = !active;
    });
    if (focus) modes[mode].focus({ preventScroll: true });
  }

  function applyLanguage(language) {
    setLocale(language);
    if (demoIntent) emphasisIntent.value = t("demoIntent");
    renderFileMeta();
    renderPalette();
    Object.values(transferInputs).forEach(renderTransferPreview);
    if (latestTransfer) renderTransfer(latestTransfer);
    statusMessages.forEach((_, id) => renderStatus(id));
    if (statusMessages.get("analysisStatus")?.key === "sampled") reportSampleCount();
    PaletteGallery.localize();
  }

  function initialLanguage() {
    const requested = new URLSearchParams(location.search).get("lang");
    if (requested === "en" || requested === "zh-CN") return requested;
    try {
      return localStorage.getItem("palette-lab-language") || "en";
    } catch {
      return "en";
    }
  }

  connectPicker("browseButton", "fileInput", (file) => loadInspect({ file, name: file.name }));
  for (const input of Object.values(transferInputs)) {
    connectPicker(input.kind + "BrowseButton", input.kind + "FileInput", (file) => loadTransferFile(file, input));
  }
  const dropZone = byId("dropZone");
  ["dragenter", "dragover", "dragleave", "drop"].forEach((type) => {
    dropZone.addEventListener(type, (event) => {
      event.preventDefault();
      dropZone.classList.toggle("is-dragging", type === "dragenter" || type === "dragover");
      const file = type === "drop" ? event.dataTransfer.files[0] : null;
      if (file) loadInspect({ file, name: file.name });
    });
  });
  colorCount.addEventListener("input", analyze);
  byId("copyHex").addEventListener("click", async () => {
    const hex = selectedHex;
    let key = "copied";
    try {
      await navigator.clipboard.writeText(hex);
    } catch {
      key = "copyFailed";
    }
    if (selectedHex !== hex) return;
    byId("copyStatus").hidden = false;
    showStatus("copyStatus", key, { hex });
  });

  Object.entries(modes).forEach(([mode, tab]) => {
    tab.addEventListener("click", () => selectMode(mode));
    tab.addEventListener("keydown", (event) => {
      const destinations = {
        Home: "inspect", End: "transfer",
        ArrowLeft: mode === "inspect" ? "transfer" : "inspect",
        ArrowRight: mode === "inspect" ? "transfer" : "inspect",
      };
      if (!destinations[event.key]) return;
      event.preventDefault();
      selectMode(destinations[event.key], true);
    });
  });

  byId("loadTransferDemo").addEventListener("click", loadTransferDemoFigure);
  byId("runTransfer").addEventListener("click", () => runTransferAnalysis());
  [figureType, seriesCount, emphasisIntent].forEach((field) => {
    field.addEventListener("input", () => {
      if (field === emphasisIntent) demoIntent = false;
      if (!latestTransfer) return;
      clearPlan();
      showStatus("transferStatus", "refreshPlan");
    });
  });

  byId("exportJson").addEventListener("click", () => download("palette-candidates.json", "application/json", JSON.stringify(palettePayload(), null, 2) + "\n"));
  byId("exportCss").addEventListener("click", () => downloadCss("palette-candidates.css", latestRecords.map((record, index) => ["palette-" + (index + 1), rgbToHex(record.rgb)])));
  byId("exportTransferJson").addEventListener("click", () => {
    if (latestTransfer) download("transfer.json", "application/json", JSON.stringify(latestTransfer.payload, null, 2) + "\n");
  });
  byId("exportTransferReport").addEventListener("click", () => {
    if (latestTransfer) download("transfer-report.txt", "text/plain;charset=utf-8", transferReport(latestTransfer));
  });
  byId("exportTransferCss").addEventListener("click", () => {
    if (!latestTransfer) return;
    const recommendation = latestTransfer.payload.recommendation;
    const entries = [
      ["background-neutral", recommendation.background_neutral], ["structural-neutral", recommendation.structural_neutrals[0]],
      ["dark-anchor", recommendation.dark_anchor], ["rare-accent", recommendation.rare_accent],
      ...recommendation.data_colours.map((record, index) => ["data-" + (index + 1), record]),
    ];
    downloadCss("transfer.css", entries.filter(([, record]) => record).map(([name, record]) => ["transfer-" + name, record.hex]));
  });

  PaletteGallery.populate();
  document.querySelectorAll("[data-mode-link], [data-example]").forEach((link) => {
    link.addEventListener("click", () => {
      const example = PaletteGallery.get(link.dataset.example);
      selectMode(link.dataset.modeLink || "inspect", true);
      if (example) loadInspect({ example, name: example.path.split("/").pop() });
    });
  });
  document.querySelectorAll("[data-language]").forEach((button) => {
    button.addEventListener("click", () => {
      const language = button.dataset.language;
      applyLanguage(language);
      try {
        localStorage.setItem("palette-lab-language", language);
      } catch {
        // The current page can still switch languages when storage is blocked.
      }
      const current = new URL(location.href);
      current.searchParams.set("lang", language);
      if (location.protocol !== "file:") history.replaceState(null, "", current);
    });
  });

  drawStarterFigure(canvas, context);
  starter.width = canvas.width;
  starter.height = canvas.height;
  starter.getContext("2d").drawImage(canvas, 0, 0);
  showStatus("transferStatus", "addBoth");
  applyLanguage(initialLanguage());
  analyze();
})();
