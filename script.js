/* Persistent site theme preference */
(() => {
 const key="scam-alert-theme";let initial="dark";try{initial=localStorage.getItem(key)||"dark"}catch(e){}
 const apply=theme=>{const next=theme==="light"?"light":"dark";document.documentElement.dataset.theme=next;document.querySelectorAll(".theme-toggle").forEach(button=>{button.setAttribute("aria-pressed",String(next==="light"));button.setAttribute("aria-label",next==="light"?"Switch to dark mode":"Switch to light mode");const label=button.querySelector(".theme-label");if(label)label.textContent=next==="light"?"Light":"Dark";const icon=button.querySelector(".theme-icon");if(icon)icon.textContent=next==="light"?"☀":"☾";});};
 apply(initial);document.addEventListener("DOMContentLoaded",()=>{const nav=document.querySelector(".nav-wrap");if(!nav||nav.querySelector(".theme-toggle"))return;const button=document.createElement("button");button.type="button";button.className="theme-toggle";button.innerHTML='<span class="theme-icon" aria-hidden="true">☾</span><span class="theme-label">Dark</span>';button.addEventListener("click",()=>{const next=document.documentElement.dataset.theme==="light"?"dark":"light";apply(next);try{localStorage.setItem(key,next)}catch(e){}});nav.appendChild(button);apply(document.documentElement.dataset.theme);});
})();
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
      // Reader notes are saved only in this browser. Nothing is transmitted.
  const articleShell=document.querySelector(".article-shell");
  if(articleShell){
    let readerBox=document.querySelector("#reader-local-comments");
    if(!readerBox){
      readerBox=document.createElement("section"); readerBox.id="reader-local-comments"; readerBox.className="article-social";
      readerBox.innerHTML = '<h2>Leave a comment</h2><form id="reader-local-comment-form"><label style="display:grid;gap:7px;margin:12px 0">Your name (optional)<input id="reader-local-name" maxlength="60" autocomplete="name" style="width:100%;padding:12px;background:#080303;border:1px solid rgba(255,91,26,.3);color:#f4f1ed"></label><label style="display:grid;gap:7px;margin:12px 0">Your comment<textarea id="reader-local-text" maxlength="2000" required style="width:100%;min-height:120px;padding:12px;background:#080303;border:1px solid rgba(255,91,26,.3);color:#f4f1ed"></textarea></label><button type="submit" style="border:1px solid #ff5b1a;background:#ff5b1a;color:#180302;padding:12px 17px;font-weight:800;cursor:pointer">SAVE</button><p id="reader-local-message" class="social-note" role="status" aria-live="polite"></p></form><div id="reader-local-list"></div>';
      articleShell.append(readerBox);
    }
    const commentKey="scam-alert-reader-comments:"+location.pathname;
    const readLocal=()=>{try{const data=JSON.parse(localStorage.getItem(commentKey)||"[]");return Array.isArray(data)?data:[]}catch(e){return[]}};
    const renderLocal=()=>{const list=document.querySelector("#reader-local-list");if(!list)return;const items=readLocal();list.innerHTML=items.length?items.map((item,index)=>'<article class="editorial-comment"><strong>'+escapeHtml(item.name||"Reader")+'</strong><p>'+escapeHtml(item.text)+'</p><button type="button" data-local-remove="'+index+'" class="admin-button secondary" style="margin-top:6px;padding:7px 10px">Delete my note</button></article>').join(""):'';};
    document.querySelector("#reader-local-comment-form")?.addEventListener("submit",event=>{event.preventDefault();const text=document.querySelector("#reader-local-text").value.trim();if(!text)return;const items=readLocal();items.push({name:document.querySelector("#reader-local-name").value.trim(),text,createdAt:new Date().toISOString()});try{localStorage.setItem(commentKey,JSON.stringify(items));document.querySelector("#reader-local-text").value="";document.querySelector("#reader-local-message").textContent="Saved on this device only. It has not been sent or published.";renderLocal();}catch(error){document.querySelector("#reader-local-message").textContent="Could not save in this browser. Nothing was sent online.";}});
    document.querySelector("#reader-local-list")?.addEventListener("click",event=>{const button=event.target.closest("[data-local-remove]");if(!button)return;const items=readLocal();items.splice(Number(button.dataset.localRemove),1);try{localStorage.setItem(commentKey,JSON.stringify(items));renderLocal();}catch(error){}});
    renderLocal();
  }

  // Hidden articles share the same local-only reader discussion and review tools.
  if (location.pathname.includes("/hidden/") && document.querySelector(".article-shell")) {
    const shell=document.querySelector(".article-shell");
    const scoreBox=shell.querySelector(".score-box");
    let discussion=shell.querySelector("#article-social");
    if(!discussion){
      discussion=document.createElement("section");
      discussion.id="article-social";
      discussion.className="article-social";
      discussion.innerHTML="<h2>Reader discussion</h2><p class='social-count'>Share a rating and your thoughts on this special report.</p>";
      if(scoreBox)scoreBox.before(discussion);else shell.append(discussion);
    }
    let readerBox=shell.querySelector("#reader-local-comments");
    if(!readerBox){
      readerBox=document.createElement("section");
      readerBox.id="reader-local-comments";
      readerBox.className="article-social";
      readerBox.innerHTML='<h2>Leave a comment</h2><form id="reader-local-comment-form"><label class="reader-field">Your name (optional)<input id="reader-local-name" maxlength="60" autocomplete="name"></label><label class="reader-field">Your rating<select id="reader-local-rating"><option value="5">★★★★★ — Excellent</option><option value="4">★★★★☆ — Very good</option><option value="3">★★★☆☆ — Good</option><option value="2">★★☆☆☆ — Fair</option><option value="1">★☆☆☆☆ — Poor</option></select></label><label class="reader-field">Your review or comment<textarea id="reader-local-text" maxlength="2000" required></textarea></label><button type="submit" class="reader-save">SAVE REVIEW</button><p id="reader-local-message" class="social-note" role="status" aria-live="polite"></p></form><div id="reader-local-list"></div>';
      shell.append(readerBox);
    }
    const commentKey="scam-alert-reader-comments:"+location.pathname;
    const readLocal=()=>{try{const data=JSON.parse(localStorage.getItem(commentKey)||"[]");return Array.isArray(data)?data:[]}catch(e){return[]}};
    const renderLocal=()=>{
      const list=readerBox.querySelector("#reader-local-list");if(!list)return;
      const items=readLocal();
      list.innerHTML=items.length?items.map((item,index)=>'<article class="editorial-comment"><strong>'+escapeHtml(item.name||"Reader")+'</strong><div class="reader-stars" aria-label="'+Number(item.rating||5)+' out of 5 stars">'+("★".repeat(Math.max(1,Math.min(5,Number(item.rating)||5))))+("☆".repeat(5-Math.max(1,Math.min(5,Number(item.rating)||5))))+'</div><p>'+escapeHtml(item.text)+'</p><button type="button" data-local-remove="'+index+'" class="reader-delete">Delete my review</button></article>').join(""):'<p class="social-note">No reader reviews have been saved on this device yet.</p>';
    };
    readerBox.querySelector("#reader-local-comment-form")?.addEventListener("submit",event=>{
      event.preventDefault();
      const text=readerBox.querySelector("#reader-local-text").value.trim();if(!text)return;
      const items=readLocal();
      items.push({name:readerBox.querySelector("#reader-local-name").value.trim(),rating:Number(readerBox.querySelector("#reader-local-rating").value)||5,text,createdAt:new Date().toISOString()});
      try{localStorage.setItem(commentKey,JSON.stringify(items));readerBox.querySelector("#reader-local-text").value="";readerBox.querySelector("#reader-local-message").textContent="Saved on this device only. It has not been sent or published.";renderLocal();}
      catch(error){readerBox.querySelector("#reader-local-message").textContent="Could not save in this browser. Nothing was sent online.";}
    });
    readerBox.querySelector("#reader-local-list")?.addEventListener("click",event=>{
      const button=event.target.closest("[data-local-remove]");if(!button)return;
      const items=readLocal();items.splice(Number(button.dataset.localRemove),1);
      try{localStorage.setItem(commentKey,JSON.stringify(items));renderLocal();}catch(error){}
    });
    renderLocal();
  }


  if (location.pathname.includes("/hidden/") && document.querySelector(".article-shell")) {
    const shell=document.querySelector(".article-shell");
    const score=shell.querySelector(".score-box");
    let discussion=shell.querySelector("#article-social");
    if(!discussion){
      discussion=document.createElement("section");
      discussion.id="article-social";
      discussion.className="article-social";
      discussion.innerHTML="<h2>Reader discussion</h2><p class='social-count'>Share your rating and thoughts on this special report.</p>";
      if(score)score.before(discussion);else shell.append(discussion);
    }
    const box=document.createElement("section");
    box.id="reader-local-comments";
    box.className="article-social";
    box.innerHTML='<h2>Leave a comment</h2><form id="reader-local-comment-form"><label class="reader-field">Your name (optional)<input id="reader-local-name" maxlength="60"></label><label class="reader-field">Your rating<select id="reader-local-rating"><option value="5">5 stars</option><option value="4">4 stars</option><option value="3">3 stars</option><option value="2">2 stars</option><option value="1">1 star</option></select></label><label class="reader-field">Your review or comment<textarea id="reader-local-text" maxlength="2000" required></textarea></label><button class="reader-save" type="submit">SAVE REVIEW</button><p id="reader-local-message" class="social-note" role="status"></p></form><div id="reader-local-list"></div>';
    shell.append(box);
    const key="scam-alert-reader-comments:"+location.pathname;
    const read=()=>{try{const v=JSON.parse(localStorage.getItem(key)||"[]");return Array.isArray(v)?v:[]}catch(e){return[]}};
    const render=()=>{const list=box.querySelector("#reader-local-list");const items=read();list.innerHTML=items.length?items.map((v,i)=>'<article class="editorial-comment"><strong>'+escapeHtml(v.name||"Reader")+'</strong><div class="reader-stars">'+("★".repeat(v.rating||5))+("☆".repeat(5-(v.rating||5)))+'</div><p>'+escapeHtml(v.text)+'</p><button type="button" data-remove-review="'+i+'" class="reader-delete">Delete my review</button></article>').join(""):'<p class="social-note">No reader reviews have been saved on this device yet.</p>';};
    box.querySelector("form").addEventListener("submit",event=>{event.preventDefault();const value=box.querySelector("#reader-local-text").value.trim();if(!value)return;const items=read();items.push({name:box.querySelector("#reader-local-name").value.trim(),rating:Number(box.querySelector("#reader-local-rating").value),text:value});try{localStorage.setItem(key,JSON.stringify(items));box.querySelector("#reader-local-text").value="";box.querySelector("#reader-local-message").textContent="Saved on this device only. It has not been sent or published.";render();}catch(e){box.querySelector("#reader-local-message").textContent="Could not save in this browser. Nothing was sent online.";}}); 
    box.querySelector("#reader-local-list").addEventListener("click",event=>{const btn=event.target.closest("[data-remove-review]");if(!btn)return;const items=read();items.splice(Number(btn.dataset.removeReview),1);try{localStorage.setItem(key,JSON.stringify(items));render();}catch(e){}});
    render();
  }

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
        social.innerHTML = "<h2>Reader discussion</h2><p class=\"social-note\">Published comments are selected by the Scam Alert editorial team.</p><p class=\"social-count\">♥ " + (Number(article.likes)||0) + " likes · " + comments.length + " published comments</p>" + (comments.length ? comments.map(c => "<article class=\"editorial-comment\"><strong>" + escapeHtml(c.author||"Scam Alert Editorial Team") + "</strong><p>" + escapeHtml(c.text||"") + "</p></article>").join("") : "<p class=\"social-note\">No editorial comments have been published yet.</p>");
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
