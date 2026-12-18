// Draws projects. Shared by the homepage (in the browser) and build-pages.js (at build time),
// so a project looks the same on the list and on its own page.
(function (root) {
  "use strict";
  // Help a project is asking for. key: the field in projects.js; its text says what the help is for.
  var NEEDS = [
    { key: "needsFunding", id: "funding", label: "Needs funding", cls: "fund" },
    { key: "needsDeveloper", id: "developer", label: "Needs a developer", cls: "fund dev" }
  ];
  function needBadges(p) {
    return NEEDS.filter(function (n) { return p[n.key]; }).map(function (n) {
      return '<span class="' + n.cls + '">' + n.label + "</span>";
    }).join(" ");
  }
  function needNotes(p) {
    return NEEDS.filter(function (n) { return p[n.key]; }).map(function (n) {
      return '<p class="fund-note ' + n.cls.replace("fund", "").trim() + '"><b>' + n.label + ".</b> " + esc(p[n.key]) + "</p>";
    }).join("");
  }
  function money(n) { return "$" + Math.round(n).toLocaleString("en-US"); }
  function budgetHtml(p) {
    var b = p.budget;
    if (!p.needsFunding || !b || !(b.items || []).length) return "";
    var monthly = 0, year = 0;
    var rows = b.items.map(function (it) {
      var perMonth = it.month != null;   // a monthly cost of $0 is still monthly, not one-time
      var y = perMonth ? it.month * 12 : (it.once || 0);
      if (perMonth) monthly += it.month;
      year += y;
      return "<tr><td>" + esc(it.label) + '</td><td class="n">' + (perMonth ? money(it.month) : "once") + '</td><td class="n">' + money(y) + "</td></tr>";
    }).join("");
    var total = year * (1 + (b.margin || 0) / 100);
    return '<details class="costs"><summary><span>' + esc(b.title || "Estimated cost") + "</span><b>" +
      money(b.goal || total) + '</b><span class="more">See the breakdown</span></summary>' +
      '<table class="budget">' +
      '<tr><th>What it pays for</th><th class="n">Per month</th><th class="n">Year</th></tr>' + rows +
      (b.margin ? '<tr class="sum"><td>Subtotal</td><td class="n">' + money(monthly) + '</td><td class="n">' + money(year) + "</td></tr>" +
        "<tr><td>Margin for error (" + b.margin + '%)</td><td></td><td class="n">' + money(year * b.margin / 100) + "</td></tr>" : "") +
      '<tr class="sum"><td>Estimated total</td><td class="n">' + (b.margin ? "" : money(monthly)) + '</td><td class="n">' + money(year * (1 + (b.margin || 0) / 100)) + "</td></tr>" +
      (b.goal ? '<tr class="goal"><td>Funding goal' + (b.goalNote ? " " + esc(b.goalNote) : "") + '</td><td></td><td class="n">' + money(b.goal) + "</td></tr>" : "") +
      "</table>" +
      (b.build ? '<dl class="build"><dt>Time to build</dt><dd>' + esc(b.build.time) + "</dd><dt>AI tokens</dt><dd>" + esc(b.build.tokens) + "</dd></dl>" : "") +
      (b.note ? '<p class="budget-note">' + esc(b.note) + "</p>" : "") + "</details>";
  }
  var STAGES = ["idea", "research", "prototype", "building", "beta", "live"];
  // What people see for each stage. The keys above stay as they are in projects.js.
  var STAGE_NAMES = { idea: "idea", research: "research", prototype: "trying out", building: "building", beta: "testing", live: "ready", paused: "paused" };
  function stageName(s) { return STAGE_NAMES[s] || s; }
  var LABELS = {
    "free": "free", "open-source": "open for anyone", "no-server": "no servers",
    "on-device": "runs on your device", "private": "private", "public-data": "public data"
  };
  function areaNames(p, AREAS) { AREAS = AREAS || {}; return (p.areas || []).map(function (a) { return AREAS[a] || a; }); }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function safeUrl(u) { return /^(https?:|mailto:)/i.test(u || "") ? u : ""; }
  function color(s) { return "var(--s-" + s + ")"; }
  function fmtDate(d) {
    if (!d) return "";
    var t = new Date(d + "T00:00:00");
    return isNaN(t) ? d : t.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
  }
  function stageIndex(s) { return STAGES.indexOf(s); }
  function track(p) {
    var idx = stageIndex(p.status);
    return '<div class="track" style="--sc:' + color(p.status) + '" aria-hidden="true">' +
      STAGES.map(function (_, i) { return '<i class="' + (idx >= 0 && i <= idx ? "on" : "") + '"></i>'; }).join("") +
      "</div>";
  }
  function tags(p) {
    var out = (p.principles || []).map(function (k) { return '<span class="tag">' + esc(LABELS[k] || k) + "</span>"; });
    if (p.cost && p.cost.tier === "low") out.push('<span class="tag low">low cost</span>');
    return out.join("");
  }

  function detailHtml(p, SITE) {
    SITE = SITE || {};
    var idx = stageIndex(p.status);
    var links = (p.links || []).filter(function (l) { return safeUrl(l.url); });
    var support = (p.support || []).slice();
    if (SITE.sponsorUrl && safeUrl(SITE.sponsorUrl) && p.sponsor !== false) {
      support.unshift({ label: "Sponsor on GitHub", url: SITE.sponsorUrl, text: "Monthly or one-time, through GitHub. It pays for the time and the running costs." });
    }
    return '<div class="dlg" style="--sc:' + color(p.status) + '">' +
      '<span class="pill" style="color:' + color(p.status) + '">' + esc(stageName(p.status)) + (p.statusNote ? ' <span class="note">· ' + esc(p.statusNote) + "</span>" : "") + "</span>" +
      (needBadges(p) ? " " + needBadges(p) : "") +
      '<h2 id="dTitle">' + esc(p.name) + '</h2><p class="tagline">' + esc(p.tagline) + "</p>" +
      (safeUrl(p.live) ? '<a class="live" href="' + esc(p.live) + '" target="_blank" rel="noopener">See it live ↗</a> ' : "") +
      (safeUrl(p.app) ? '<a class="live" href="' + esc(p.app) + '" target="_blank" rel="noopener">Get the app ↗</a>' : "") +
      track(p) + '<div class="stages">' + STAGES.map(function (s, i) {
        return '<span class="' + (i === idx ? "here" : "") + '">' + stageName(s) + "</span>";
      }).join("") + "</div>" +
      "<h4>About</h4><p>" + esc(p.description) + "</p>" +
      (p.method ? '<h4>How AI was used</h4><div class="method">' +
        (p.method.summary ? "<p>" + esc(p.method.summary) + "</p>" : "") +
        ((p.method.steps || []).length ? "<ol>" + p.method.steps.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ol>" : "") +
        "</div>" : "") +
      "<h4>Details</h4><dl>" +
        "<dt>Works on</dt><dd>" + esc(p.platform) + "</dd>" +
        (p.credit ? "<dt>Made by</dt><dd>" + esc(p.credit) + "</dd>" : "") +
        (p.cost ? "<dt>Cost to run</dt><dd>" + esc(p.cost.tier === "low" ? "Low" : "Free") + (p.cost.note ? " — " + esc(p.cost.note) : "") + "</dd>" : "") +
        (p.next ? "<dt>Next</dt><dd>" + esc(p.next) + "</dd>" : "") +
        "<dt>Updated</dt><dd>" + esc(fmtDate(p.updated)) + "</dd>" +
      "</dl>" +
      '<div class="tags" style="margin-top:16px">' + tags(p) + "</div>" +
      ((p.goals || []).length ? '<h4>Future goals</h4><ul class="goals">' + p.goals.map(function (g) { return "<li>" + esc(g) + "</li>"; }).join("") + "</ul>" : "") +
      (links.length ? "<h4>Links</h4><p>" + links.map(function (l) {
        return '<a href="' + esc(l.url) + '" target="_blank" rel="noopener">' + esc(l.label) + "</a>";
      }).join(" · ") + "</p>" : "") +
      (support.length || needNotes(p) ? "<h4>How to support</h4>" : "") + needNotes(p) + budgetHtml(p) +
      (support.length ? '<ul class="support">' + support.map(function (s) {
        var label = s.url && safeUrl(s.url)
          ? '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.label) + "</a>"
          : "<b>" + esc(s.label) + "</b>";
        return "<li>" + label + (s.text ? " <span>— " + esc(s.text) + "</span>" : "") + "</li>";
      }).join("") + "</ul>" : "") +
      ((p.log || []).length ? '<h4>Progress</h4><ul class="log">' + p.log.map(function (e) {
        return '<li><time datetime="' + esc(e.date) + '">' + esc(fmtDate(e.date)) + "</time><span>" + esc(e.text) + "</span></li>";
      }).join("") + "</ul>" : "") +
      "</div>";
  }
  var api = { NEEDS: NEEDS, STAGES: STAGES, needBadges: needBadges, stageName: stageName, areaNames: areaNames,
    esc: esc, safeUrl: safeUrl, color: color, fmtDate: fmtDate, stageIndex: stageIndex, track: track, tags: tags, detailHtml: detailHtml };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Render = api;
})(this);
