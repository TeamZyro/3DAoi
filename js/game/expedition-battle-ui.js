/* Aoi Kingdom — Versus / Capital raid battle UI
   Split from the original single-file game; load order matters (see index.html).
   Classic script, shared global scope — do not wrap in a module. */
"use strict";
/* ---------- expedition battle UI ---------- */
function expeditionBattleHtml(){
  var B=expeditionBattle;
  var pct=Math.floor(battleDestruction(B)*100),stars=battleStarsOf(B);
  var html='<div class="expPanel"><h3>'+escHtml(B.title)+'</h3><p class="sub">'+escHtml(B.subtitle)+'</p>'+
    '<div class="expBattleTop"><span id="expBattleStars">'+"★".repeat(stars)+"☆".repeat(3-stars)+'</span>'+
    '<span id="expBattlePct">'+pct+'% destruction</span>'+
    '<span id="expBattleTime">⏱ '+Math.ceil(B.time)+'s</span>'+
    '<span>'+(B.kind==="builder"?"Simulated Versus":"Simulated guild raid")+'</span></div>'+
    '<canvas class="expCanvas" id="expBattleCanvas" width="1000" height="700" aria-label="Battle field"></canvas>';
  if(B.over&&B.result){
    html+=expeditionResultHtml();
  }else{
    html+='<div class="expDeploy">';
    B.cards.forEach(function(card){
      html+='<button data-exp-card="'+card.id+'" class="'+
        (B.selected===card.id?"sel":"")+(card.left<=0?" empty":"")+'">'+
        '<span class="cnt">'+card.left+'</span><span class="ic">'+card.def.icon+'</span>'+
        escHtml(card.def.short||card.def.name)+'<br><small>'+(card.hero?"HERO Lv "+card.level:
          card.def.spell?"SPELL":"Lv "+card.level)+'</small></button>';
    });
    html+='</div><div class="expBtns">';
    BUILDER_HERO_ORDER.forEach(function(kind){
      var deployed=B.units.some(function(u){return u.hero&&u.heroKind===kind&&!u.dead;});
      if(deployed&&!B.heroAbilityUsed[kind])
        html+='<button class="expBtn gold" data-exp-ability="'+kind+'">✦ '+
          BUILDER_HEROES[kind].ability+'</button>';
    });
    html+='<button class="expBtn purple" id="expEndBattle">END BATTLE</button></div>'+
      '<p class="sub" style="margin-top:8px">Tap a card, then tap the field outside the dashed wall ring to deploy. '+
      'Spells tap inside. Heroes get an ability button after deploying.</p>';
  }
  html+='</div>';
  return html;
}
function expeditionResultHtml(){
  var B=expeditionBattle,r=B.result;
  var html='<div style="text-align:center;font-size:46px;letter-spacing:8px;color:#ffd21c;margin:8px 0">'+
    "★".repeat(r.stars)+'<span style="color:#5c4a86">'+"★".repeat(3-r.stars)+'</span></div>';
  if(B.rewardHtml)html+=B.rewardHtml;
  html+='<div class="expBtns"><button class="expBtn alt" id="expBattleDone">✔ Back to '+
    (B.kind==="builder"?"Builder Base":"Guild Capital")+'</button></div>';
  return html;
}
function bindExpeditionBattle(){
  var B=expeditionBattle;
  var canvas=$("expBattleCanvas");
  if(canvas)canvas.addEventListener("click",function(e){
    if(B.over)return;
    var r=canvas.getBoundingClientRect();
    var x=(e.clientX-r.left)/r.width*100,y=(e.clientY-r.top)/r.height*70;
    var card=B.cards.filter(function(c){return c.id===B.selected;})[0];
    if(!card||card.left<=0){
      var next=B.cards.filter(function(c){return c.left>0;})[0];
      if(next){B.selected=next.id;renderExpedition(true);}
      return;
    }
    var deployed=deployExpCard(B,B.selected,x,y);
    if(deployed){
      SFX.deploy();
      if(card.left<=0){
        var nxt=B.cards.filter(function(c){return c.left>0;})[0];
        if(nxt)B.selected=nxt.id;
      }
      saveGame();renderExpedition(true);
      startExpeditionLoop();
    }else{
      expMsg(card.def.spell?"Tap INSIDE the district for the Graveyard spell.":
        "Deploy outside the dashed wall ring — ground troops cannot start inside!");
      SFX.error();renderExpedition(true);startExpeditionLoop();
    }
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-exp-card]"),function(btn){
    btn.addEventListener("click",function(){
      B.selected=btn.getAttribute("data-exp-card");
      SFX.select();renderExpedition(true);startExpeditionLoop();
    });
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-exp-ability]"),function(btn){
    btn.addEventListener("click",function(){
      if(useExpHeroAbility(B,btn.getAttribute("data-exp-ability"))){
        SFX.hero();renderExpedition(true);startExpeditionLoop();
      }
    });
  });
  var end=$("expEndBattle");
  if(end)end.addEventListener("click",function(){
    if(B.deployed===0){
      /* no troops deployed: cancel without penalty (capital attack refunded) */
      if(B.kind==="capital")S.capital.attacksLeft=Math.min(5,S.capital.attacksLeft+1);
      expeditionBattle=null;expeditionMsg="Battle cancelled — no troops were deployed.";
      saveGame();renderExpedition();return;
    }
    B.time=0;stepExpeditionBattle(B,0.01);finishExpeditionBattle();
  });
  var done=$("expBattleDone");
  if(done)done.addEventListener("click",function(){
    expeditionBattle=null;expeditionMsg="";renderExpedition();SFX.tap();
  });
}
function startExpeditionLoop(){
  cancelAnimationFrame(expeditionRaf);
  var last=performance.now();
  function frame(now){
    if(!expeditionOpen||!expeditionBattle)return;
    var dt=Math.min(0.05,(now-last)/1000);last=now;
    var B=expeditionBattle;
    if(!B.over){
      stepExpeditionBattle(B,dt);
      drawExpeditionBattle();
      var pctEl=$("expBattlePct"),timeEl=$("expBattleTime"),starEl=$("expBattleStars");
      if(pctEl)pctEl.textContent=Math.floor(battleDestruction(B)*100)+"% destruction";
      if(timeEl)timeEl.textContent="⏱ "+Math.ceil(Math.max(0,B.time))+"s";
      if(starEl){var st=battleStarsOf(B);starEl.textContent="★".repeat(st)+"☆".repeat(3-st);}
      /* refresh ability buttons once a hero is on the field */
      var needAbility=BUILDER_HERO_ORDER.some(function(kind){
        return !B.heroAbilityUsed[kind]&&
          B.units.some(function(u){return u.hero&&u.heroKind===kind&&!u.dead;})&&
          !document.querySelector('[data-exp-ability="'+kind+'"]');
      });
      if(needAbility){renderExpedition(true);last=performance.now();}
      if(B.over){finishExpeditionBattle();return;}
    }
    expeditionRaf=requestAnimationFrame(frame);
  }
  expeditionRaf=requestAnimationFrame(frame);
}
function finishExpeditionBattle(){
  var B=expeditionBattle;
  if(!B||!B.over||B.rewarded)return;
  B.rewarded=true;
  var r=B.result;
  if(B.kind==="builder"){
    var opp=B.cfg.opp,BD=S.builder;
    var rng=expRng(opp.seed^0x51ab);
    var ratio=opp.attackPower/Math.max(120,builderDefensePower());
    var oppPct=Math.max(0,Math.min(100,Math.round(38*ratio+(rng()*26-8))));
    var oppStars=(oppPct>=50?1:0)+(oppPct>=72?1:0)+(oppPct>=100?1:0);
    var win=r.pct>oppPct||(r.pct===oppPct&&r.stars>oppStars);
    var draw=!win&&r.pct===oppPct&&r.stars===oppStars;
    var lootMul=win?1:draw?0.5:0.25;
    var gotGold=builderGain("gold",Math.round(opp.lootGold*lootMul*r.pct/100));
    var gotElixir=builderGain("elixir",Math.round(opp.lootElixir*lootMul*r.pct/100));
    var trophyDelta=win?opp.trophies:draw?2:-Math.round(opp.trophies*0.7);
    BD.trophies=Math.max(0,BD.trophies+trophyDelta);
    BD.stats.versus++;BD.stats.stars+=r.stars;
    if(win)BD.stats.wins++;if(draw)BD.stats.draws++;
    BD.stats.lootGold+=gotGold;BD.stats.lootElixir+=gotElixir;
    S.stats.builderVersus=(S.stats.builderVersus||0)+1;
    if(win)S.stats.builderWins=(S.stats.builderWins||0)+1;
    var capGold=win?80:draw?40:15;
    grantCapitalGold(capGold,"versus");
    S.xp+=r.stars*8+(win?12:4);
    BD.versusLog.unshift({name:opp.name,pct:r.pct,oppPct:oppPct,
      result:win?"WIN":draw?"DRAW":"LOSS",trophies:trophyDelta});
    BD.versusLog=BD.versusLog.slice(0,10);
    B.rewardHtml='<h3 style="text-align:center">'+(win?"🏆 VERSUS WIN!":draw?"🤝 VERSUS DRAW":"💔 VERSUS LOSS")+'</h3>'+
      '<p class="sub" style="text-align:center">You: <b>'+r.pct+'%</b> ('+r.stars+'★) · Simulated opponent vs your base: <b>'+
      oppPct+'%</b> ('+oppStars+'★)<br>Loot: +'+fmt(gotGold)+' Builder Gold · +'+fmt(gotElixir)+
      ' Builder Elixir · +'+capGold+' Capital Gold<br>Trophies: '+(trophyDelta>=0?"+":"")+trophyDelta+
      ' (now '+fmt(BD.trophies)+')</p>';
    if(win){SFX.win();confetti();}else if(draw)SFX.star();else SFX.lose();
  }else{
    var C=S.capital,id=B.cfg.district,d=C.districts[id];
    var medals=r.stars*8+Math.floor(r.pct/6);
    var capLoot=Math.round((300+capitalLevel()*120)*r.pct/100);
    grantMedals(medals);grantCapitalGold(capLoot,"capital raid");
    C.stats.raids++;C.stats.stars+=r.stars;C.stats.medals+=medals;
    if(r.stars>0)C.stats.wins++;
    S.stats.capitalRaids=(S.stats.capitalRaids||0)+1;
    S.stats.capitalStars=(S.stats.capitalStars||0)+r.stars;
    if(r.stars>d.bestStars)d.bestStars=r.stars;
    S.xp+=r.stars*10+6;
    C.raidLog.unshift({name:CAPITAL_DISTRICTS[id].name,pct:r.pct,stars:r.stars,medals:medals});
    C.raidLog=C.raidLog.slice(0,10);
    B.rewardHtml='<h3 style="text-align:center">'+(r.stars>=3?"🏰 DISTRICT CONQUERED!":
      r.stars>0?"🏰 RAID VICTORY!":"💔 RAID FAILED")+'</h3>'+
      '<p class="sub" style="text-align:center">'+CAPITAL_DISTRICTS[id].name+': <b>'+r.pct+
      '% destruction</b><br>Rewards: +'+medals+' Raid Medals · +'+fmt(capLoot)+
      ' Capital Gold<br>Weekend attacks left: '+C.attacksLeft+' / 5</p>';
    if(r.stars>0){SFX.win();confetti();}else SFX.lose();
  }
  saveGame();refreshHUD();
  renderExpedition(true);
}
function drawExpeditionBattle(){
  var canvas=$("expBattleCanvas"),B=expeditionBattle;
  if(!canvas||!B)return;
  var ctx=canvas.getContext("2d"),W=canvas.width,H=canvas.height;
  var sx=W/100,sy=H/70;
  var bg=ctx.createLinearGradient(0,0,0,H);
  if(B.kind==="capital"){bg.addColorStop(0,"#3a2a6e");bg.addColorStop(1,"#7a4a9e");}
  else{bg.addColorStop(0,"#6fc0f2");bg.addColorStop(1,"#cdeffd");}
  ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
  ctx.beginPath();ctx.ellipse(50*sx,37*sy,48*sx,31*sy,0,0,Math.PI*2);
  ctx.fillStyle=B.kind==="capital"?"#5a4a8a":"#8a5a34";ctx.fill();
  ctx.beginPath();ctx.ellipse(50*sx,35*sy,48*sx,31*sy,0,0,Math.PI*2);
  var ground=ctx.createLinearGradient(0,4*sy,0,66*sy);
  if(B.kind==="capital"){ground.addColorStop(0,"#8a7ac0");ground.addColorStop(1,"#5f4f9e");}
  else{ground.addColorStop(0,"#8fe36a");ground.addColorStop(1,"#4fae4a");}
  ctx.fillStyle=ground;ctx.fill();
  ctx.strokeStyle="rgba(255,255,255,.28)";ctx.lineWidth=2;
  for(var gx=8;gx<94;gx+=8){
    ctx.beginPath();ctx.moveTo(gx*sx,6*sy);ctx.lineTo((gx-5)*sx,64*sy);ctx.stroke();
  }
  /* deploy boundary */
  ctx.strokeStyle="rgba(240,68,46,.85)";ctx.lineWidth=3;ctx.setLineDash([10,8]);
  ctx.strokeRect(20*sx,7*sy,60*sx,56*sy);
  ctx.setLineDash([]);
  ctx.fillStyle="rgba(255,255,255,.92)";
  ctx.font="900 "+Math.round(1.9*sy)+"px Trebuchet MS,sans-serif";ctx.textAlign="center";
  ctx.fillText("DEPLOY OUTSIDE THE RED LINE",50*sx,5.2*sy);
  var sorted=B.buildings.slice().sort(function(a,b){return a.y-b.y;});
  sorted.forEach(function(b){
    var x=b.x*sx,y=b.y*sy;
    if(b.wall){
      ctx.fillStyle=b.dead?"rgba(90,70,50,.45)":"#b8a28a";
      ctx.strokeStyle="rgba(42,22,96,.6)";ctx.lineWidth=2;
      roundRectPath(ctx,x-1.9*sx,y-1.5*sy,3.8*sx,3*sy,5);ctx.fill();ctx.stroke();
      if(!b.dead&&b.hp<b.maxHp){
        ctx.fillStyle="rgba(0,0,0,.45)";ctx.fillRect(x-1.9*sx,y-2.3*sy,3.8*sx,4);
        ctx.fillStyle="#2ee6a8";ctx.fillRect(x-1.9*sx,y-2.3*sy,3.8*sx*Math.max(0,b.hp/b.maxHp),4);
      }
      return;
    }
    var w=(b.hall?10.5:7.2)*sx,h=(b.hall?8:5.6)*sy;
    ctx.fillStyle="rgba(20,20,60,.3)";
    ctx.beginPath();ctx.ellipse(x,y+h*0.52,w*0.62,h*0.24,0,0,Math.PI*2);ctx.fill();
    if(b.dead){
      ctx.fillStyle="rgba(70,60,80,.75)";
      roundRectPath(ctx,x-w/2,y-h/4,w,h/2,8);ctx.fill();
      ctx.font=Math.round(h*0.5)+"px serif";ctx.textAlign="center";ctx.textBaseline="middle";
      ctx.fillText("💥",x,y);
      ctx.textBaseline="alphabetic";
      return;
    }
    ctx.fillStyle=b.color;ctx.strokeStyle="rgba(42,22,96,.75)";ctx.lineWidth=3;
    roundRectPath(ctx,x-w/2,y-h/2,w,h,10);ctx.fill();ctx.stroke();
    ctx.fillStyle="rgba(42,22,96,.55)";
    ctx.beginPath();ctx.moveTo(x-w/2-3,y-h/2+3);ctx.lineTo(x,y-h/2-h*0.4);
    ctx.lineTo(x+w/2+3,y-h/2+3);ctx.closePath();ctx.fill();
    ctx.font=Math.round(h*0.6)+"px serif";ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.fillText(b.icon,x,y+2);
    ctx.textBaseline="alphabetic";
    if(b.hp<b.maxHp){
      ctx.fillStyle="rgba(0,0,0,.5)";ctx.fillRect(x-w/2,y-h/2-h*0.52,w,6);
      var frac=Math.max(0,b.hp/b.maxHp);
      ctx.fillStyle=frac>0.45?"#2ee6a8":frac>0.2?"#ffc21c":"#ff2b3a";
      ctx.fillRect(x-w/2,y-h/2-h*0.52,w*frac,6);
    }
  });
  B.tracers.forEach(function(t){
    ctx.strokeStyle=t.color;ctx.globalAlpha=Math.min(1,t.t*4);
    ctx.lineWidth=t.big?6:3;
    ctx.beginPath();ctx.moveTo(t.x1*sx,t.y1*sy);ctx.lineTo(t.x2*sx,t.y2*sy);ctx.stroke();
    ctx.globalAlpha=1;
  });
  B.units.forEach(function(u){
    if(u.dead)return;
    var x=u.x*sx,y=(u.y-(u.flying?2.4:0))*sy;
    ctx.fillStyle="rgba(20,20,60,.32)";
    ctx.beginPath();ctx.ellipse(u.x*sx,u.y*sy,2.2*sx,0.9*sy,0,0,Math.PI*2);ctx.fill();
    ctx.globalAlpha=u.invis>0?0.45:1;
    ctx.fillStyle=u.def.color||"#fff";
    ctx.strokeStyle=u.hero?"#ffd21c":"rgba(42,22,96,.8)";
    ctx.lineWidth=u.hero?4:2.5;
    ctx.beginPath();ctx.arc(x,y,(u.hero?2.9:2.3)*sy,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.font=Math.round((u.hero?3.4:2.7)*sy)+"px serif";
    ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.fillText(u.def.icon||"⚔️",x,y+1);
    ctx.textBaseline="alphabetic";ctx.globalAlpha=1;
    if(u.hp<u.maxHp){
      var w=5*sx,frac=Math.max(0,u.hp/u.maxHp);
      ctx.fillStyle="rgba(0,0,0,.5)";ctx.fillRect(x-w/2,y-3.6*sy,w,5);
      ctx.fillStyle=frac>0.45?"#2ee6a8":frac>0.2?"#ffc21c":"#ff2b3a";
      ctx.fillRect(x-w/2,y-3.6*sy,w*frac,5);
    }
  });
}
/* headless balance simulation: auto-deploy a preset army, step the
   same battle engine, report destruction. Used for final QA. */
function simulateExpeditionBattle(kind,level,seed,armyKinds){
  var cards=[],defs=kind==="capital"?CAPITAL_TROOPS:BUILDER_TROOPS;
  var counts={};
  (armyKinds||[]).forEach(function(k){counts[k]=(counts[k]||0)+1;});
  Object.keys(counts).forEach(function(k){
    if(!defs[k])return;
    cards.push({id:"sim_"+k,kind:k,def:defs[k],left:counts[k],
      level:kind==="capital"?Math.max(1,Math.min(5,level)):Math.max(1,Math.ceil(level*0.7))});
  });
  if(kind==="builder"&&level>=3)
    cards.push({id:"sim_hero",kind:"brassGolem",def:BUILDER_HEROES.brassGolem,
      left:1,level:level,hero:true,heroKind:"brassGolem"});
  var B=createExpeditionBattle({kind:kind,title:"sim",level:level,seed:seed,
    gearTier:level>=7?3:level>=6?2:level>=4?1:0,
    time:kind==="capital"?120:90,cards:cards});
  var deployOrder=cards.slice().sort(function(a,b){
    return (b.def.hp||0)-(a.def.hp||0);});
  var totalUnits=cards.reduce(function(n,c){return n+c.left;},0);
  var t=0,deployedCount=0;
  while(!B.over&&t<200){
    if(t<26){
      deployOrder.forEach(function(card){
        if(card.left<=0)return;
        var per=card.hero?1:Math.max(1,Math.ceil(card.left/6));
        for(var i=0;i<per&&card.left>0;i++){
          var base=deployedCount<totalUnits*0.6?[17,57]:[83,57];
          var jitter=(B.rng()*6-3),jitterY=(B.rng()*5-2);
          deployedCount++;
          if(card.def.spell)deployExpCard(B,card.id,50+jitter,35+jitter);
          else deployExpCard(B,card.id,base[0]+jitter,base[1]+jitterY);
        }
      });
    }
    if(t>8&&t<9)useExpHeroAbility(B,"brassGolem");
    stepExpeditionBattle(B,0.1);
    t+=0.1;
  }
  return {pct:B.result?B.result.pct:Math.floor(battleDestruction(B)*100),
    stars:B.result?B.result.stars:battleStarsOf(B),
    timeUsed:Math.round(t),unitsAlive:B.units.filter(function(u){return !u.dead;}).length,
    deployed:B.deployed};
}
$("builderTravelBtn").addEventListener("click",function(){openExpedition("builder");});
$("capitalTravelBtn").addEventListener("click",function(){openExpedition("capital");});

