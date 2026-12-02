(() => {
  const base = Array.isArray(window.SCAM_ARTICLES) ? window.SCAM_ARTICLES : [];
  const storageKey = "scam-alert-editorial-drafts-v2";
  const clone = value => JSON.parse(JSON.stringify(value));
  let articles = clone(base);
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) articles = parsed;
    }
  } catch (error) {}

  const $ = id => document.getElementById(id);
  const select = $("article-select");
  const likes = $("likes-input");
  const author = $("comment-author");
  const visible = $("comment-visible");
  const comment = $("comment-text");
  const list = $("comment-list");
  const status = $("admin-status");
  const fields = ["title","slug","date","date-iso","risk","company","domain","image","href","keywords","description"];
  const esc = value => String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  const current = () => articles[Number(select.value)];
  const setStatus = message => { status.textContent = message; };
  function persist(message = "Saved in this browser only. Nothing has been published.") {
    try { localStorage.setItem(storageKey, JSON.stringify(articles)); setStatus(message); }
    catch (error) { setStatus("Could not save in this browser. Export your work before closing this page."); }
  }
  function refreshSelect(selectedIndex = Number(select.value) || 0) {
    select.innerHTML = "";
    articles.forEach((article, index) => {
      const option = document.createElement("option");
      option.value = index;
      option.textContent = (article.status === "draft" ? "DRAFT — " : "") + (article.title || article.slug || "Untitled investigation");
      select.appendChild(option);
    });
    if (articles.length) select.value = String(Math.min(selectedIndex, articles.length - 1));
  }
  function load() {
    const article = current();
    if (!article) return;
    likes.value = Number(article.likes) || 0;
    $("article-title").value = article.title || "";
    $("article-slug").value = article.slug || "";
    $("article-date").value = article.date || "";
    $("article-date-iso").value = article.dateISO || "";
    $("article-risk").value = Number(article.risk) || 0;
    $("article-status").value = article.status === "draft" ? "draft" : "published";
    $("article-company").value = article.company || "";
    $("article-domain").value = article.domain || "";
    $("article-image").value = article.image || "";
    $("article-href").value = article.href || "";
    $("article-keywords").value = Array.isArray(article.keywords) ? article.keywords.join(", ") : (article.keywords || "");
    $("article-description").value = article.description || "";
    const story = article.story || {};
    const legacyKeys = ["background","events","mechanism","warnings","evidence","sources","conclusion"];
    const legacyTitles = ["Case background","What happened","How the suspected scam works","Warning signs","Evidence reviewed","Sources and references","Conclusion"];
    const legacyText = legacyKeys.map((key, index) => story[key] ? "## " + legacyTitles[index] + "\n\n" + story[key] : "").filter(Boolean).join("\n\n");
    $("story-content").value = story.content || legacyText;
    author.value = "";
    comment.value = "";
    renderComments();
  }
  function renderComments() {
    const article = current();
    list.innerHTML = "";
    (article?.comments || []).forEach((item, index) => {
      const row = document.createElement("div");
      row.className = "admin-comment";
      row.innerHTML = '<input aria-label="Comment author" value="' + esc(item.author || "") + '" data-author="' + index + '"><input aria-label="Comment text" value="' + esc(item.text || "") + '" data-text="' + index + '"><button type="button" data-remove="' + index + '">Delete</button>';
      list.appendChild(row);
      const visibility = document.createElement("label");
      visibility.className = "admin-help";
      visibility.innerHTML = '<input type="checkbox" data-visible="' + index + '" ' + (item.published ? "checked" : "") + '> Published';
      list.appendChild(visibility);
    });
  }

  select.addEventListener("change", load);
  $("save-article").addEventListener("click", () => {
    current().likes = Math.max(0, Math.min(100000000, Number(likes.value) || 0));
    persist("Likes saved locally. Export articles.js when you are ready to prepare a site update.");
  });
  $("save-details").addEventListener("click", () => {
    const article = current();
    const slug = $("article-slug").value.trim().toLowerCase();
    if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      setStatus("Please use a URL slug with lowercase letters, numbers and hyphens only."); return;
    }
    if (articles.some((item, index) => index !== Number(select.value) && item.slug === slug)) {
      setStatus("That URL slug is already used by another investigation."); return;
    }
    article.title = $("article-title").value.trim();
    article.slug = slug;
    article.date = $("article-date").value.trim();
    article.dateISO = $("article-date-iso").value;
    article.risk = Math.max(0, Math.min(100, Number($("article-risk").value) || 0));
    article.status = $("article-status").value;
    article.company = $("article-company").value.trim();
    article.domain = $("article-domain").value.trim();
    article.image = $("article-image").value.trim();
    article.href = $("article-href").value.trim();
    article.keywords = $("article-keywords").value.split(",").map(word => word.trim()).filter(Boolean);
    article.description = $("article-description").value.trim();
    refreshSelect(Number(select.value));
    persist("Investigation details saved in this browser. Export articles.js to prepare the changes for the website.");
  });
  $("new-article").addEventListener("click", () => {
    const slug = "new-investigation-" + new Date().toISOString().slice(0,10);
    if (articles.some(item => item.slug === slug)) { setStatus("A draft for today already exists. Select it from the list."); return; }
    articles.unshift({slug,title:"Untitled investigation",date:"",dateISO:new Date().toISOString().slice(0,10),risk:0,href:"blog/" + slug + ".html",image:"",description:"",company:"",domain:"",keywords:[],likes:0,comments:[],status:"draft"});
    refreshSelect(0);
    load();
    persist("New local draft started. Add its details and prepare a separate story page before publishing.");
  });

  $("add-comment").addEventListener("click", () => {
    const text = comment.value.trim();
    if (!text) { setStatus("Write a comment first."); return; }
    current().comments = current().comments || [];
    current().comments.push({author:author.value.trim() || "Scam Alert Editorial Team",text,published:visible.value === "true"});
    author.value = ""; comment.value = ""; renderComments(); persist("Comment saved locally.");
  });
  $("clear-comment").addEventListener("click", () => { author.value = ""; comment.value = ""; });
  list.addEventListener("input", event => {
    const index = Number(event.target.dataset.author ?? event.target.dataset.text);
    if (!Number.isInteger(index) || !current().comments?.[index]) return;
    if (event.target.dataset.author !== undefined) current().comments[index].author = event.target.value;
    if (event.target.dataset.text !== undefined) current().comments[index].text = event.target.value;
    persist("Comment edit saved locally.");
  });
  list.addEventListener("change", event => {
    if (event.target.dataset.visible === undefined) return;
    const item = current().comments[Number(event.target.dataset.visible)];
    if (item) { item.published = event.target.checked; persist("Comment visibility saved locally."); }
  });
  list.addEventListener("click", event => {
    if (event.target.dataset.remove === undefined) return;
    current().comments.splice(Number(event.target.dataset.remove), 1);
    renderComments(); persist("Comment deleted from the local draft.");
  });
  $("export-data").addEventListener("click", () => {
    const source = "/* Scam Alert article data — exported from the editorial workspace. */\nwindow.SCAM_ARTICLES = " + JSON.stringify(articles, null, 2) + ";\n";
    const blob = new Blob([source], {type:"text/javascript;charset=utf-8"});
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url; anchor.download = "articles.js"; anchor.click();
    URL.revokeObjectURL(url);
    setStatus("Export created. Keep this file safe. It is not live until committed to the website repository.");
  });
  $("reset-drafts").addEventListener("click", () => {
    if (!confirm("Discard all local edits and reload the committed article data?")) return;
    localStorage.removeItem(storageKey); articles = clone(base); refreshSelect(0); load();
    setStatus("Local drafts discarded. The committed article data has been reloaded.");
  });
  function readStory() {
    const previous = current().story || {};
    return {content: $("story-content").value.trim(), strength: previous.strength || "Unassessed", riskLabel: previous.riskLabel || ""};
  }
  function storyText(value) {
    return String(value || "").split(/\n\s*\n/).map(part => part.trim()).filter(Boolean)
      .map(part => /^##\s+/.test(part) ? "<h2>" + esc(part.replace(/^##\s+/, "")) + "</h2>" : "<p>" + esc(part).replace(/\n/g, "<br>") + "</p>").join("");
  }
  function buildStoryPage(article) {
    const story = article.story || {};
    const title = esc(article.title || "Untitled investigation");
    const description = esc(article.description || "");
    const date = esc(article.date || article.dateISO || "");
    const slug = esc(article.slug || "investigation");
    const image = String(article.image || "").trim();
    const imageHtml = image ? '<figure class="article-image"><img src="../' + esc(image.replace(/^\/+/, "")) + '" alt="Investigation image"><figcaption class="caption">Image supplied for this investigation.</figcaption></figure>' : "";
    const sections = [
      ["Background", story.background], ["What happened", story.events],
      ["How the suspected scam works", story.mechanism], ["Warning signs", story.warnings],
      ["Evidence reviewed", story.evidence], ["Sources and references", story.sources],
      ["Conclusion", story.conclusion]
    ].filter(item => item[1]);
    const body = sections.map(item => "<h2>" + item[0] + "</h2>" + storyText(item[1])).join("\n");
    const score = Math.max(0, Math.min(100, Number(article.risk) || 0));
    const label = esc(story.riskLabel || "Manual editorial risk assessment");
    const strength = esc(story.strength || "Unassessed");
    return '<!doctype html>\\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<title>' + title + ' | Scam Alert</title><meta name="description" content="' + description + '">' +
      '<link rel="stylesheet" href="../style.css"></head><body class="article-page" data-article-slug="' + slug + '">' +
      '<header class="site-header" style="position:relative"><div class="container nav-wrap"><a class="brand" href="../index.html"><span class="brand-shield">⌬</span><span>SCAM <em>ALERT</em></span></a><nav class="nav"><a href="../index.html">Home</a><a class="active" href="../blog.html">Investigations</a><a href="../contact.html">Contact</a></nav></div></header>' +
      '<main><article class="article-shell"><div class="article-date">' + date + '</div><h1>' + title + '</h1><p class="article-deck">' + description + '</p>' +
      '<div class="case-note"><strong style="color:#ff6a20">EDITORIAL NOTE</strong><br>Assessment based on the evidence and sources described below. Allegations are not established facts unless independently verified. This article should be reviewed for accuracy and fairness before publication.</div>' +
      imageHtml + '<div class="article-body">' + (body || "<p>Investigation content has not yet been added.</p>") + '</div>' +
      '<section class="score-box"><div class="article-kicker">WEBSITE RISK SCORE <i></i></div><div class="score-summary"><div class="score-label">' + label + '<br>Evidence strength: ' + strength + '</div><div class="score-percent"><strong class="score-value">' + score + '</strong><small>%</small></div></div><div class="score-track" role="progressbar" aria-label="Website risk score" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + score + '" data-score="' + score + '"><span class="score-fill"></span></div><p class="score-note">This is a manual editorial assessment, not an automated scan or a legal finding.</p></section>' +
      '<section class="article-social" id="article-social"><h2>Reader discussion</h2><p class="social-note">Likes and comments are editorially managed by Scam Alert. Visitor submissions are not enabled on this static version.</p></section></article></main>' +
      '<footer class="site-footer"><div class="container footer-bottom"><a href="../blog.html">← Back to investigations</a><span>Scam Alert</span><a href="../privacy.html">Privacy</a></div></footer><script src="../articles.js"></script><script src="../script.js"></script></body></html>';
  }
  $("save-story").addEventListener("click", () => {
    current().story = readStory();
    persist("Investigation story saved in this browser. Export the article page HTML when ready.");
  });
  $("preview-story").addEventListener("click", () => {
    current().story = readStory();
    const story = current().story;
    const hasText = Boolean(story.content);
    $("story-preview").textContent = "Preview opened in a new tab. " + (hasText ? story.content.trim().split(/\s+/).length + " words in your story." : "The story box is empty.");
    const previewBlob = new Blob([buildStoryPage(current())], {type:"text/html;charset=utf-8"});
    const previewUrl = URL.createObjectURL(previewBlob);
    const previewWindow = window.open(previewUrl, "_blank");
    if (!previewWindow) $("story-preview").textContent = "Your browser blocked the preview tab. Allow pop-ups for this page and try again.";
    persist("Story content saved locally.");
  });
  $("export-story").addEventListener("click", () => {
    const article = current();
    article.story = readStory();
    const slug = String(article.slug || "").trim().toLowerCase();
    if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) { setStatus("Save a valid URL slug in Investigation details before exporting the story page."); return; }
    if (!article.title || !article.description) { setStatus("Add a headline and short summary before exporting the story page."); return; }
    if (!article.story.content) { setStatus("Add your investigation text before exporting the page."); return; }
    const html = buildStoryPage(article);
    const blob = new Blob([html], {type:"text/html;charset=utf-8"});
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url; anchor.download = slug + ".html"; anchor.click();
    URL.revokeObjectURL(url);
    persist("Article page HTML exported. Place it at " + (article.href || "blog/" + slug + ".html") + " in the repository, then review it before publishing.");
  });
  refreshSelect(0);
  load();
})();