(() => { const g=document.createElement("section");g.style.cssText="position:fixed;inset:0;z-index:99999;background:#080303;display:grid;place-items:center;padding:24px";g.innerHTML='<form id="editor-password-form" style="width:min(420px,100%);border:1px solid rgba(255,91,26,.5);background:#100504;padding:28px;color:#f4f1ed"><div style="color:#ff8a2a;font-size:11px;letter-spacing:.16em">SCAM ALERT · EDITOR ACCESS</div><h1>Editorial workspace</h1><label style="display:grid;gap:8px">Password<input id="editor-password" type="password" autocomplete="current-password" style="padding:13px;background:#080303;border:1px solid #71351f;color:white"></label><button type="submit" style="margin-top:14px;padding:12px 18px;background:#ff5b1a;border:0;font-weight:800">Open editor</button><p id="editor-password-error" role="alert" style="color:#ff9b5d"></p></form>';document.body.prepend(g);document.getElementById("editor-password-form").addEventListener("submit",e=>{e.preventDefault();if(document.getElementById("editor-password").value==="edit")g.remove();else document.getElementById("editor-password-error").textContent="Incorrect password. Try again.";});})();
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
  const fields = ["title","slug","date","date-iso","risk","company","domain","image","image-alt","href","keywords","description"];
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
    $("article-image-alt").value = article.imageAlt || "";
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
    article.imageAlt = $("article-image-alt").value.trim();
    article.href = $("article-href").value.trim();
    article.keywords = $("article-keywords").value.split(",").map(word => word.trim()).filter(Boolean);
    article.description = $("article-description").value.trim();
    refreshSelect(Number(select.value));
    persist("Investigation details saved in this browser. Export articles.js to prepare the changes for the website.");
  });
  $("new-article").addEventListener("click", () => {
    const slug = "new-investigation-" + new Date().toISOString().slice(0,10);
    if (articles.some(item => item.slug === slug)) { setStatus("A draft for today already exists. Select it from the list."); return; }
    articles.unshift({slug,title:"Untitled investigation",date:"",dateISO:new Date().toISOString().slice(0,10),risk:0,href:"blog/" + slug + ".html",image:"",imageAlt:"",description:"",company:"",domain:"",keywords:[],likes:0,comments:[],status:"draft"});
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
    const imageHtml = image ? '<figure class="article-image"><img src="../' + esc(image.replace(/^\/+/, "")) + '" alt="' + esc(article.imageAlt || article.title || "Investigation image") + '"><figcaption class="caption">Image supplied for this investigation.</figcaption></figure>' : "";
    const body = storyText(story.content || "");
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
      '<section class="article-social" id="article-social"><h2>Reader discussion</h2></section></article></main>' +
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

  const hiddenKey="scam-alert-hidden-editor-v1";
  const defaults=[
  {slug:"delivery-fee",title:"Fake Delivery Fee Scam: The €1.99 Rescheduling Trap",date:"Oct 1, 2026",dateISO:"2026-10-01",risk:91,image:"assets/hidden-delivery-fee-demo.png",imageAlt:"Fictional delivery notice showing a small rescheduling fee and parcel tracking details",description:"A fictional delivery notice uses a tiny rescheduling fee, a short deadline and a polished tracking interface to push visitors toward a payment page.",story:"## A small fee can make a suspicious request feel harmless\nThe fictional notice asks for only €1.99 to reschedule a delivery. The amount is intentionally small: it lowers the visitor’s resistance while the message creates a much larger sense of urgency around the parcel.\n\n## The link matters more than the price\nA real delivery problem should be verifiable through the courier’s official website or app. We would inspect the destination domain, the redirect chain and the payment processor before entering any information.\n\n## What makes the flow suspicious\nThe combination of an unexpected delivery message, a deadline and a payment request supplied through the message is more important than the polished design. A familiar tracking layout is not proof that the sender is legitimate."},
  {slug:"job-verification",title:"Fake Job Verification Scam: The Final Interview Fee",date:"Sep 24, 2026",dateISO:"2026-09-24",risk:86,image:"assets/hidden-job-verification-demo.png",imageAlt:"Fictional recruitment portal displaying a job verification payment request",description:"A fictional recruitment portal claims an applicant has passed screening, then introduces a small verification fee before the final interview.",story:"## The offer is designed to feel almost complete\nThe fictional portal tells the applicant that screening is already approved. The final step is presented as a routine identity or processing check, making the payment request appear administrative rather than suspicious.\n\n## A legitimate hiring process should not depend on a surprise payment\nWe would verify the employer independently, check the recruiter’s domain and compare the role with the company’s official careers page. Any unexpected fee should be treated as a major warning sign.\n\n## Pressure increases after the visitor has invested time\nThe strongest manipulation is psychological: after submitting an application and receiving apparent approval, the visitor may feel motivated to complete the last step. That sunk-cost feeling should never replace independent verification."},
  {slug:"parking-qr",title:"Fake Parking QR Scam: The Payment Code Trap",date:"Sep 16, 2026",dateISO:"2026-09-16",risk:93,image:"assets/hidden-parking-qr-demo.png",imageAlt:"Fictional parking notice with a QR code for an online payment page",description:"A fictional parking notice uses a QR code to send drivers to a payment page that looks official but is controlled by an unverified destination.",story:"## A QR code hides the destination until after the scan\nThe fictional sign gives the driver very little context before the scan. Once the QR code is opened, the visitor may see a polished payment page without realizing which domain they reached.\n\n## The safest check is the destination domain\nBefore paying, verify the parking operator independently and inspect the domain shown after scanning. If the payment page is unrelated to the operator or uses an unexpected domain, stop.\n\n## Convenience is part of the manipulation\nParking scams work because drivers are often standing outside, in a hurry and focused on avoiding a ticket. The safest approach is to use the official parking app, machine or website rather than trusting an isolated QR code."}
  ];
  let hidden=defaults;try{const x=localStorage.getItem(hiddenKey);if(x){const p=JSON.parse(x);if(Array.isArray(p))hidden=p;}}catch(e){}
  const hs=$("hidden-select"), hstatus=$("hidden-status");let hi=0;const hg=id=>$("hidden-"+id), hc=()=>hidden[hi];
  const hx=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const hsave=m=>{try{localStorage.setItem(hiddenKey,JSON.stringify(hidden));hstatus.textContent=m||"Saved in this browser only.";}catch(e){hstatus.textContent="Could not save locally. Export your work.";}}
  function hrefresh(){hs.innerHTML="";hidden.forEach((a,i)=>{const o=document.createElement("option");o.value=i;o.textContent=a.title||a.slug||"Untitled";hs.appendChild(o)});if(hidden.length){hi=Math.min(hi,hidden.length-1);hs.value=String(hi)}else hi=-1;}
  function hload(){const a=hc();["title","slug","date","date-iso","risk","image","image-alt","description","story"].forEach(k=>hg(k).value=a?(a[k==="date-iso"?"dateISO":k==="image-alt"?"imageAlt":k]??""):"");}
  function hread(){return {title:hg("title").value.trim(),slug:hg("slug").value.trim().toLowerCase(),date:hg("date").value.trim(),dateISO:hg("date-iso").value,risk:Math.max(0,Math.min(100,Number(hg("risk").value)||0)),image:hg("image").value.trim(),imageAlt:hg("image-alt").value.trim(),description:hg("description").value.trim(),story:hg("story").value.trim()};}
  function hvalid(a){if(!a.slug||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(a.slug)){hstatus.textContent="Use lowercase letters, numbers and hyphens for the slug.";return false}if(hidden.some((x,i)=>i!==hi&&x.slug===a.slug)){hstatus.textContent="That slug is already in use.";return false}if(!a.title||!a.description||!a.story){hstatus.textContent="Add a headline, summary and full article.";return false}return true}
  function hbody(s){return String(s||"").split(/\n\s*\n/).map(p=>p.trim()).filter(Boolean).map(p=>/^##\s+/.test(p)?"<h2>"+hx(p.replace(/^##\s+/,""))+"</h2>":"<p>"+hx(p).replace(/\n/g,"<br>")+"</p>").join("")}
  function hpage(a){const risk=a.risk;const img=a.image?'<figure class="article-image"><img src="../'+hx(a.image.replace(/^\/+/, ""))+'" alt="'+hx(a.imageAlt||a.title||"Special report image")+'"></figure>':"";return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+hx(a.title)+' | Scam Alert</title><meta name="description" content="'+hx(a.description)+'"><meta name="robots" content="noindex,follow"><link rel="stylesheet" href="../style.css"></head><body class="article-page"><header class="site-header" style="position:relative"><div class="container nav-wrap"><a class="brand" href="../index.html"><span class="brand-shield">⌬</span><span>SCAM <em>ALERT</em></span></a><nav class="nav"><a href="../index.html">Home</a><a href="../blog.html">Blog</a></nav></div></header><main><article class="article-shell"><div class="article-kicker">SPECIAL REPORT <i></i></div><div class="article-date">'+hx(a.date||a.dateISO)+'</div><h1>'+hx(a.title)+'</h1><p class="article-deck">'+hx(a.description)+'</p><div class="case-note"><strong style="color:#ff6a20">EDITORIAL NOTE</strong><br>Review all claims and evidence for accuracy and fairness before publication.</div>'+img+'<div class="article-body">'+hbody(a.story)+'</div><section class="score-box"><div class="article-kicker">WEBSITE RISK SCORE <i></i></div><div class="score-summary"><div class="score-label">EDITORIAL RISK ASSESSMENT</div><div class="score-percent"><strong class="score-value">'+risk+'</strong><small>%</small></div></div><div class="score-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+risk+'" data-score="'+risk+'"><span class="score-fill"></span></div><p class="score-note">Manual editorial assessment. This special report is not listed on the public Blog page.</p></section></article></main><footer class="site-footer"><div class="container footer-bottom"><a href="index.html">← Special reports</a><span>Scam Alert</span><a href="../privacy.html">Privacy</a></div></footer><script src="../script.js"></script></body></html>';}
  function hdownload(name,data){const u=URL.createObjectURL(new Blob([data],{type:"text/html;charset=utf-8"}));const a=document.createElement("a");a.href=u;a.download=name;a.click();URL.revokeObjectURL(u);}
  function hindex(){const cards=hidden.map(a=>'<a class="report-card" href="'+hx(a.slug)+'.html"><div class="report-image">'+(a.image?'<img src="../'+hx(a.image.replace(/^\/+/, ""))+'" alt="'+hx(a.imageAlt||a.title||"Special report image")+'" loading="lazy">':"")+'<span class="report-image-tag">SPECIAL REPORT</span></div><div class="report-body"><h3>'+hx(a.title)+'</h3><time datetime="'+hx(a.dateISO)+'">'+hx(a.date||a.dateISO)+'</time><div class="risk-line"><i></i> Risk '+a.risk+'% <b>→</b></div></div></a>').join("");return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Special Reports | Scam Alert</title><meta name="robots" content="noindex,follow"><link rel="stylesheet" href="../style.css"></head><body><header class="site-header" style="position:relative"><div class="container nav-wrap"><a class="brand" href="../index.html"><span class="brand-shield">⌬</span><span>SCAM <em>ALERT</em></span></a><nav class="nav"><a href="../index.html">Home</a><a href="../blog.html">Blog</a><a href="../contact.html">Contact</a></nav></div></header><main><section class="reports" style="padding-top:90px"><div class="container"><div class="section-heading"><div><div class="eyebrow">SPECIAL REPORTS <i></i></div><h1>Additional <span>Investigations</span></h1></div></div><p style="color:#8f8582">Additional case studies. These reports are not listed on the public Blog page.</p><div class="report-grid">'+cards+'</div></div></section></main><footer class="site-footer"><div class="container footer-bottom"><a href="../blog.html">← Back to Blog</a><span>© 2026 Scam Alert.</span></div></footer></body></html>';}
  hs.addEventListener("change",()=>{hi=Number(hs.value);hload()});
  $("hidden-new").addEventListener("click",()=>{hidden.push({slug:"new-special-report",title:"New special report",date:"",dateISO:"",risk:0,image:"",imageAlt:"",description:"",story:""});hi=hidden.length-1;hrefresh();hload();hstatus.textContent="New hidden article started."});
  $("hidden-save").addEventListener("click",()=>{const a=hread();if(!hvalid(a))return;if(hi<0){hidden.push(a);hi=hidden.length-1}else hidden[hi]=a;hrefresh();hsave("Hidden article saved locally. Export the article page and Hidden index when ready.")});
  $("hidden-delete").addEventListener("click",()=>{if(hi<0||!confirm("Remove this article from the Hidden listing? Its existing HTML file will not be deleted."))return;hidden.splice(hi,1);hi=Math.min(hi,hidden.length-1);hrefresh();hload();hsave("Removed from the local Hidden listing. Existing HTML file remains unchanged.")});
  $("hidden-export-page").addEventListener("click",()=>{const a=hread();if(!hvalid(a))return;hdownload(a.slug+".html",hpage(a));hstatus.textContent="Article exported. Place it in the hidden/ folder."});
  $("hidden-export-index").addEventListener("click",()=>{if(hi>=0){const a=hread();if(hvalid(a))hidden[hi]=a;}hdownload("index.html",hindex());hsave("Hidden index exported. Replace hidden/index.html in the repository.")});
  hrefresh();hload();

})();