"use strict";

const PaletteLabCore = (() => {
  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function rgbToHex(rgb) {
    return "#" + rgb.map((channel) => channel.toString(16).padStart(2, "0")).join("").toUpperCase();
  }

  function relativeLuminance(rgb) {
    const channels = rgb.map((channel) => {
      const value = channel / 255;
      return value <= 0.04045 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  }

  function saturation(rgb) {
    const max = Math.max(...rgb) / 255;
    const min = Math.min(...rgb) / 255;
    const lightness = (max + min) / 2;
    if (max === min) return 0;
    return (max - min) / (1 - Math.abs(2 * lightness - 1));
  }

  function roleFor(rgb, share) {
    const luminance = relativeLuminance(rgb);
    const colorfulness = saturation(rgb);
    if (luminance > 0.91 && colorfulness < 0.12) return "Background neutral";
    if (luminance < 0.14) return "Dark anchor";
    if (colorfulness < 0.13) return "Structural neutral";
    if (share < 0.005 && colorfulness > 0.34) return "Rare accent";
    return "Data colour";
  }

  function contrastRatio(first, second) {
    const firstLuminance = relativeLuminance(first);
    const secondLuminance = relativeLuminance(second);
    const lighter = Math.max(firstLuminance, secondLuminance);
    const darker = Math.min(firstLuminance, secondLuminance);
    return (lighter + 0.05) / (darker + 0.05);
  }

  function samplePixelsFrom(sourceContext, sourceCanvas) {
    const image = sourceContext.getImageData(0, 0, sourceCanvas.width, sourceCanvas.height);
    const data = image.data;
    const targetPixels = 30000;
    const step = Math.max(1, Math.floor(Math.sqrt((sourceCanvas.width * sourceCanvas.height) / targetPixels)));
    const pixels = [];

    for (let y = 0; y < sourceCanvas.height; y += step) {
      for (let x = 0; x < sourceCanvas.width; x += step) {
        const offset = (y * sourceCanvas.width + x) * 4;
        const alpha = data[offset + 3] / 255;
        if (alpha < 0.02) continue;
        const red = Math.round(data[offset] * alpha + 255 * (1 - alpha));
        const green = Math.round(data[offset + 1] * alpha + 255 * (1 - alpha));
        const blue = Math.round(data[offset + 2] * alpha + 255 * (1 - alpha));
        pixels.push([red, green, blue]);
      }
    }
    return pixels;
  }

  function seededCenters(pixels, count) {
    const bins = new Map();
    pixels.forEach((pixel) => {
      const key = `${pixel[0] >> 3}|${pixel[1] >> 3}|${pixel[2] >> 3}`;
      const bucket = bins.get(key) || { count: 0, sum: [0, 0, 0], key };
      bucket.count += 1;
      bucket.sum[0] += pixel[0];
      bucket.sum[1] += pixel[1];
      bucket.sum[2] += pixel[2];
      bins.set(key, bucket);
    });

    const candidates = Array.from(bins.values()).map((bucket) => ({
      count: bucket.count,
      key: bucket.key,
      rgb: bucket.sum.map((value) => value / bucket.count)
    })).sort((a, b) => b.count - a.count || a.key.localeCompare(b.key));

    if (!candidates.length) return [[255, 255, 255]];
    const centers = [candidates[0].rgb];
    const limit = Math.min(count, candidates.length);
    while (centers.length < limit) {
      let best = null;
      let bestScore = -1;
      candidates.forEach((candidate) => {
        const nearestDistance = Math.min(...centers.map((center) => (
          (candidate.rgb[0] - center[0]) ** 2 +
          (candidate.rgb[1] - center[1]) ** 2 +
          (candidate.rgb[2] - center[2]) ** 2
        )));
        const score = nearestDistance * Math.sqrt(candidate.count);
        if (score > bestScore || (score === bestScore && best && candidate.key < best.key)) {
          best = candidate;
          bestScore = score;
        }
      });
      if (!best) break;
      centers.push(best.rgb);
    }
    return centers;
  }

  function nearestCenter(pixel, centers) {
    let bestIndex = 0;
    let bestDistance = Number.POSITIVE_INFINITY;
    for (let index = 0; index < centers.length; index += 1) {
      const center = centers[index];
      const distance =
        (pixel[0] - center[0]) ** 2 +
        (pixel[1] - center[1]) ** 2 +
        (pixel[2] - center[2]) ** 2;
      if (distance < bestDistance) {
        bestDistance = distance;
        bestIndex = index;
      }
    }
    return bestIndex;
  }

  function extractPalette(pixels, requestedCount) {
    const centers = seededCenters(pixels, requestedCount);
    let assignments = new Array(pixels.length).fill(0);

    for (let iteration = 0; iteration < 10; iteration += 1) {
      const sums = centers.map(() => [0, 0, 0, 0]);
      let changes = 0;
      pixels.forEach((pixel, pixelIndex) => {
        const cluster = nearestCenter(pixel, centers);
        if (assignments[pixelIndex] !== cluster) changes += 1;
        assignments[pixelIndex] = cluster;
        sums[cluster][0] += pixel[0];
        sums[cluster][1] += pixel[1];
        sums[cluster][2] += pixel[2];
        sums[cluster][3] += 1;
      });
      centers.forEach((center, index) => {
        if (sums[index][3]) {
          center[0] = sums[index][0] / sums[index][3];
          center[1] = sums[index][1] / sums[index][3];
          center[2] = sums[index][2] / sums[index][3];
        }
      });
      if (changes === 0) break;
    }

    const counts = new Array(centers.length).fill(0);
    assignments.forEach((cluster) => { counts[cluster] += 1; });
    return centers.map((center, index) => ({
      rgb: center.map((channel) => Math.round(channel)),
      count: counts[index],
      share: counts[index] / pixels.length
    })).filter((record) => record.count > 0).sort((a, b) => b.count - a.count);
  }

  function recordsFor(sourceContext, sourceCanvas) {
    return extractPalette(samplePixelsFrom(sourceContext, sourceCanvas), 8).map((record) => ({
      ...record,
      hex: rgbToHex(record.rgb),
      candidate_role: roleFor(record.rgb, record.share)
    }));
  }

  function rgbDistance(first, second) {
    return Math.sqrt((first[0] - second[0]) ** 2 + (first[1] - second[1]) ** 2 + (first[2] - second[2]) ** 2);
  }

  function firstByRole(records, role) {
    return records.find((record) => record.candidate_role === role) || null;
  }

  function transferRecommendation(referenceRecords, targetRecords, requestedSeries, intent) {
    const notes = [];
    const background = firstByRole(referenceRecords, "Background neutral");
    const structural = referenceRecords.filter((record) => record.candidate_role === "Structural neutral");
    const darkAnchor = firstByRole(referenceRecords, "Dark anchor");
    const rareAccent = firstByRole(referenceRecords, "Rare accent");
    const availableData = referenceRecords.filter((record) => record.candidate_role === "Data colour");
    const dataColours = availableData.slice(0, requestedSeries);

    // Keep the existing English JSON values. Presentation uses message keys.
    const addNote = (key, legacy, args) => notes.push({ key, legacy, args });
    if (!background) addNote("noBackground", "The reference does not expose a clear background neutral among its sampled candidates; retain your target's existing background unless you review it manually.");
    if (!structural.length) addNote("noStructure", "No clear structural neutral was found in the reference candidates; review axes, grid, and label colours manually.");
    if (!darkAnchor) addNote("noDark", "No dark anchor was found in the reference candidates. Do not invent one automatically; use a manually reviewed dark neutral if needed.");
    if (!rareAccent) addNote("noAccent", "No rare accent candidate is available in the reference, so no emphasis colour has been assigned.");
    if (dataColours.length < requestedSeries) addNote("fewData", `The reference exposes ${dataColours.length} candidate data colour${dataColours.length === 1 ? "" : "s"} for ${requestedSeries} requested series. Reduce the series count or review the reference manually; no colours were fabricated.`, { available: dataColours.length, requested: requestedSeries });
    if (targetRecords.filter((record) => record.candidate_role === "Data colour").length > requestedSeries) addNote("excessData", "The target has more sampled data-colour candidates than the requested number of important series. Consider consolidating secondary series with non-colour cues or a structural neutral.");
    if (targetRecords.filter((record) => saturation(record.rgb) > 0.48).length > requestedSeries + 1) addNote("highSaturation", "The target contains several high-saturation candidates. Reserve high saturation for data and, at most, one key emphasis.");
    if (rareAccent && !intent) addNote("noAccentIntent", "A rare accent is available but remains unassigned because no emphasis intent was provided.");

    const dataWarnings = [];
    const addWarning = (key, legacy, args) => dataWarnings.push({ key, legacy, args });
    for (let index = 0; index < dataColours.length; index += 1) {
      for (let compare = index + 1; compare < dataColours.length; compare += 1) {
        const distance = rgbDistance(dataColours[index].rgb, dataColours[compare].rgb);
        const grayscaleGap = Math.abs(relativeLuminance(dataColours[index].rgb) - relativeLuminance(dataColours[compare].rgb));
        const first = dataColours[index].hex;
        const second = dataColours[compare].hex;
        if (distance < 70) addWarning("similar", `${first} and ${second} may be difficult to distinguish; add marker or line-style redundancy.`, { first, second });
        if (grayscaleGap < 0.08) addWarning("grayscale", `${first} and ${second} have limited grayscale separation.`, { first, second });
      }
    }
    dataColours.forEach((record) => {
      if (contrastRatio(record.rgb, [255, 255, 255]) < 2.4) addWarning("lowContrast", `${record.hex} has limited contrast against white; use a thicker mark, outline, or non-colour cue.`, { hex: record.hex });
    });
    const mapping = [];
    const assign = (record, key, reasonKey, target_use, reason, args) => {
      mapping.push({ key, reasonKey, args, legacy: { target_use, hex: record.hex, reason } });
    };
    dataColours.forEach((record, index) => assign(record, "seriesUse", "seriesReason", `Target series ${index + 1}`, "Reference data-colour candidate; limited by requested series count.", { number: index + 1 }));
    if (darkAnchor) assign(darkAnchor, "axesUse", "axesReason", "Axes / labels", "Low-luminance reference candidate for structural anchoring.");
    if (structural[0]) assign(structural[0], "gridUse", "gridReason", "Grid / secondary structure", "Reference structural-neutral candidate.");
    if (rareAccent && intent) assign(rareAccent, "accentUse", "accentReason", `Key emphasis: ${intent}`, "The only rare accent allocation; scientific importance was specified by the researcher.", { intent });

    return { background, structural, darkAnchor, rareAccent, dataColours, mapping, notes, dataWarnings };
  }

  return { clamp, rgbToHex, roleFor, contrastRatio, samplePixelsFrom, extractPalette, recordsFor, transferRecommendation };
})();
