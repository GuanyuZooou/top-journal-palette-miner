"use strict";

function drawStarterFigure(canvas, context) {
  const { clamp } = PaletteLabCore;
  const width = 960;
  const height = 580;
  canvas.width = width;
  canvas.height = height;
  context.clearRect(0, 0, width, height);
  context.fillStyle = "#FFFFFF";
  context.fillRect(0, 0, width, height);

  const left = 84;
  const right = 902;
  const top = 62;
  const bottom = 487;
  const plotWidth = right - left;
  const plotHeight = bottom - top;

  context.fillStyle = "#1E2A44";
  context.font = "600 25px system-ui, sans-serif";
  context.fillText("Signal response across conditions", left, 34);
  context.font = "16px system-ui, sans-serif";
  context.fillStyle = "#667085";
  context.fillText("Interactive starter figure", left, 548);

  context.strokeStyle = "#E4E9F1";
  context.lineWidth = 1;
  for (let i = 0; i <= 5; i += 1) {
    const y = bottom - (plotHeight * i / 5);
    context.beginPath();
    context.moveTo(left, y);
    context.lineTo(right, y);
    context.stroke();
  }

  context.strokeStyle = "#A9B4C7";
  context.lineWidth = 1.5;
  context.beginPath();
  context.moveTo(left, top);
  context.lineTo(left, bottom);
  context.lineTo(right, bottom);
  context.stroke();

  context.save();
  context.globalAlpha = 0.15;
  context.fillStyle = "#4169E1";
  context.beginPath();
  context.moveTo(left, bottom);
  for (let x = 0; x <= 80; x += 1) {
    const px = left + (plotWidth * x / 80);
    const wave = 0.66 - 0.42 * Math.exp(-Math.pow((x - 43) / 21, 2)) + 0.045 * Math.sin(x / 3.7);
    const py = top + plotHeight * clamp(wave, 0.07, 0.93);
    context.lineTo(px, py);
  }
  context.lineTo(right, bottom);
  context.closePath();
  context.fill();
  context.restore();

  const series = [
    { color: "#4169E1", offset: 0, amplitude: 1 },
    { color: "#D85A3F", offset: 0.09, amplitude: 0.82 },
    { color: "#1A9A7A", offset: -0.05, amplitude: 0.71 }
  ];

  series.forEach((seriesItem, seriesIndex) => {
    context.strokeStyle = seriesItem.color;
    context.lineWidth = 4;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.beginPath();
    for (let x = 0; x <= 80; x += 1) {
      const px = left + (plotWidth * x / 80);
      const baseline = 0.68 - 0.44 * Math.exp(-Math.pow((x - 42 - (seriesIndex * 4)) / 19, 2));
      const wiggle = 0.03 * Math.sin(x / (3.25 + seriesIndex));
      const normalized = clamp(baseline * seriesItem.amplitude + seriesItem.offset + wiggle, 0.06, 0.94);
      const py = top + plotHeight * normalized;
      if (x === 0) context.moveTo(px, py); else context.lineTo(px, py);
    }
    context.stroke();
  });

  const accentPoints = [
    [396, 237], [518, 191], [634, 232], [706, 316]
  ];
  accentPoints.forEach(([x, y]) => {
    context.fillStyle = "#F2A71B";
    context.beginPath();
    context.arc(x, y, 7.5, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = "#FFFFFF";
    context.lineWidth = 2.5;
    context.stroke();
  });

  const legend = [
    ["Control", "#4169E1"], ["Treatment A", "#D85A3F"], ["Treatment B", "#1A9A7A"]
  ];
  legend.forEach(([label, color], index) => {
    const x = 590 + (index % 2) * 154;
    const y = 83 + Math.floor(index / 2) * 30;
    context.fillStyle = color;
    context.fillRect(x, y, 14, 14);
    context.fillStyle = "#3C4658";
    context.font = "14px system-ui, sans-serif";
    context.fillText(label, x + 21, y + 12);
  });
}
