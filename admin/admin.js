(() => {
  const base=Array.isArray(window.SCAM_ARTICLES)?window.SCAM_ARTICLES:[];
  const key="scam-alert-editorial-drafts-v1";
  let articles=JSON.parse(JSON.stringify(base));
  try{const saved=localStorage.getItem(key);if(saved){const parsed=JSON.parse(saved);if(Array.isArray(parsed)&&parsed.length===base.length)articles=parsed;}}catch(e){}
  const $=id=>document.getElementById(id);
  const select=$("article-select"),likes=$("likes-input"),author=$("comment-author"),visible=$("comment-visible"),comment=$("comment-text"),list=$("comment-list"),status=$("admin-status");
  let editingIndex=-1;
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function current(){return articles[Number(select.value)||0];}
  function persist(){try{localStorage.setItem(key,JSON.stringify(articles));status.textContent="Saved in this browser only. Nothing has been published."; }catch(e){status.textContent="Could not save local draft in this browser.";}}
  function renderList(){
    const a=current();list.innerHTML="";
    (a.comments||[]).forEach((c,i)=>{
      const row=document.createElement("div");row.className="admin-comment";
      row.innerHTML='<input aria-label="Comment author" value="'+esc(c.author||"")+'" data-author="'+i+'"><input aria-label="Comment text" value="'+esc(c.text||"")+'" data-text="'+i+'"><button type="button" data-remove="'+i+'">Delete</button>';
      list.appendChild(row);
      const vis=document.createElement("label");vis.className="admin-help";vis.innerHTML='<input type="checkbox" data-visible="'+i+'" '+(c.published?'checked':'')+'> Published';list.appendChild(vis);
    });
  }
  function load(){const a=current();likes.value=Number(a.likes)||0;renderList();author.value="";comment.value="";editingIndex=-1;}
  base.forEach((a,i)=>{const o=document.createElement("option");o.value=i;o.textContent=a.title;select.appendChild(o);});
  select.addEventListener("change",load);
  $("save-article").addEventListener("click",()=>{current().likes=Math.max(0,Math.min(100000000,Number(likes.value)||0));persist();});
  $("add-comment").addEventListener("click",()=>{const text=comment.value.trim();if(!text){status.textContent="Write a comment first.";return;}current().comments=current().comments||[];current().comments.push({author:author.value.trim()||"Scam Alert Editorial Team",text,published:visible.value==="true"});author.value="";comment.value="";renderList();persist();});
  $("clear-comment").addEventListener("click",()=>{author.value="";comment.value="";});
  list.addEventListener("input",e=>{const i=Number(e.target.dataset.author??e.target.dataset.text);if(!Number.isInteger(i))return;const a=current();if(e.target.dataset.author!==undefined)a.comments[i].author=e.target.value;if(e.target.dataset.text!==undefined)a.comments[i].text=e.target.value;persist();});
  list.addEventListener("change",e=>{if(e.target.dataset.visible!==undefined){current().comments[Number(e.target.dataset.visible)].published=e.target.checked;persist();}});
  list.addEventListener("click",e=>{if(e.target.dataset.remove!==undefined){current().comments.splice(Number(e.target.dataset.remove),1);renderList();persist();}});
  $("export-data").addEventListener("click",()=>{const source="/* Scam Alert article data — exported from the editorial workspace. */\nwindow.SCAM_ARTICLES = "+JSON.stringify(articles,null,2)+";\n";const blob=new Blob([source],{type:"text/javascript;charset=utf-8"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="articles.js";a.click();URL.revokeObjectURL(url);status.textContent="Export created. Review and commit the downloaded articles.js file to publish.";});
  $("reset-drafts").addEventListener("click",()=>{if(!confirm("Discard all local edits and reload the committed article data?"))return;localStorage.removeItem(key);articles=JSON.parse(JSON.stringify(base));load();status.textContent="Local drafts discarded.";});
  load();
})();