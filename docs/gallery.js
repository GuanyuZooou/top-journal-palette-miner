"use strict";

const PaletteGallery = (() => {
  const { t } = PaletteLabLocale;
  const root = /\/docs(?:\/(?:index\.html)?)?$/.test(location.pathname) ? "../examples/" : "./assets/";
  const repository = "https://github.com/GuanyuZooou/top-journal-palette-miner/tree/main/examples/";
  const licence = "https://creativecommons.org/licenses/by/4.0/";
  const examples = [
    {
      id: "trajectory",
      path: "gallery/trajectory-study.png",
      title: ["Two conditions over time", "对照看两组趋势"],
      alt: ["Two line series with circle and square markers and thin uncertainty lines", "两组趋势线分别用圆点和方块标记，细线标出不确定性范围"],
      colours: ["#4D779B", "#C45C69", "#2E3640"],
      lesson: ["Use two distinct hues and marker shapes for groups of equal status. Keep axes neutral and draw uncertainty with finer lines.", "地位相同的两组数据可以用不同色相和标记形状区分。坐标轴用中性色，不确定性范围用更细的线表示。"],
      limit: ["The thin marks and their blended edge colours can be missed or merged when sampling.", "细线可能在采样时被漏掉，边缘的混合色也可能被并入其他候选色。"],
    },
    {
      id: "surface",
      path: "gallery/response-surface.png",
      title: ["A continuous response surface", "用连续色带读响应面"],
      alt: ["Cool-to-warm response surface with a pale midpoint and white contour lines", "由冷到暖的响应面，带浅色中点和白色等值线"],
      colours: ["#2A4660", "#648CAF", "#E6EAE7", "#F6CD80", "#C5545B"],
      lesson: ["Read the field along its colour scale. Keep the white contours and dark frame visually separate from the data.", "沿色标读连续变化。白色等值线和深色边框负责组织画面，与数据色带各司其职。"],
      limit: ["A flat list of samples loses the order and midpoint of the scale. Use the legend to reconstruct the ramp.", "候选色列表会丢失色带顺序和中点。要复用连续色带，请回看图例。"],
    },
    {
      id: "scatter",
      path: "gallery/group-separation.png",
      title: ["A highlight in a scatter plot", "散点图怎样突出一组数据"],
      alt: ["Dark contextual points, a small amber cluster and an outlined point", "深色背景点、琥珀色小点群，以及一个带描边的点"],
      colours: ["#2E3640", "#E6A72F", "#FAFAF8"],
      lesson: ["Keep context points in one subdued colour. Use amber for the focal group and outline the point that needs extra attention.", "用统一的深灰色表示背景数据，琥珀色留给需要关注的一组，再用描边标出其中的重点。"],
      limit: ["The image alone gives no scientific reason to single out a point. Check that the legend or text explains the emphasis.", "仅凭像素无法判断为何要强调某个点，需要用图例或文字解释。"],
    },
    {
      id: "hazards",
      path: "licensed-figures/scientific-reports-2024-s41598-024-55775-2-fig-1/source-figure.png",
      title: ["Small categories on large maps", "大幅地图中的小面积分类色"],
      alt: ["Two world maps with colour-coded multi-hazard states", "两幅用颜色区分多灾种状态的世界地图"],
      colours: ["#FFFFFF", "#EBEBEB", "#86878B", "#EA494B"],
      lesson: ["Use the legend to find category colours against the grey map context. A bright category can matter even when it covers very little.", "借助图例在灰色地图背景上识别各类风险。醒目的分类色即使只占很小面积，也可能是读图关键。"],
      limit: ["The global sample misses some categories. Check the legend and each map separately.", "整图采样可能漏掉部分分类色，请分别核对图例和每幅地图。"],
      credit: "Stalhandske, Z., Steinmann, C. B., Meiler, S. et al. Global multi-hazard risk assessment in a changing climate. Scientific Reports 14, 5875 (2024). © The Author(s) 2024.",
      figure: 1,
      doi: "10.1038/s41598-024-55775-2",
      source: "https://www.nature.com/articles/s41598-024-55775-2/figures/1",
    },
    {
      id: "energy",
      path: "licensed-figures/nature-communications-2017-s41467-017-01124-z-fig-2/source-figure.webp",
      title: ["Colour along a continuous energy scale", "连续能量图中的色带与轮廓"],
      alt: ["Multi-panel spectroscopy figure with a continuous colour field and dark axes", "含连续色场和深色坐标轴的多子图光谱图"],
      colours: ["#0F08B9", "#56FC8D", "#F6CF12", "#E74A0C", "#4C4A4C"],
      lesson: ["The spectral field encodes change along a scale. Contours and dark axes help locate it without becoming part of that scale.", "光谱色场用连续色阶表达变化，等值线和深色坐标轴帮助定位，与色阶本身承担不同任务。"],
      limit: ["Individual RGB samples lose the order and range of the ramp. Read the colour scale and panel labels in the source.", "离散 RGB 样本会丢失色带顺序与范围，请回看原图的色标和子图标注。"],
      credit: "Dahlberg, P. D., Ting, P.-C., Massey, S. C. et al. Mapping the ultrafast flow of harvested solar energy in living photosynthetic cells. Nature Communications 8, 988 (2017). © The Author(s) 2017.",
      figure: 2,
      doi: "10.1038/s41467-017-01124-z",
      source: "https://www.nature.com/articles/s41467-017-01124-z/figures/2",
    },
    {
      id: "cells",
      path: "licensed-figures/nature-communications-2021-s41467-021-23807-4-fig-2/source-figure.webp",
      title: ["Different palettes on a single page", "一页多图，各有用色逻辑"],
      alt: ["Cell microscopy, cell-type maps and a heatmap on one page", "同一页包含细胞显微图、细胞类型分布图和热图"],
      colours: ["#030404", "#1672A5", "#0B5C41", "#DC8C43", "#C249AE"],
      lesson: ["Microscopy channels, cell-type categories and heatmap values have separate colour meanings. Read the legend with the panel it describes.", "显微通道、细胞类型、热图数值分别用颜色表达不同信息。每个图例都应与它对应的子图一起读。"],
      limit: ["The page-level candidates can put colours together that never appear in the same panel.", "整页候选色可能把从未在同一子图出现的颜色混到一起。"],
      credit: "Park, J., Choi, W., Tiesmeyer, S. et al. Cell segmentation-free inference of cell types from in situ transcriptomics data. Nature Communications 12, 3545 (2021). © The Author(s) 2021.",
      figure: 2,
      doi: "10.1038/s41467-021-23807-4",
      source: "https://www.nature.com/articles/s41467-021-23807-4/figures/2",
    },
    {
      id: "association",
      path: "licensed-figures/plant-phenomics-2020-1969142-fig-5/source-figure.jpg",
      title: ["A red trace in an association plot", "关联图里的一条红线"],
      alt: ["Hierarchical association plot with a thin red trace among grey links", "分层关联图，灰色连线之间有一条细红线"],
      colours: ["#EEEEEF", "#898989", "#474747", "#797DF5", "#F28782"],
      lesson: ["The grey links retain context while the red trace draws attention to a selected combination.", "灰色连线保留上下文，红线把注意力引向选中的组合。"],
      limit: ["The thin red trace occupies little area. Its sampled shade can be lighter than the intended stroke.", "红线所占面积很小。采样色可能会比原线条的设计用色更浅。"],
      credit: "Petegrosso, R., Song, T., and Kuang, R. Hierarchical Canonical Correlation Analysis Reveals Phenotype, Genotype, and Geoclimate Associations in Plants. Plant Phenomics (2020), 1969142. Copyright © 2020 Raphael Petegrosso et al.",
      figure: 5,
      doi: "10.34133/2020/1969142",
      source: "https://spj.science.org/doi/10.34133/2020/1969142",
    },
  ];
  const updates = [];

  function exampleText(example, field) {
    return example[field][PaletteLabLocale.language === "en" ? 0 : 1];
  }

  function element(tag, className) {
    const result = document.createElement(tag);
    if (className) result.className = className;
    return result;
  }

  function asset(path) {
    return root + path;
  }

  function colour(hex) {
    const value = element("span", "colour-value");
    const chip = element("span", "chip");
    chip.style.setProperty("--chip", hex);
    chip.setAttribute("aria-hidden", "true");
    const code = element("code", "hex");
    code.textContent = hex;
    value.append(chip, code);
    return value;
  }

  function link(href, label) {
    const anchor = element("a");
    anchor.href = href;
    if (typeof label === "function") updates.push(() => { anchor.textContent = label(); });
    else anchor.textContent = label;
    return anchor;
  }

  function populate() {
    document.getElementById("heroImage").src = asset(examples[0].path);
    examples.forEach((example) => {
      const card = element("article", "case");
      const frame = element("div", "case-image");
      const image = element("img");
      image.loading = "lazy";
      image.src = asset(example.path);
      const imageFallback = element("p");
      imageFallback.hidden = true;
      image.addEventListener("error", () => {
        image.hidden = true;
        imageFallback.hidden = false;
      });
      frame.append(image, imageFallback);
      const title = element("h4");
      const lesson = element("p");
      const limit = element("p");
      const chips = element("ul", "case-colours");
      const chipLabel = element("p");
      example.colours.forEach((hex) => {
        const item = element("li");
        item.append(colour(hex));
        chips.append(item);
      });
      card.append(frame, title, lesson, chipLabel, chips, limit);
      if (example.doi) {
        const details = element("details");
        const summary = element("summary");
        const credit = element("p", "case-credit");
        const figure = element("span");
        const originalCredit = element("span");
        originalCredit.lang = "en";
        originalCredit.textContent = example.credit + " ";
        const doi = link("https://doi.org/" + example.doi, example.doi);
        credit.append(figure, originalCredit, doi);
        const changes = element("p");
        const links = element("div", "case-links");
        const caseFolder = example.path.slice(0, example.path.lastIndexOf("/"));
        links.append(link(example.source, () => t("source")), link(licence, "CC BY 4.0"),
          link(repository + caseFolder, () => t("caseRecord")));
        details.append(summary, credit, changes, links);
        card.append(details);
        updates.push(() => {
          summary.textContent = t("caseDetails");
          changes.textContent = t("changes");
          figure.textContent = PaletteLabLocale.language === "en" ? "Figure " + example.figure + " · " : "图 " + example.figure + " · ";
        });
      }
      const action = link("#lab", () => t("caseInspect"));
      action.className = "text-link";
      action.dataset.example = example.id;
      card.append(action);
      document.getElementById(example.doi ? "publicationGallery" : "originalGallery").append(card);
      updates.push(() => {
        title.textContent = exampleText(example, "title");
        image.alt = exampleText(example, "alt");
        imageFallback.textContent = t("previewFailed");
        lesson.textContent = exampleText(example, "lesson");
        limit.textContent = exampleText(example, "limit");
        chipLabel.textContent = t(example.doi ? "candidateColours" : "originalColours");
        action.setAttribute("aria-label", t("caseAction", { name: title.textContent }));
      });
    });
  }

  return { asset, colour, exampleText, populate, localize: () => updates.forEach((update) => update()),
    get: (id) => examples.find((example) => example.id === id) };
})();
