(function () {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";
  var WORLD = { x: 0, y: 0, w: 1000, h: 500 };
  var MIN_W = 150;
  var state = { x: 0, y: 0, w: 1000, h: 500 };
  var wrap, svg, outline, markerLayer, chooser, animation, drag;
  var closingChooser, chooserCloseTimer;
  var tooltip, tooltipAnchor, dismissedTooltipAnchor, tooltipHideTimer;
  var lastSize = "";
  var lastOverviewWidth = 1000;
  var suppressClick = false;
  var currentFocus = null;
  var documentBound = false;
  var wrapBound = false;
  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var detailState = window.WORLD_MAP_PATH_DETAIL ? "loaded" : "idle";
  var detailWaiters = [];
  var buildSerial = 0;
  var handedOff = false;
  var mapWidth = 1, mapHeight = 1, dragFrame = 0, pendingView = null;

  function t(value) {
    return I18N.t(value);
  }

  function words(zh, en) {
    return I18N.lang === "zh" ? zh : en;
  }

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  }

  function project(loc) {
    return { x: (loc.lon + 180) / 360 * 1000, y: (90 - loc.lat) / 180 * 500 };
  }

  function route(loc) {
    var theme = document.documentElement.getAttribute("data-theme") || "dark";
    return "travel/index.html?loc=" + encodeURIComponent(loc.id) +
      "&lang=" + encodeURIComponent(I18N.lang) +
      "&theme=" + encodeURIComponent(theme);
  }

  function aspect() {
    return mapWidth / mapHeight;
  }

  function measureMap() {
    mapWidth = Math.max(1, wrap.clientWidth);
    mapHeight = Math.max(1, wrap.clientHeight);
  }

  function overview() {
    var ratio = aspect();
    var width = Math.max(WORLD.w, WORLD.h * ratio);
    var height = width / ratio;
    return {
      x: WORLD.x + (WORLD.w - width) / 2,
      y: WORLD.y + (WORLD.h - height) / 2,
      w: width,
      h: height
    };
  }

  function clampCenter(center, worldStart, worldSize, viewSize) {
    if (viewSize >= worldSize) return worldStart + worldSize / 2;
    return Math.max(
      worldStart + viewSize / 2,
      Math.min(worldStart + worldSize - viewSize / 2, center)
    );
  }

  function normalize(view) {
    var ratio = aspect();
    var home = overview();
    var width = Math.max(MIN_W, Math.min(home.w, view.w));
    var height = width / ratio;
    var centerX = view.x + view.w / 2;
    var centerY = view.y + view.h / 2;
    centerX = clampCenter(centerX, WORLD.x, WORLD.w, width);
    centerY = clampCenter(centerY, WORLD.y, WORLD.h, height);
    return { x: centerX - width / 2, y: centerY - height / 2, w: width, h: height };
  }

  function setView(view) {
    hideTooltip();
    state = normalize(view);
    svg.setAttribute("viewBox", [state.x, state.y, state.w, state.h].map(function (n) {
      return n.toFixed(2);
    }).join(" "));
    resizeMarkers();
  }

  function stopAnimation() {
    cancelAnimationFrame(dragFrame);
    dragFrame = 0;
    pendingView = null;
    if (!animation) return;
    cancelAnimationFrame(animation);
    animation = 0;
  }

  function moveTo(target, done) {
    stopAnimation();
    target = normalize(target);
    if (reduced) {
      setView(target);
      renderMarkers();
      if (done) done();
      return;
    }
    var from = Object.assign({}, state);
    var start = performance.now();
    function frame(now) {
      var progress = Math.min(1, (now - start) / 280);
      var eased = 1 - Math.pow(1 - progress, 3);
      setView({
        x: from.x + (target.x - from.x) * eased,
        y: from.y + (target.y - from.y) * eased,
        w: from.w + (target.w - from.w) * eased,
        h: from.h + (target.h - from.h) * eased
      });
      if (progress < 1) animation = requestAnimationFrame(frame);
      else {
        animation = 0;
        renderMarkers();
        if (done) done();
      }
    }
    animation = requestAnimationFrame(frame);
  }

  function baseOutline() {
    if (outline) outline.setAttribute("d", WORLD_MAP_PATH);
  }

  function loadDetail(done) {
    if (window.WORLD_MAP_PATH_DETAIL) {
      detailState = "loaded";
      done(true);
      return;
    }
    if (detailState === "error") {
      done(false);
      return;
    }
    detailWaiters.push(done);
    if (detailState === "loading") return;
    detailState = "loading";
    var script = document.createElement("script");
    script.src = "js/worldmap-detail.js";
    script.onload = function () {
      detailState = window.WORLD_MAP_PATH_DETAIL ? "loaded" : "error";
      var waiters = detailWaiters.splice(0);
      waiters.forEach(function (fn) { fn(detailState === "loaded"); });
    };
    script.onerror = function () {
      detailState = "error";
      detailWaiters.splice(0).forEach(function (fn) { fn(false); });
    };
    document.head.appendChild(script);
  }

  function settleOutline() {
    if (state.w >= overview().w * .98) {
      baseOutline();
      return;
    }
    var serial = buildSerial;
    var expectedOutline = outline;
    loadDetail(function (loaded) {
      if (!loaded || serial !== buildSerial || outline !== expectedOutline) return;
      if (state.w < overview().w * .98 && !animation && !(drag && drag.moved)) outline.setAttribute("d", WORLD_MAP_PATH_DETAIL);
    });
  }

  function zoom(factor, centerX, centerY) {
    closeChooser();
    baseOutline();
    centerX = centerX == null ? state.x + state.w / 2 : centerX;
    centerY = centerY == null ? state.y + state.h / 2 : centerY;
    var width = state.w * factor;
    var height = width / aspect();
    moveTo({ x: centerX - width / 2, y: centerY - height / 2, w: width, h: height }, settleOutline);
  }

  function reset() {
    closeChooser();
    baseOutline();
    moveTo(overview());
  }

  function resizeMarkers() {
    if (!markerLayer) return;
    var unit = state.w / mapWidth;
    markerLayer.querySelectorAll(".map-marker,.map-cluster").forEach(function (el) {
      var point = el.__point;
      if (!point) return;
      el.setAttribute("transform", "translate(" + point.x + " " + point.y + ") scale(" + unit + ")");
      var margin = 22 * unit;
      var visible = point.x >= state.x - margin && point.x <= state.x + state.w + margin &&
        point.y >= state.y - margin && point.y <= state.y + state.h + margin;
      el.setAttribute("tabindex", visible ? "0" : "-1");
      if (visible) el.removeAttribute("aria-hidden");
      else {
        el.setAttribute("aria-hidden", "true");
        if (document.activeElement === el) {
          var resetButton = wrap.querySelector(".map-reset");
          if (resetButton) resetButton.focus();
        }
      }
    });
  }

  function clusters() {
    var threshold = 32 * state.w / mapWidth;
    var groups = [];
    SITE.locations.forEach(function (loc) {
      var point = project(loc);
      var found = groups.find(function (group) {
        return Math.hypot(group.x - point.x, group.y - point.y) < threshold;
      });
      if (!found) {
        groups.push({ items: [loc], points: [point], x: point.x, y: point.y });
        return;
      }
      found.items.push(loc);
      found.points.push(point);
      found.x = found.points.reduce(function (sum, item) { return sum + item.x; }, 0) / found.points.length;
      found.y = found.points.reduce(function (sum, item) { return sum + item.y; }, 0) / found.points.length;
    });
    return groups;
  }

  function svgEl(name, attrs) {
    var el = document.createElementNS(NS, name);
    Object.keys(attrs || {}).forEach(function (key) { el.setAttribute(key, attrs[key]); });
    return el;
  }

  function activate(el, fn, touchFn) {
    var pointerType = "";
    el.addEventListener("pointerdown", function (event) { pointerType = event.pointerType; });
    el.addEventListener("click", function (event) {
      event.stopPropagation();
      hideTooltip();
      // Safari can report a touch-generated click as a mouse event.
      var input = pointerType || event.pointerType;
      var touch = input === "touch" || input === "pen" || (!input && matchMedia("(hover: none)").matches);
      pointerType = "";
      if (suppressClick) {
        suppressClick = false;
        return;
      }
      if (!drag || !drag.moved) (touch && touchFn ? touchFn : fn)();
    });
    el.addEventListener("keydown", function (event) {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      hideTooltip();
      fn();
    });
  }

  function hideTooltip(fade) {
    clearTimeout(tooltipHideTimer);
    if (tooltipAnchor) tooltipAnchor.removeAttribute("aria-describedby");
    tooltipAnchor = null;
    if (!tooltip) return;
    tooltip.classList.remove("is-visible");
    if (fade && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      var closing = tooltip;
      tooltipHideTimer = setTimeout(function () { closing.hidden = true; }, 200);
    } else tooltip.hidden = true;
  }

  function labelMarker(el, name, meta) {
    function show() {
      if (!tooltip || el === dismissedTooltipAnchor || handedOff || chooser || animation || (drag && drag.moved)) return;
      if (tooltipAnchor === el && !tooltip.hidden) return;
      hideTooltip();
      tooltipAnchor = el;
      tooltip.querySelector(".map-tooltip-name").textContent = name;
      tooltip.querySelector(".map-tooltip-meta").textContent = meta;
      tooltip.hidden = false;
      el.setAttribute("aria-describedby", tooltip.id);
      var mapRect = wrap.getBoundingClientRect(), anchorRect = el.getBoundingClientRect();
      var x = anchorRect.left + anchorRect.width / 2 - mapRect.left - wrap.clientLeft;
      var y = anchorRect.top + anchorRect.height / 2 - mapRect.top - wrap.clientTop;
      var width = tooltip.offsetWidth, height = tooltip.offsetHeight, pad = 12;
      var top = y - height - 28, below = top < pad;
      if (below) top = y + 28;
      var left = Math.max(pad, Math.min(wrap.clientWidth - width - pad, x - width / 2));
      tooltip.classList.toggle("is-below", below);
      tooltip.style.setProperty("--map-label-anchor", Math.max(14, Math.min(width - 14, x - left)) + "px");
      tooltip.style.left = left + "px";
      tooltip.style.top = Math.max(pad, Math.min(wrap.clientHeight - height - pad, top)) + "px";
      tooltip.classList.add("is-visible");
    }
    el.addEventListener("pointerenter", function (event) { if (event.pointerType !== "touch") show(); });
    el.addEventListener("focus", function () { if (!matchMedia("(hover: none)").matches) show(); });
    function leave() {
      if (tooltipAnchor === el) hideTooltip(true);
      if (dismissedTooltipAnchor === el) dismissedTooltipAnchor = null;
    }
    el.addEventListener("pointerleave", leave);
    el.addEventListener("blur", leave);
  }

  function marker(loc) {
    var point = project(loc);
    var name = t(loc.name);
    var group = svgEl("g", {
      "class": "map-marker",
      "role": "button",
      "tabindex": "0",
      "aria-label": words("打开旅行手账：", "Open travel diary: ") + name
    });
    group.__point = point;
    labelMarker(group, name, Math.abs(loc.lat).toFixed(2) + "°" + (loc.lat < 0 ? "S" : "N") +
      "  /  " + Math.abs(loc.lon).toFixed(2) + "°" + (loc.lon < 0 ? "W" : "E"));
    group.appendChild(svgEl("circle", { "class": "map-hit", "r": "22" }));
    group.appendChild(svgEl("circle", { "class": "map-dot", "r": "4" }));
    activate(group, function () { location.href = route(loc); }, function () { openChooser({ items: [loc] }, group); });
    return group;
  }

  function cluster(group) {
    var el = svgEl("g", {
      "class": "map-cluster",
      "role": "button",
      "tabindex": "0",
      "aria-label": words("选择地点，共 ", "Choose a destination, ") + group.items.length
    });
    el.__point = { x: group.x, y: group.y };
    labelMarker(el, group.items.map(function (loc) { return t(loc.name); }).join(" · "),
      group.items.length + words(" 个旅行地点", " TRAVEL NOTES"));
    el.appendChild(svgEl("circle", { "class": "map-hit", "r": "22" }));
    el.appendChild(svgEl("circle", { "class": "map-cluster-disc", "r": "13" }));
    var text = svgEl("text");
    text.textContent = group.items.length;
    el.appendChild(text);
    activate(el, function () { openChooser(group, el); });
    return el;
  }

  function renderMarkers() {
    hideTooltip();
    markerLayer.textContent = "";
    clusters().forEach(function (group) {
      markerLayer.appendChild(group.items.length === 1 ? marker(group.items[0]) : cluster(group));
    });
    resizeMarkers();
  }

  function closeChooser(returnFocus, fade) {
    clearTimeout(chooserCloseTimer);
    if (closingChooser) { closingChooser.remove(); closingChooser = null; }
    if (!chooser) return;
    var panel = chooser, focus = panel.__returnFocus;
    chooser = null;
    if (focus) focus.removeAttribute("aria-expanded");
    if (fade && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      var opacity = getComputedStyle(panel).opacity;
      panel.style.translate = getComputedStyle(panel).translate;
      panel.style.animation = "none";
      panel.inert = true;
      panel.setAttribute("aria-hidden", "true");
      panel.animate([{ opacity: opacity }, { opacity: 0 }], { duration: 160, easing: "ease", fill: "forwards" });
      closingChooser = panel;
      chooserCloseTimer = setTimeout(function () { panel.remove(); closingChooser = null; }, 180);
    } else panel.remove();
    if (returnFocus && focus && focus.isConnected) focus.focus();
  }

  function openChooser(group, anchor) {
    hideTooltip();
    closeChooser();
    currentFocus = anchor;
    var single = group.items.length === 1, loc = group.items[0];
    chooser = document.createElement("div");
    chooser.className = "map-chooser" + (single ? " map-place-card" : "");
    chooser.setAttribute("role", "dialog");
    chooser.setAttribute("aria-label", single ? t(loc.name) : words("选择目的地", "Choose a destination"));
    chooser.__returnFocus = anchor;
    anchor.setAttribute("aria-expanded", "true");
    if (single) {
      var meta = document.createElement("span");
      meta.className = "map-chooser-meta";
      meta.textContent = Math.abs(loc.lat).toFixed(2) + "°" + (loc.lat < 0 ? "S" : "N") +
        " / " + Math.abs(loc.lon).toFixed(2) + "°" + (loc.lon < 0 ? "W" : "E");
      chooser.appendChild(meta);
    }
    var title = document.createElement("strong");
    title.textContent = single ? t(loc.name) : group.items.length + words(" 个旅行地点", " TRAVEL NOTES");
    chooser.appendChild(title);
    group.items.forEach(function (loc) {
      var link = document.createElement("a");
      link.dataset.loc = loc.id;
      link.href = route(loc);
      link.textContent = single ? words("查看手账 ↗", "Open travel diary ↗") : t(loc.name);
      chooser.appendChild(link);
    });
    var close = document.createElement("button");
    close.type = "button";
    close.className = "map-chooser-close";
    close.setAttribute("aria-label", words("关闭", "Close"));
    close.textContent = "×";
    close.addEventListener("click", function () { closeChooser(true, true); });
    chooser.appendChild(close);
    wrap.appendChild(chooser);
    var wrapRect = wrap.getBoundingClientRect();
    var anchorRect = anchor.getBoundingClientRect();
    chooser.style.left = anchorRect.left + anchorRect.width / 2 - wrapRect.left + "px";
    chooser.style.top = anchorRect.top + anchorRect.height / 2 - wrapRect.top + "px";
    var panel = chooser;
    requestAnimationFrame(function () {
      if (chooser !== panel) return;
      var rect = chooser.getBoundingClientRect();
      var dx = 0, dy = 0, pad = 10;
      if (rect.left < wrapRect.left + pad) dx = wrapRect.left + pad - rect.left;
      if (rect.right > wrapRect.right - pad) dx = wrapRect.right - pad - rect.right;
      if (rect.top < wrapRect.top + pad) dy = wrapRect.top + pad - rect.top;
      if (rect.bottom > wrapRect.bottom - pad) dy = wrapRect.bottom - pad - rect.bottom;
      chooser.style.transform = "translate(-50%,-50%) translate(" + dx + "px," + dy + "px)";
      var first = chooser.querySelector("a");
      if (first) first.focus();
    });
  }

  function line(x1, y1, x2, y2, major) {
    return svgEl("line", {
      "x1": x1, "y1": y1, "x2": x2, "y2": y2,
      "class": major ? "map-grid-major" : "map-grid-line",
      "vector-effect": "non-scaling-stroke"
    });
  }

  function toolbar() {
    var bar = document.createElement("div");
    bar.className = "map-toolbar";
    [
      ["map-zoom-in", "+", words("放大地图", "Zoom in"), function () { zoom(.72); }],
      ["map-zoom-out", "−", words("缩小地图", "Zoom out"), function () { zoom(1.38); }],
      ["map-reset", "↺", words("重置世界地图", "Reset world map"), reset]
    ].forEach(function (spec) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = spec[0];
      button.textContent = spec[1];
      button.setAttribute("aria-label", spec[2]);
      button.title = spec[2];
      button.addEventListener("click", spec[3]);
      bar.appendChild(button);
    });
    wrap.appendChild(bar);
  }

  function destinationIndex() {
    var box = document.createElement("section");
    box.className = "destination-index";
    box.setAttribute("aria-label", words("目的地索引", "Destination index"));
    var head = document.createElement("div");
    head.className = "map-index-head";
    head.innerHTML = '<h3 class="map-index-title">' + esc(words("目的地", "Destinations")) +
      '</h3><span>' + SITE.locations.length + '</span><p>' +
      esc(words("从地图上的坐标探索，也可直接选择城市", "Explore the map, or choose a city from the list")) + '</p>' +
      '<button class="map-explore-link" type="button"><span>' + esc(words("向下探索地图", "Explore the map below")) +
      '</span><span class="map-guide-arrow" aria-hidden="true">↓</span></button>';
    head.querySelector("button").addEventListener("click", function () {
      wrap.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
      wrap.querySelector(".map-zoom-in").focus({ preventScroll: true });
    });
    box.appendChild(head);
    var links = document.createElement("div");
    links.className = "map-index-links";
    SITE.locations.forEach(function (loc, index) {
      var link = document.createElement("a");
      link.dataset.loc = loc.id;
      link.href = route(loc);
      link.innerHTML = '<span>' + (index + 1 < 10 ? '0' : '') + (index + 1) + '</span>' + esc(t(loc.name));
      links.appendChild(link);
    });
    box.appendChild(links);
    wrap.insertAdjacentElement("beforebegin", box);
  }

  function refreshRoutes() {
    document.querySelectorAll(".destination-index a[data-loc],.map-chooser a[data-loc]").forEach(function (link) {
      var loc = SITE.locations.find(function (item) { return item.id === link.dataset.loc; });
      if (loc) link.href = route(loc);
    });
  }

  function build() {
    wrap = document.getElementById("mapWrap");
    if (!wrap || !window.WORLD_MAP_PATH) return;
    measureMap();
    stopAnimation();
    hideTooltip();
    dismissedTooltipAnchor = null;
    var previousView = buildSerial ? Object.assign({}, state) : null;
    wrap.parentElement.querySelectorAll(".destination-index").forEach(function (el) { el.remove(); });
    buildSerial += 1;
    wrap.textContent = "";
    wrap.setAttribute("aria-label", words("可交互的世界旅行地图", "Interactive world travel map"));
    svg = svgEl("svg", {
      "viewBox": "0 0 1000 500",
      "preserveAspectRatio": "xMidYMid meet",
      "role": "group",
      "aria-label": words("标出十五个旅行目的地的世界地图", "World map with fifteen travel destinations")
    });
    var grid = svgEl("g", { "class": "map-grid", "aria-hidden": "true" });
    for (var x = 0; x <= 1000; x += 125) grid.appendChild(line(x, 0, x, 500, x % 250 === 0));
    for (var y = 0; y <= 500; y += 125) grid.appendChild(line(0, y, 1000, y, y % 250 === 0));
    svg.appendChild(grid);
    outline = svgEl("path", {
      "d": WORLD_MAP_PATH,
      "class": "map-land",
      "vector-effect": "non-scaling-stroke"
    });
    svg.appendChild(outline);
    markerLayer = svgEl("g", { "class": "map-markers" });
    svg.appendChild(markerLayer);
    wrap.appendChild(svg);
    tooltip = document.createElement("div");
    tooltip.id = "mapTooltip";
    tooltip.className = "map-tooltip";
    tooltip.setAttribute("role", "tooltip");
    tooltip.innerHTML = '<div class="map-tooltip-inner"><span class="map-tooltip-meta"></span><span class="map-tooltip-name"></span></div>';
    tooltip.hidden = true;
    wrap.appendChild(tooltip);
    [["60°N", 8, 77], ["0°", 8, 253], ["60°S", 8, 424], ["180°W", 12, 490], ["0°", 492, 490], ["180°E", 940, 490]].forEach(function (value) {
      var label = document.createElement("span");
      label.className = "map-coordinate";
      label.textContent = value[0];
      label.style.left = value[1] / 10 + "%";
      label.style.top = value[2] / 5 + "%";
      wrap.appendChild(label);
    });
    var corner = document.createElement("span");
    corner.className = "map-corner-label";
    corner.textContent = words("旅行图集 · 15 个坐标", "TRAVEL ATLAS · 15 COORDINATES");
    wrap.appendChild(corner);
    toolbar();
    destinationIndex();
    setView(previousView || overview());
    lastOverviewWidth = overview().w;
    renderMarkers();
    bindMap();
    lastSize = Math.round(wrap.clientWidth) + "x" + Math.round(wrap.clientHeight);
    publishHandoff();
    dispatchEvent(new CustomEvent("mapready"));
  }

  /* The cinematic canvas borrows the exact live view. The map retains its
     layout and its zoom, so returning up the page restores every control. */
  function publishHandoff() {
    window.__MAPHOOK = {
      rect: function () { return svg && svg.getBoundingClientRect(); },
      view: function () { return Object.assign({}, state); },
      path: function () { return outline ? outline.getAttribute("d") : WORLD_MAP_PATH; },
      markers: function () {
        return Array.from(markerLayer.children).map(function (el) {
          return { x: el.__point.x, y: el.__point.y,
            n: el.classList.contains("map-cluster") ? Number(el.querySelector("text").textContent) : 1,
            s: state.w / Math.max(1, svg.clientWidth) };
        });
      },
      decoration: function () {
        var rect = svg.getBoundingClientRect();
        var texts = Array.from(wrap.querySelectorAll(".map-coordinate,.map-corner-label,.map-toolbar button")).map(function (el) {
          var r = el.getBoundingClientRect(), style = getComputedStyle(el);
          return { text: el.textContent, x: r.left - rect.left, y: r.top - rect.top,
            w: r.width, h: r.height, font: style.font, spacing: parseFloat(style.letterSpacing) || 0,
            button: el.tagName === "BUTTON", visible: style.display !== "none" };
        });
        var bar = wrap.querySelector(".map-toolbar").getBoundingClientRect();
        return { w: rect.width, h: rect.height, texts: texts,
          toolbar: { x: bar.left - rect.left, y: bar.top - rect.top, w: bar.width, h: bar.height } };
      },
      hide: function (hidden) {
        handedOff = hidden;
        if (hidden) { stopAnimation(); closeChooser(); hideTooltip(); drag = null; }
        wrap.classList.toggle("map-in-cosmos", hidden);
        wrap.inert = hidden;
        if (hidden) wrap.setAttribute("aria-hidden", "true");
        else wrap.removeAttribute("aria-hidden");
      }
    };
    window.__MAPHOOK.hide(handedOff);
  }

  function pointFromEvent(event) {
    var point = svg.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;
    return point.matrixTransform(svg.getScreenCTM().inverse());
  }

  function bindMap() {
    svg.addEventListener("pointerdown", function (event) {
      suppressClick = false;
      hideTooltip();
      if (event.pointerType === "touch" && state.w === overview().w) return;
      stopAnimation();
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY, vx: state.x, vy: state.y, moved: false };
    });
    svg.addEventListener("pointermove", function (event) {
      if (!drag || drag.id !== event.pointerId) return;
      var dx = event.clientX - drag.x;
      var dy = event.clientY - drag.y;
      if (!drag.moved) {
        if (Math.abs(dx) < 7 || Math.abs(dx) < Math.abs(dy)) return;
        drag.moved = true;
        closeChooser();
        baseOutline();
        try { svg.setPointerCapture(event.pointerId); } catch (_) {}
      }
      pendingView = {
        x: drag.vx - dx * state.w / mapWidth,
        y: drag.vy - dy * state.h / mapHeight,
        w: state.w,
        h: state.h
      };
      if (!dragFrame) dragFrame = requestAnimationFrame(flushDrag);
    });
    function flushDrag() {
      cancelAnimationFrame(dragFrame);
      dragFrame = 0;
      if (pendingView) { var view = pendingView; pendingView = null; setView(view); }
    }
    function endDrag(event) {
      if (!drag || drag.id !== event.pointerId) return;
      flushDrag();
      var moved = drag.moved;
      suppressClick = moved;
      drag = null;
      if (moved) { renderMarkers(); settleOutline(); }
    }
    svg.addEventListener("pointerup", endDrag);
    svg.addEventListener("pointercancel", endDrag);
    svg.addEventListener("dblclick", function (event) {
      if (event.target.closest(".map-marker,.map-cluster")) return;
      var point = pointFromEvent(event);
      zoom(.6, point.x, point.y);
    });
    if (!wrapBound) {
      wrapBound = true;
      wrap.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
          closeChooser(true);
          dismissedTooltipAnchor = tooltipAnchor;
          hideTooltip();
        }
      });
    }
    if (!documentBound) {
      documentBound = true;
      document.addEventListener("pointerdown", function (event) {
        if (chooser && !chooser.contains(event.target) && !currentFocus.contains(event.target)) closeChooser(false, true);
      });
    }
  }

  var resizeTimer;
  addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      if (!wrap) return;
      var size = Math.round(wrap.clientWidth) + "x" + Math.round(wrap.clientHeight);
      if (size === lastSize) return;
      var wasOverview = Math.abs(state.w - lastOverviewWidth) < 1;
      lastSize = size;
      measureMap();
      stopAnimation();
      setView(wasOverview ? overview() : state);
      lastOverviewWidth = overview().w;
      renderMarkers();
      closeChooser();
      dispatchEvent(new CustomEvent("mapresize"));
    }, 120);
  });

  addEventListener("themechange", refreshRoutes);
  if (location.hash === "#mapWrap") document.documentElement.style.scrollBehavior = "auto";
  document.addEventListener("DOMContentLoaded", function () {
    build();
    I18N.onChange(function () {
      stopAnimation();
      closeChooser();
      build();
    });
    if (location.hash === "#mapWrap") {
      var land = function () {
        var el = document.getElementById("mapWrap");
        if (el) el.scrollIntoView({ behavior: "auto", block: "center" });
      };
      land();
      addEventListener("load", function () {
        setTimeout(function () {
          land();
          document.documentElement.style.scrollBehavior = "";
        }, 80);
      });
    }
  });
})();
