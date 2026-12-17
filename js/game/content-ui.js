/* Content depth polish: simple settings, help, chapter rewards, clarity bars */
(function(){
function el(id){return document.getElementById(id);}
function row(label,btnId,txt){return '<div class="setRow"><span>'+label+'</span><button id="'+btnId+'">'+txt+'</button></div>';}
function openHelp(){
  showModal("<h2>❓ How to Play</h2>"+
  "<div class='helpGrid'>"+
  "<div>⚔️<b>ATTACK</b><small>Story, Find Match or Practice. Win stars + loot.</small></div>"+
  "<div>🔨<b>BUILD</b><small>Defenses first, storages inside walls.</small></div>"+
  "<div>🪖<b>ARMY</b><small>Train troops, spells, heroes before raids.</small></div>"+
  "<div>✋<b>EDIT</b><small>Drag buildings. Walls paint by dragging.</small></div>"+
  "<div>👆<b>Move</b><small>Hold a building, drag, release on green.</small></div>"+
  "<div>🎯<b>Win</b><small>50% = 1★ · Core down = 2★ · 100% = 3★</small></div>"+
  "</div><p class='sub'>Spam loses. Tank first, damage behind, spells on time.</p>"+
  '<button class="ghostBtn" id="helpClose">Close</button>');
  el("helpClose").addEventListener("click",function(){hideModal();SFX.tap();});
}
function openSimpleSettings(){
  var pf=(typeof perfSnapshot==="function")?perfSnapshot():{fps:"-",frameMs:"-",drawCalls:"-"};
  showModal("<h2>⚙️ Settings</h2><p class='sub'>"+escHtml(S.villageName||"Aoi Kingdom")+"</p>"+
  row("🔊 Sound","cMute",muted?"OFF":"ON")+
  row("🎵 Music","cMusic",musicMuted?"OFF":"ON")+
  row("🎤 Voice","cVoice",voiceMuted?"OFF":"ON")+
  row("✨ Quality","cQuality",qualityMode.toUpperCase())+
  row("🌙 Theme","cTheme",themeMode.toUpperCase())+
  "<p class='sub' id='cPerf'>FPS "+pf.fps+" · "+pf.frameMs+" ms · "+pf.drawCalls+" draw calls</p>"+
  row("❓ How to Play","cHelp","Open")+
  row("🏆 Quests","cQuest","Open")+
  row("📅 League & Daily","cLeague","Open")+
  '<div class="setRow"><span>New game</span><button class="danger" id="cReset">Reset</button></div>'+
  '<button class="ghostBtn" id="cClose">Close</button>');
  function tog(id,get,set,after){el(id).addEventListener("click",function(){set(!get());this.textContent=get()?"OFF":"ON";saveGame();if(after)after();SFX.tap();});}
  tog("cMute",function(){return muted;},function(v){muted=v;});
  tog("cMusic",function(){return musicMuted;},function(v){musicMuted=v;},function(){updateMusicTrack();if(!musicMuted){audio();startMusic();}});
  tog("cVoice",function(){return voiceMuted;},function(v){voiceMuted=v;},function(){if(!voiceMuted){audio();playVoice("welcome",true);}});
  el("cQuality").addEventListener("click",function(){qualityMode=qualityMode==="auto"?"high":qualityMode==="high"?"low":"auto";qualityStep=0;applyQuality();this.textContent=qualityMode.toUpperCase();saveGame();SFX.tap();});
  el("cTheme").addEventListener("click",function(){cycleTheme();this.textContent=themeMode.toUpperCase();});
  el("cHelp").addEventListener("click",openHelp);
  el("cQuest").addEventListener("click",openAchievements);
  el("cLeague").addEventListener("click",openLeagueDaily);
  var armed=false;el("cReset").addEventListener("click",function(){if(!armed){armed=true;this.textContent="Sure? Tap again";SFX.error();return;}hideModal();resetGame();});
  el("cClose").addEventListener("click",function(){hideModal();SFX.tap();});
  SFX.tap();
}
var sb=el("settingsBtn");
if(sb&&sb.parentNode){var clone=sb.cloneNode(true);sb.parentNode.replaceChild(clone,sb);clone.addEventListener("click",openSimpleSettings);}
/* chapter rewards + boss feel + clarity decoration */
function chapterStars(ci){var n=0;for(var j=ci*10;j<ci*10+10;j++)n+=S.campaignStars[j]||0;return n;}
function decorate(){
  var m=el("modal");if(!m||m.dataset.contentDecor===m.innerHTML.length+"")return;
  var txt=m.textContent||"";
  var hEl=m.querySelector("h2"),htxt=hEl?hEl.textContent:"";
  if(htxt.indexOf("Story Campaign")>=0&&!el("chapterRewards")){
    if(!S.chapterRewards)S.chapterRewards={};
    var div=document.createElement("div");div.id="chapterRewards";div.className="chapterRewards";
    var html="<b>Chapter rewards</b>";
    [0,1,2].forEach(function(ci){var st=chapterStars(ci),key="ch"+ci;
      [15,30].forEach(function(need){var k=key+"_"+need,amt=need===15?30:80;
        html+="<div class='setRow'><span>Chapter "+(ci+1)+" · "+need+"★ · "+st+"/30</span>"+
        (S.chapterRewards[k]?"<button disabled>✔ Claimed</button>":
         st>=need?"<button data-chreward='"+k+"' data-amt='"+amt+"'>Claim "+amt+" 💎</button>":
         "<button disabled>"+need+"★ needed</button>")+"</div>";});});
    div.innerHTML=html;
    var h=m.querySelector("h2");if(h&&h.nextSibling)m.insertBefore(div,h.nextSibling);else m.appendChild(div);
    div.querySelectorAll("[data-chreward]").forEach(function(b){b.addEventListener("click",function(){
      var k=b.getAttribute("data-chreward");if(S.chapterRewards[k])return;
      S.chapterRewards[k]=1;gain("gems",parseInt(b.getAttribute("data-amt"),10));saveGame();refreshHUD();
      flashToast("🎁 Chapter reward claimed!");SFX.dailyClaim();openStoryMap();});});
    m.querySelectorAll("[data-story]").forEach(function(b){var i=parseInt(b.getAttribute("data-story"),10);
      if(i===9||i===19||i===29){b.textContent="👑 BOSS";b.classList.add("bossBtn");
        var info=b.parentNode?b.parentNode.querySelector(".info b"):null;if(info&&info.textContent.indexOf("BOSS")<0)info.textContent+=" 👑 BOSS";}});
  }
  if(/League|Daily Challenges/.test(htxt)&&!el("leagueProgress")&&typeof LEAGUES!=="undefined"){
    var idx=leagueIndex(S.trophies),lg=LEAGUES[idx],next=LEAGUES[idx+1];
    var pct=next?Math.min(100,Math.round((S.trophies-lg.min)/Math.max(1,next.min-lg.min)*100)):100;
    var d=document.createElement("div");d.id="leagueProgress";
    d.innerHTML="<div class='progBar'><i style='width:"+pct+"%'></i></div><p class='sub'>"+
      (next?fmt(next.min-S.trophies)+" trophies to "+next.name+" · daily quests below reset tomorrow":"Top league reached")+"</p>";
    var h2=m.querySelector("h2");if(h2&&h2.nextSibling)m.insertBefore(d,h2.nextSibling);
  }
  if(/Guild War|Practice Guild/.test(htxt)&&!el("warScoreBig")&&S.guildWar){
    var w=S.guildWar,d2=document.createElement("div");d2.id="warScoreBig";d2.className="warScoreBig";
    d2.innerHTML="<span>You <b>"+w.you+"★</b></span><span>vs</span><span>"+escHtml(w.rival||"Rival")+" <b>"+w.them+"★</b></span><small>"+w.left+" attacks left · win = +40 🏅</small>";
    var hh=m.querySelector("h2");if(hh&&hh.nextSibling)m.insertBefore(d2,hh.nextSibling);
  }
  /* MORE builder/capital clarity */
  m.querySelectorAll("button").forEach(function(b){
    if(b.classList&&b.classList.contains("moreLocked"))return; /* keep 🔒 unlock label */
    if(/Builder/.test(b.textContent)&&b.textContent.indexOf("second village")<0&&b.id.indexOf("more")===0)
      b.innerHTML=b.innerHTML.replace(/<small>.*?<\/small>/,"")+"<small>second village · versus</small>";
    if(/Capital/.test(b.textContent)&&b.textContent.indexOf("guild city")<0&&b.id.indexOf("more")===0)
      b.innerHTML=b.innerHTML.replace(/<small>.*?<\/small>/,"")+"<small>guild city · raid medals</small>";
  });
  m.dataset.contentDecor=m.innerHTML.length+"";
}
new MutationObserver(function(){try{decorate();}catch(e){}}).observe(document.body,{childList:true,subtree:true});
window.AoiContent={openHelp:openHelp,openSettings:openSimpleSettings,chapterStars:chapterStars};
})();
