document.addEventListener("DOMContentLoaded", () => {
  const loader = document.querySelector(".page-loader");
  window.setTimeout(() => {
    loader?.classList.add("done");
    document.querySelectorAll(".reveal").forEach((el, index) => window.setTimeout(() => el.classList.add("is-visible"), 90 + index * 55));
  }, 450);

  const articles = (Array.isArray(window.SCAM_ARTICLES) ? window.SCAM_ARTICLES : []).filter(article => article.status !== "draft");
  const homeGrid = document.querySelector("#home-report-grid");
  const blogGrid = document.querySelector("#blog-report-grid");
  const search = document.querySelector("#article-search");
  const count = document.querySelector("#search-result-count");
  const empty = document.querySelector("#no-search-results");

  function renderCards(target, items) {
    if (!target) return;
    target.innerHTML = items.map(article => `
      <a class="report-card" href="${escapeHtml(article.href)}">
        <div class="report-image"><img src="${escapeHtml(article.image)}" alt="Preview screenshot for ${escapeHtml(article.title)}" loading="lazy"><span class="report-image-tag">SCAM ALERT</span></div>
        <div class="report-body"><h3>${escapeHtml(article.title)}</h3><time datetime="${escapeHtml(article.dateISO)}">${escapeHtml(article.date)}</time>
        <div class="risk-line"><i></i> Risk ${Number(article.risk)||0}% <b>→</b></div>
        <div class="article-social-summary"><span>♥ ${Number(article.likes)||0} likes</span><span>▤ ${Array.isArray(article.comments)?article.comments.filter(c=>c&&c.published).length:0} comments</span></div></div>
      </a>`).join("");
  }

  if (homeGrid) renderCards(homeGrid, articles.slice(0,3));
  if (blogGrid) {
    const runSearch = () => {
      const q = (search?.value || "").trim().toLowerCase();
      const matches = articles.filter(a => [a.title,a.company,a.domain,a.description,a.keywords,a.slug].flat().join(" ").toLowerCase().includes(q));
      renderCards(blogGrid,matches);
      if (count) count.textContent = q ? `${matches.length} investigation${matches.length===1?"":"s"} found` : `${articles.length} investigations`;
      if (empty) empty.hidden = matches.length !== 0;
    };
    search?.addEventListener("input",runSearch);
    runSearch();
  }

  const articleSlug = document.body.dataset.articleSlug;
  if (articleSlug) {
    const article = articles.find(item => item.slug === articleSlug);
    if (article) {
      document.querySelectorAll(".score-track").forEach(track => {
        track.dataset.score = article.risk;
        track.setAttribute("aria-valuenow",article.risk);
        const value=track.closest(".score-box")?.querySelector(".score-value");
        if(value)value.textContent=article.risk;
      });
      let social = document.querySelector("#article-social");
      if (!social) {
        social = document.createElement("section");
        social.id = "article-social";
        social.className = "article-social";
        const scoreBox = document.querySelector(".score-box");
        if (scoreBox) scoreBox.before(social);
        else document.querySelector(".article-shell")?.append(social);
      }
      if (social) {
        const comments=(Array.isArray(article.comments)?article.comments:[]).filter(c=>c&&c.published);
        social.innerHTML = `<h2>Reader discussion</h2><p class="social-note">Likes and comments on this version are editorially managed. Visitor submissions are not enabled.</p><p class="social-count">♥ ${Number(article.likes)||0} likes · ${comments.length} comments</p>${comments.length ? comments.map(c=>`<article class="editorial-comment"><strong>${escapeHtml(c.author||"Scam Alert Editorial Team")}</strong><p>${escapeHtml(c.text||"")}</p></article>`).join("") : "<p class='social-note'>No published comments yet.</p>"}`;
      }
    }
  }

  document.querySelectorAll(".score-track").forEach(track => {
    const score=Math.min(100,Math.max(0,Number(track.dataset.score)||0));
    const value=track.closest(".score-box")?.querySelector(".score-value");
    const fill=track.querySelector(".score-fill");
    track.setAttribute("aria-valuenow",score);
    if(value)value.textContent=score;
    if(fill)fill.style.width=`${score}%`;
  });
});

function escapeHtml(value) {
  return String(value ?? "").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#039;");
}

/* Report form hardening */
const reportForm=document.getElementById("scam-report-form");
if(reportForm){
  const reportMessage=document.getElementById("report-form-message");
  const startedAt=Date.now();
  reportForm.addEventListener("submit",async event=>{
    event.preventDefault();
    const endpoint=reportForm.getAttribute("action")||"";
    const honeypot=reportForm.querySelector('input[name="_gotcha"]');
    if(honeypot?.value||Date.now()-startedAt<2500){reportMessage.className="form-message error";reportMessage.textContent="Please take a moment to review the report before submitting.";return;}
    if(endpoint.includes("YOUR_FORM_ID")){reportMessage.className="form-message error";reportMessage.textContent="Formspree is not connected yet. Replace YOUR_FORM_ID in contact.html with your Formspree form ID.";return;}
    const button=reportForm.querySelector('button[type="submit"]');button.disabled=true;button.querySelector("span").textContent="…";
    reportMessage.className="form-message";reportMessage.textContent="Sending report…";
    try{const response=await fetch(endpoint,{method:"POST",body:new FormData(reportForm),headers:{Accept:"application/json"}});if(!response.ok)throw new Error("Submission failed");reportForm.reset();reportMessage.className="form-message success";reportMessage.textContent="REPORT RECEIVED — thank you. Your submission has been sent for review.";}
    catch(error){reportMessage.className="form-message error";reportMessage.textContent="We could not send the report. Please try again or check the Formspree endpoint.";}
    finally{button.disabled=false;button.querySelector("span").textContent="→";}
  });
}
