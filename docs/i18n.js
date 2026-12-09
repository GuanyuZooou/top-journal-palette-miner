"use strict";

const PaletteLabLocale = (() => {
  const Chinese = {
    skip: "跳到正文",
    navigation: "主导航",
    navLab: "工具",
    navExamples: "案例",
    navAbout: "关于",
    heroTitle: "让科研配色更清楚",
    heroLede: "看懂一张科研图怎样用颜色区分数据、组织结构和突出重点，再把这些思路用到自己的图里。",
    heroInspect: "分析一张图的配色",
    heroTransfer: "为自己的图表找配色",
    privacy: "你的图片只在本浏览器处理。",
    heroAlt: "原创合成折线图，用圆形和方形标记区分两个实验条件",
    designColours: "原图的设计用色",
    heroBlue: "条件 A",
    heroCoral: "条件 B",
    heroInk: "坐标轴与标签",
    heroCaption: "这张原创合成图用两种色相和两种标记区分实验条件，坐标轴和标签统一用深灰色，让读者把注意力放在数据上。",
    heroExample: "分析这张示例图",
    tools: "Palette Lab 工具",
    modes: "选择工具",
    inspectTab: "分析配色",
    transferTab: "规划配色",
    inspectImage: "添加图表",
    formats: "支持 PNG、JPEG 和 WebP。GIF、TIFF 能否打开取决于浏览器。",
    canvasFallback: "当前浏览器无法显示图像预览。",
    chooseImage: "选择图片",
    dropHelp: "也可以把图片拖到这里。",
    count: "查找几种候选颜色",
    inspectResults: "从图中提取的颜色",
    inspectArea: "百分比是各颜色的估计像素占比。面积很小的标记也可能有重要含义。",
    swatches: "候选颜色",
    copyHex: "复制 HEX",
    exportPalette: "导出配色",
    json: "导出 JSON",
    css: "导出 CSS",
    inspectHelp: "怎么看这些用色提示",
    inspectMethod: "颜色值和占比来自像素采样。系统再根据明暗、饱和度和占比推测颜色的可能用途。借用前，请对照原图和图例确认。",
    inspectLimits: "预览图可能经过缩放。边缘平滑、透明度和压缩会产生额外色调，小标记或只在某个子图出现的颜色也可能被漏掉。",
    transferTitle: "为自己的图表规划配色",
    transferIntro: "选一张配色值得参考的图，再添加自己的图。说明有几组数据需要区分，以及想突出什么。确认建议后，可以在自己的绘图工具里应用。",
    transferBoundary: "这里提供供你复核的配色方案，图片保持原样。",
    demo: "试用示例",
    reference: "参考图",
    referenceHelp: "配色建议取自这张图的候选颜色。",
    chooseReference: "选择参考图",
    referenceEmpty: "尚未添加参考图",
    target: "自己的图",
    targetHelp: "系统会检查当前用色，提示哪些地方可以简化。",
    chooseTarget: "选择自己的图",
    targetEmpty: "添加后在这里预览",
    describe: "描述自己的图表",
    figureType: "图表类型",
    line: "折线图",
    scatter: "散点图",
    bar: "柱状图",
    heatmap: "热图",
    "multi-panel": "多子图",
    other: "其他",
    chartTypeNote: "图表类型用于记录方案。候选色主要取决于参考图、系列数和你填写的强调意图。",
    series: "需要用颜色区分的系列数",
    emphasis: "想突出什么？（选填）",
    emphasisPlaceholder: "例如：参考阈值",
    generate: "生成配色建议",
    roleAllocation: "这些颜色可以怎么用",
    observed: "两张图各自提取的颜色",
    observedHelp: "这里列的是像素采样结果。上方的用色建议来自规则和你填写的信息。",
    mapping: "图表配色方案",
    noMapping: "暂时无法分配颜色。可以换一张参考图，或逐项查看候选色。",
    targetUse: "在图中用在哪里",
    recommendedColour: "建议颜色",
    reason: "理由",
    reviewNotes: "应用前要检查什么",
    savePlan: "保存配色方案",
    report: "下载报告",
    examplesTitle: "从真实用色场景学配色",
    examplesIntro: "看看不同类型的图表怎样用颜色。打开一个案例，对照原图判断从像素提取的配色。",
    originalExamples: "项目原创合成图",
    publicationExamples: "开放许可期刊图 · CC BY 4.0",
    publicationScope: "下方色块来自项目 Python 工具的像素估算，选取部分候选色展示。浏览器分析结果可能略有不同。这些分析未获作者、期刊或出版方背书。",
    aboutTitle: "为什么做 Palette Lab",
    principle: "提取配色逻辑，而不只是颜色代码。",
    origin: "准备论文图表时，我经常遇到一个问题：一张参考图读起来很清楚，具体是哪些配色决定起了作用？仅凭一串色值，很难分清哪些颜色用来表示数据，哪些帮助读图，哪些是在提示重点。",
    creator: "我是 Guanyu Zou。我围绕这些实际决定梳理了使用流程，设计了从像素提取候选色、再判断可能用途的方法，并用 AI 辅助开发。案例和输出仍由我对照原图和方法局限逐项复核。",
    underHood: "方法与工具",
    readme: "项目指南",
    cli: "Python 命令行",
    schema: "输出结构（英文）",
    accessibility: "可访问性说明（英文）",
  };

  const messages = {
    pageTitle: ["Palette Lab · Scientific figure colours", "Palette Lab · 科研图表配色"],
    pageDescription: ["Understand how a scientific figure uses colour and plan a palette for your own.", "看懂科研图表的配色逻辑，为自己的图表规划数据、结构和强调用色。"],
    starter: ["Starter figure", "内置合成示例"],
    referenceDemo: ["Palette Lab reference demo", "配色演示参考图"],
    targetDemo: ["Palette Lab target demo", "配色演示目标图"],
    demoIntent: ["highlighted response", "需要突出的响应"],
    preview: ["Preview of {name}", "{name}的预览"],
    sampled: ["{colours} candidate colours from {pixels} sampled pixels", "采样 {pixels} 个像素，提取 {colours} 种候选色"],
    pixelShare: ["{hex}, {share}% of sampled pixels, possible use: {role}", "{hex}，像素占比 {share}%，可能用途：{role}"],
    strip: ["Approximate area of {count} candidate colours", "{count} 种候选色的估计占比"],
    selectionEmpty: ["Select a colour to check how it stands out on white.", "选一个色块，查看它在白底上的对比度。"],
    selection: ["{hex} · {role} · {ratio}:1 against white. {guidance}", "{hex} · {role} · 白底对比度 {ratio}:1。{guidance}"],
    contrastGood: ["Meets the 4.5:1 contrast threshold for normal-size text.", "达到普通字号文字的 4.5:1 对比度阈值。"],
    contrastMedium: ["Review at the final size and consider a larger mark or a shape cue.", "请按最终尺寸检查，可加大标记或用形状辅助区分。"],
    contrastLow: ["Consider a darker outline, marker or direct label.", "可以加深描边，或用标记、直接标签辅助识别。"],
    copied: ["Copied {hex}.", "已复制 {hex}。"],
    copyFailed: ["Clipboard unavailable. The HEX value is {hex}.", "无法访问剪贴板。可手动复制色值 {hex}。"],
    fileType: ["Choose a raster image such as PNG, JPEG or WebP.", "请选择 PNG、JPEG 或 WebP 等位图。"],
    fileLoading: ["Opening the image in this browser…", "正在本地打开图片…"],
    fileDecode: ["This image could not be opened. Try a PNG, JPEG or WebP file.", "无法打开这张图。请试试 PNG、JPEG 或 WebP。"],
    fileRead: ["This file could not be read. Choose the file again.", "无法读取文件，请重新选择。"],
    exampleLoading: ["Opening the gallery example…", "正在打开图库案例…"],
    exampleFailed: ["The example did not load. Try again or choose your own image.", "未能加载案例，请重试或选择自己的图片。"],
    previewFailed: ["Preview unavailable.", "预览暂不可用。"],
    addBoth: ["Add both images, or open the demo to try the workflow.", "请添加两张图，也可以直接试用示例。"],
    missingFigure: ["Add a reference figure and your figure to get suggestions.", "请先添加参考图和自己的图，再生成建议。"],
    addOther: ["Image added. Add the other figure to continue.", "图片已添加，请再添加另一张图。"],
    ready: ["Both images are ready. Describe your figure and get suggestions.", "两张图都已添加。填写图表信息后即可生成建议。"],
    demoReady: ["Demo ready. Both previews show the same synthetic example. You can replace either image.", "示例已生成。两处预览使用同一张原创合成图，你可以换成自己的图片。"],
    transferDone: ["Plan ready. It uses {reference} reference candidates and {target} candidates from your figure.", "配色方案已生成。参考图提取了 {reference} 种候选色，你的图提取了 {target} 种。"],
    refreshPlan: ["Inputs changed. Generate the plan again to use the new details.", "输入已有变化，请重新生成配色方案。"],
    none: ["No suggestion", "暂无建议"],
    noIntent: ["None specified", "未填写"],
    accentUnused: ["Available, no emphasis assigned", "可用，尚未指定强调对象"],
    intentSummary: ["Chart type: {type}. Series to distinguish: {series}. What to highlight: {intent}.", "图表类型：{type}。需要区分 {series} 个系列。希望突出：{intent}。"],
    "Background neutral": ["Page background", "画布背景色"],
    "Structural neutral": ["Grid & supporting elements", "网格与辅助元素用色"],
    "Dark anchor": ["Dark ink for axes or text", "坐标轴或文字可用的深色"],
    "Rare accent": ["Possible highlight colour", "可用于突出重点的颜色"],
    "Data colour": ["Possible data colour", "可能的数据用色"],
    dataRole: ["Data series", "数据系列用色"],
    seriesUse: ["Data series {number}", "数据系列 {number}"],
    axesUse: ["Axes and labels", "坐标轴与标签"],
    gridUse: ["Grid and supporting elements", "网格与辅助元素"],
    accentUse: ["Highlight: {intent}", "突出：{intent}"],
    seriesReason: ["Uses a colour found in the reference, up to the number of series requested.", "采用参考图里的候选数据色，分配数量以你填写的系列数为限。"],
    axesReason: ["Uses a dark colour from the reference for axes or text.", "沿用参考图中的深色，方便阅读坐标轴或文字。"],
    gridReason: ["Uses a neutral from the reference for supporting marks.", "采用参考图中的中性色，让辅助标记退到背景。"],
    accentReason: ["Sets aside one accent for the emphasis you specified.", "把一个强调色留给你指定的内容。"],
    noBackground: ["The reference has no clear background candidate. Keep your existing background until you can review it.", "参考图中没有明确的背景色候选。可先保留原背景，核对后再调整。"],
    noStructure: ["The reference has no clear neutral for the grid and supporting marks. Check axes, grids and labels by eye.", "参考图中没有明显适合网格和辅助标记的中性色。请对照原图确认坐标轴、网格和标签的用色。"],
    noDark: ["No dark candidate was found. If you need one for text or axes, select a dark neutral by hand.", "未找到深色候选。如需为文字或坐标轴选色，请手动确认一个深色中性色。"],
    noAccent: ["The reference has no small, saturated candidate to assign as a highlight.", "参考图中没有符合规则的小面积高饱和色，因此未分配强调色。"],
    fewData: ["The reference supplies {available} data-colour candidates for {requested} requested series. Use fewer colours, add shape or line-style cues, or review the reference by hand.", "你需要区分 {requested} 个系列，参考图只提供 {available} 种候选数据色。可以减少用色、用形状或线型区分，或回到原图核对。"],
    excessData: ["Your figure has more candidate data colours than the number of series you plan to distinguish. Try grouping secondary series with a neutral, line style or marker shape.", "从你的图中提取的候选数据色多于需要区分的系列数。可考虑用中性色、线型或标记形状归拢次要系列。"],
    highSaturation: ["Several sampled colours in your figure are highly saturated. Reserve strong colour for data and at most one highlight.", "你的图中有多种高饱和色。可以把鲜明用色集中留给数据，以及至多一处重点。"],
    noAccentIntent: ["A highlight colour is available. Enter what should stand out to assign it.", "有可用的强调色。填写希望突出的内容后即可分配。"],
    similar: ["{first} and {second} may be hard to tell apart. Try different marker shapes or line styles.", "{first} 和 {second} 可能难以区分，可搭配不同的标记形状或线型。"],
    grayscale: ["{first} and {second} may look similar in grayscale.", "{first} 和 {second} 转成灰度后可能很相近。"],
    lowContrast: ["{hex} has low contrast on white. Try a thicker mark, outline or label.", "{hex} 在白底上的对比度偏低，可以加粗标记、描边或补充标签。"],
    roleLimit: ["Possible colour uses come from pixel-based rules. Verify them against the figure.", "颜色的可能用途是基于像素的规则推测。请对照图表核实。"],
    intentLimit: ["You decide what matters scientifically. The plan uses the emphasis you entered.", "科学重点由你决定。方案只采用你填写的强调意图。"],
    outputLimit: ["Check legibility at publication size and use shape, line style or labels alongside colour.", "请按论文实际刊印尺寸复核，并用形状、线型或标签辅助区分。"],
    reportTitle: ["Palette Lab · Colour plan", "Palette Lab · 图表配色方案"],
    reportBoundary: ["Apply these suggestions in your own plotting tool. The source images are unchanged.", "请在自己的绘图工具中应用建议。参考图和原图均保持原样。"],
    reportRef: ["Reference figure: {name}", "参考图：{name}"],
    reportTarget: ["Your figure: {name}", "自己的图：{name}"],
    caseInspect: ["Analyse example", "分析案例"],
    caseAction: ["Analyse {name}", "分析案例：{name}"],
    originalColours: ["Original design colours", "原图设计用色"],
    candidateColours: ["Selected extracted colours", "部分提取色"],
    caseDetails: ["Source, licence & changes", "来源、许可与改动"],
    source: ["Publisher source", "出版方来源"],
    caseRecord: ["Full case record", "完整案例记录"],
    changes: ["The source image is reproduced as supplied. The swatches are derived analysis.", "原图按获取版本展示，色块来自对原图的再分析。"],
  };

  const staticCopy = new Map();
  const attributes = ["aria-label", "alt", "placeholder"];
  const selectors = ["data-i18n", ...attributes.map((attribute) => "data-i18n-" + attribute)];
  document.querySelectorAll(selectors.map((attribute) => "[" + attribute + "]").join(",")).forEach((element) => {
    selectors.forEach((attribute, index) => {
      if (element.hasAttribute(attribute)) {
        staticCopy.set(element.getAttribute(attribute), index ? element.getAttribute(attributes[index - 1]) : element.textContent);
      }
    });
  });

  let locale = "en";

  function t(key, args = {}) {
    const text = messages[key]?.[locale === "en" ? 0 : 1]
      ?? (locale === "en" ? staticCopy.get(key) : Chinese[key]);
    if (text === undefined) throw new Error("Missing translation: " + key);
    return text.replace(/\{(\w+)\}/g, (_, param) => String(args[param]));
  }

  function setLocale(language) {
    locale = language === "zh-CN" ? "zh-CN" : "en";
    document.documentElement.lang = locale;
    document.title = t("pageTitle");
    document.querySelector('meta[name="description"]').content = t("pageDescription");
    document.querySelectorAll(selectors.map((attribute) => "[" + attribute + "]").join(",")).forEach((element) => {
      selectors.forEach((attribute, index) => {
        if (!element.hasAttribute(attribute)) return;
        const text = t(element.getAttribute(attribute));
        if (index) element.setAttribute(attributes[index - 1], text);
        else element.textContent = text;
      });
    });
    document.querySelectorAll("[data-language]").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.language === locale));
    });
    const repo = "https://github.com/GuanyuZooou/top-journal-palette-miner";
    document.getElementById("readmeLink").href = locale === "en"
      ? repo + "#try-palette-lab" : repo + "/blob/main/README.zh-CN.md#试试-palette-lab";
    document.getElementById("cliLink").href = locale === "en"
      ? repo + "#quick-start" : repo + "/blob/main/README.zh-CN.md#快速开始";
  }

  return { t, setLocale, get language() { return locale; } };
})();
