(function () {
  "use strict";

  var listEl = document.getElementById("dramas");
  var updatedEl = document.getElementById("updated");

  function track(cfg, key) {
    try {
      var a = (cfg && cfg.analytics) || {};
      if (!a.endpoint || !a.namespace) return;
      var url = a.endpoint.replace(/\/$/, "") + "/hit/" + encodeURIComponent(a.namespace) + "/" + encodeURIComponent(key);
      fetch(url, { method: "GET", mode: "no-cors", keepalive: true, cache: "no-store" }).catch(function () {});
    } catch (e) {}
  }

  function escapeHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeUrl(u) {
    return /^https:\/\/abroad\.yd126\.com\/ab_short\/stardusttv\//.test(String(u || "")) ? u : "#";
  }

  function cardHtml(d, index, cfg) {
    var cover = escapeHtml(d.cover || "");
    var title = escapeHtml(d.title || "");
    var hook = escapeHtml(d.hook || "");
    var code = escapeHtml(d.code || "");
    var alt = escapeHtml(d.cover_alt || d.title || "Short drama cover");
    var badge = escapeHtml(d.badge || "Today");
    var link = safeUrl(d.link);
    var id = escapeHtml(d.id || String(index + 1));
    var loading = index === 0 ? "eager" : "lazy";
    return (
      '<article class="card" data-drama="' + id + '">' +
        '<div class="cover-wrap">' +
          '<span class="badge">' + badge + '</span>' +
          '<img src="' + cover + '" alt="' + alt + '" width="720" height="960" loading="' + loading + '" decoding="async">' +
        '</div>' +
        '<div class="card-body">' +
          '<h2>' + title + '</h2>' +
          '<p class="hook">' + hook + '</p>' +
          '<div class="code-box">' +
            '<div class="code-meta">' +
              '<span class="code-label">Search code in StardustTV</span>' +
              '<span class="code" aria-label="StardustTV search code ' + code + '">' + code + '</span>' +
            '</div>' +
            '<button type="button" class="copy-btn" data-copy="' + code + '" data-id="' + id + '">Copy</button>' +
          '</div>' +
          '<a class="cta" href="' + link + '" target="_blank" rel="nofollow sponsored noopener" data-out="' + id + '">' +
            '<span>Watch full series on StardustTV</span><span class="arrow" aria-hidden="true">&rarr;</span>' +
          '</a>' +
          '<p class="cta-note">Or open <strong>StardustTV</strong>, tap <strong>Search</strong>, and enter <strong>' + code + '</strong>.</p>' +
        '</div>' +
      '</article>'
    );
  }

  function render(cfg) {
    var dramas = Array.isArray(cfg.dramas) ? cfg.dramas.slice(0, 2) : [];
    if (!dramas.length) {
      listEl.innerHTML = '<p class="loading error">No episodes configured yet. Check back soon.</p>';
      return;
    }
    if (cfg.updated && updatedEl) {
      var label = cfg.updated;
      try {
        label = new Date(cfg.updated + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
      } catch (e) {}
      updatedEl.textContent = "Today\u2019s episodes \u00b7 Updated " + label;
    }
    var tiktok = cfg.brand && cfg.brand.tiktok;
    var tl = document.getElementById("tiktok-link");
    if (tl && tiktok) tl.href = tiktok;

    listEl.innerHTML = dramas.map(function (d, i) { return cardHtml(d, i, cfg); }).join("");

    listEl.addEventListener("click", function (ev) {
      var copyBtn = ev.target.closest ? ev.target.closest(".copy-btn") : null;
      if (copyBtn) {
        var code = copyBtn.getAttribute("data-copy") || "";
        var id = copyBtn.getAttribute("data-id") || "";
        var done = function () {
          copyBtn.textContent = "Copied";
          copyBtn.classList.add("copied");
          setTimeout(function () { copyBtn.textContent = "Copy"; copyBtn.classList.remove("copied"); }, 1600);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(code).then(done).catch(function () {});
        } else {
          var ta = document.createElement("textarea");
          ta.value = code; ta.setAttribute("readonly", "");
          ta.style.position = "fixed"; ta.style.opacity = "0";
          document.body.appendChild(ta); ta.select();
          try { document.execCommand("copy"); done(); } catch (e) {}
          document.body.removeChild(ta);
        }
        track(cfg, "copy-" + id);
        return;
      }
      var out = ev.target.closest ? ev.target.closest(".cta") : null;
      if (out) {
        track(cfg, "click-" + (out.getAttribute("data-out") || "unknown"));
      }
    });

    track(cfg, "view-home");
  }

  fetch("config.json", { cache: "no-store" })
    .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
    .then(render)
    .catch(function () {
      listEl.innerHTML = '<p class="loading error">Could not load today\u2019s episodes. Please refresh, or follow <a href="https://www.tiktok.com/@suqi.chen">@suqi.chen on TikTok</a>.</p>';
    });
})();
