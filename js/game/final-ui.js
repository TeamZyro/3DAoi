/* Final polish: name suggestions, layout share codes, battle-log detail, extra loading tips. */
(function(){
"use strict";
var NAME_A=["Sakura","Crystal","Moon","Storm","Petal","Golden","Sky","Star","Dragon","Lotus"];
var NAME_B=["Kingdom","Village","Isle","Realm","Garden","Peak","Harbor","Crown","Vale","Nest"];
function suggestNames(n){
  var out=[],seen={};
  while(out.length<(n||3)){
    var v=NAME_A[Math.floor(Math.random()*NAME_A.length)]+" "+
          NAME_B[Math.floor(Math.random()*NAME_B.length)];
    if(!seen[v]&&v!==S.villageName){seen[v]=1;out.push(v);}
  }
  return out;
}
/* --- village name suggestions inside profile editor --- */
var _openProfileFinal=window.openProfile;
if(typeof _openProfileFinal==="function"){
  window.openProfile=function(){
    _openProfileFinal.apply(this,arguments);
    var box=document.getElementById("proNameEdit");
    if(!box||document.getElementById("nameSuggest"))return;
    var row=document.createElement("div");
    row.id="nameSuggest";row.className="nameSuggest";
    function render(){
      row.innerHTML="<span>Ideas:</span>"+suggestNames(3).map(function(v){
        return '<button type="button" class="nameChip">'+escHtml(v)+"</button>";
      }).join("")+'<button type="button" class="nameChip dice" aria-label="More name ideas">🎲</button>';
      Array.prototype.forEach.call(row.querySelectorAll(".nameChip"),function(b){
        b.addEventListener("click",function(){
          if(b.classList.contains("dice")){render();SFX.tap();return;}
          var inp=document.getElementById("villageNameInput");
          if(inp){inp.value=b.textContent;inp.focus();}
          SFX.tap();
        });
      });
    }
    render();
    if(box.parentNode)box.parentNode.insertBefore(row,box.nextSibling);
  };
}
/* --- layout share code export / import --- */
function layoutCode(){
  var data={v:1,buildings:S.buildings.filter(function(b){return !isObstacle(b);})
    .map(function(b){return [b.type,b.x,b.z,b.level||1,DEF_MODES[b.type]?defMode(b):""];})};
  return "AOI1."+btoa(unescape(encodeURIComponent(JSON.stringify(data))));
}
function parseLayoutCode(code){
  code=String(code||"").trim();
  if(code.indexOf("AOI1.")!==0)throw new Error("Code must start with AOI1.");
  var data=JSON.parse(decodeURIComponent(escape(atob(code.slice(5)))));
  if(!data||!Array.isArray(data.buildings)||data.buildings.length>400)
    throw new Error("That code has no valid layout.");
  var buildings=[];
  data.buildings.forEach(function(r){
    if(!Array.isArray(r)||!TYPES[r[0]])return;
    var x=Math.floor(r[1]),z=Math.floor(r[2]);
    if(!(x>=0&&z>=0&&x<GRID&&z<GRID))return;
    buildings.push({type:r[0],x:x,z:z,level:Math.max(1,Math.min(10,Math.floor(r[3])||1)),
      stored:0,mode:r[4]||undefined});
  });
  if(!buildings.length)throw new Error("That code has no valid buildings.");
  return buildings;
}
function openLayoutShare(){
  var code="";
  try{code=layoutCode();}catch(e){}
  showModal("<h2>🔗 Share Layout</h2>"+
    "<p class='sub'>Copy your layout code and send it to a friend. "+
    "Importing a code replaces Layout 1 and activates it — buildings that do not fit go to the tray.</p>"+
    "<label class='shareLbl'>Your code</label>"+
    "<textarea id='layoutCodeOut' class='shareBox' readonly rows='3'>"+escHtml(code)+"</textarea>"+
    "<button class='bigBtn' id='layoutCopy'>📋 Copy code</button>"+
    "<label class='shareLbl'>Import a code</label>"+
    "<textarea id='layoutCodeIn' class='shareBox' rows='3' placeholder='Paste AOI1.… code here'></textarea>"+
    "<button class='bigBtn alt' id='layoutImport'>⬇ Import to Layout 1</button>"+
    "<button class='ghostBtn' id='layoutShareBack'>Back</button>");
  $("layoutCopy").addEventListener("click",function(){
    var ta=$("layoutCodeOut");ta.select();
    function done(){flashToast("Layout code copied! 📋");}
    if(navigator.clipboard&&navigator.clipboard.writeText)
      navigator.clipboard.writeText(ta.value).then(done,function(){document.execCommand("copy");done();});
    else{document.execCommand("copy");done();}
    SFX.tap();
  });
  $("layoutImport").addEventListener("click",function(){
    try{
      var buildings=parseLayoutCode($("layoutCodeIn").value);
      if(!S.layoutSlots)S.layoutSlots=[null,null,null];
      S.layoutSlots[0]={buildings:buildings,inventory:[],savedAt:Date.now()};
      hideModal();
      loadLayoutSlot(0);
    }catch(e){flashToast("⚠ "+e.message);SFX.error();}
  });
  $("layoutShareBack").addEventListener("click",hideModal);
  SFX.tap();
}
var _renderEditToolsFinal=window.renderEditTools;
if(typeof _renderEditToolsFinal==="function"){
  window.renderEditTools=function(){
    _renderEditToolsFinal.apply(this,arguments);
    var host=document.getElementById("editTools");
    if(!host||document.getElementById("editShareBtn"))return;
    var b=document.createElement("button");
    b.id="editShareBtn";b.textContent="🔗 Share";
    b.addEventListener("click",openLayoutShare);
    host.appendChild(b);
  };
}
/* --- battle log: summary + tap-for-detail --- */
function logTip(e){
  if(e.stars>=3)return "Perfect raid! Try a harder match next.";
  if(e.pct<50)return "Tip: funnel first — clear side buildings so troops walk to the Core.";
  if(e.stars<2)return "Tip: save a Freeze or Rage for the Crystal Core push.";
  return "Tip: one more spell or hero ability can turn 2 stars into 3.";
}
var _openBattleLog=window.openBattleLog;
if(typeof _openBattleLog==="function"){
  window.openBattleLog=function(){
    _openBattleLog.apply(this,arguments);
    var log=S.battleLog||[];
    if(!log.length)return;
    var modal=document.getElementById("modal");
    if(!modal)return;
    var wins=log.filter(function(e){return e.stars>0;}).length;
    var loot=log.reduce(function(a,e){return a+(e.loot||0);},0);
    var head=document.createElement("p");
    head.className="sub logSummary";
    head.textContent="Last "+log.length+" battles · "+wins+" won · "+fmt(loot)+" loot · tap a battle for detail";
    var h2=modal.querySelector("h2");
    if(h2&&h2.nextSibling)modal.insertBefore(head,h2.nextSibling);
    var rows=modal.querySelectorAll(".campRow");
    var offset=rows.length-log.length;
    log.forEach(function(e,i){
      var row=rows[offset+i];if(!row)return;
      row.classList.add("logRow");
      var d=document.createElement("div");
      d.className="logDetail";d.style.display="none";
      d.innerHTML=
        "<span>"+(e.pct>=50?"✔":"○")+" 50% destruction</span>"+
        "<span>"+(e.stars>=2?"✔":"○")+" Crystal Core down</span>"+
        "<span>"+(e.pct>=100?"✔":"○")+" 100% destruction</span>"+
        "<small>"+escHtml(logTip(e))+"</small>";
      row.appendChild(d);
      row.addEventListener("click",function(){
        d.style.display=d.style.display==="none"?"block":"none";SFX.tap();
      });
    });
  };
}
/* --- extra loading tips (boot defines loadTips after this file) --- */
document.addEventListener("DOMContentLoaded",function(){
  if(typeof loadTips!=="undefined"&&Array.isArray(loadTips)){
    ["Tip: Long-press a building to move it anywhere.",
     "Tip: Share your layout code from Edit Mode — friends can import it!",
     "Tip: Tap a battle in the Battle Log to see why you won or lost.",
     "Tip: The Sakura Festival gives weekly crystal rewards.",
     "Tip: Photo Mode hides the HUD for clean village screenshots."
    ].forEach(function(t){if(loadTips.indexOf(t)<0)loadTips.push(t);});
  }
});
window.AoiFinal={suggestNames:suggestNames,layoutCode:layoutCode,
  parseLayoutCode:parseLayoutCode,openLayoutShare:openLayoutShare,logTip:logTip};
})();
