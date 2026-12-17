/* Aoi Kingdom — Sound effects + music (WebAudio, synthesized)
   Split from the original single-file game; load order matters (see index.html).
   Classic script, shared global scope — do not wrap in a module. */
"use strict";
/* ============================== AUDIO ============================== */
var AC=null, masterGain=null;
function audio(){ if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();
    masterGain=AC.createGain();masterGain.gain.value=0.9;masterGain.connect(AC.destination);}catch(e){}}
  if(AC&&AC.state==="suspended")AC.resume(); return AC; }
function tone(f,dur,type,vol,slide,delay,chan){
  if(chan==="music"?musicMuted:muted)return; var ac=audio(); if(!ac)return;
  var t=ac.currentTime+(delay||0), o=ac.createOscillator(), g=ac.createGain();
  o.type=type||"sine"; o.frequency.setValueAtTime(f,t);
  if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,slide),t+dur);
  g.gain.setValueAtTime(vol||0.12,t); g.gain.exponentialRampToValueAtTime(0.001,t+dur);
  o.connect(g); g.connect(masterGain||ac.destination); o.start(t); o.stop(t+dur+0.02);
}
function noiseBurst(dur,vol,freq,chan){
  if(chan==="music"?musicMuted:muted)return; var ac=audio(); if(!ac)return;
  var n=Math.floor(ac.sampleRate*dur), buf=ac.createBuffer(1,n,ac.sampleRate), d=buf.getChannelData(0);
  for(var i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);
  var src=ac.createBufferSource(); src.buffer=buf;
  var f=ac.createBiquadFilter(); f.type="lowpass"; f.frequency.value=freq||500;
  var g=ac.createGain(); g.gain.value=vol||0.2;
  src.connect(f);f.connect(g);g.connect(masterGain||ac.destination);src.start();
}
var SFX={
  tap:function(){tone(620,0.07,"triangle",0.08,900);},
  coin:function(){tone(1180,0.09,"square",0.05);tone(1560,0.14,"square",0.05,null,0.06);},
  hammer:function(){noiseBurst(0.08,0.18,900);tone(180,0.08,"triangle",0.12,90);},
  place:function(){tone(240,0.14,"triangle",0.14,140);noiseBurst(0.1,0.1,600);},
  train:function(){tone(523,0.1,"triangle",0.1);tone(784,0.16,"triangle",0.1,null,0.09);},
  deploy:function(){tone(392,0.1,"triangle",0.1,587);},
  cannon:function(){noiseBurst(0.22,0.25,320);tone(90,0.22,"sine",0.2,45);},
  bolt:function(){tone(1400,0.12,"sawtooth",0.035,500);},
  arrow:function(){noiseBurst(0.07,0.05,2600);},
  boom:function(){noiseBurst(0.45,0.3,240);tone(70,0.45,"sine",0.22,38);},
  hurt:function(){tone(200,0.09,"square",0.04,130);},
  win:function(){[523,659,784,1046,784,1046,1318].forEach(function(f,i){tone(f,0.3,"triangle",0.14,null,i*0.15);});
    [261,329,392].forEach(function(f){tone(f,1.1,"sine",0.06,null,0.6);});},
  lose:function(){[392,349,311,262].forEach(function(f,i){tone(f,0.42,"triangle",0.09,null,i*0.24);});},
  error:function(){tone(160,0.16,"square",0.07,110);},
  lightning:function(){noiseBurst(0.35,0.32,4200);tone(1800,0.28,"sawtooth",0.06,180);tone(70,0.5,"sine",0.24,36,null,0.05);},
  zap:function(){tone(1500,0.14,"sawtooth",0.045,420);noiseBurst(0.08,0.07,3800);},
  breath:function(){noiseBurst(0.34,0.16,1100);tone(220,0.3,"sawtooth",0.03,90);},
  slash:function(){noiseBurst(0.12,0.12,3200);tone(900,0.14,"triangle",0.06,240);},
  hero:function(){[392,523,659].forEach(function(f,i){tone(f,0.2,"triangle",0.12,null,i*0.1);});},
  pickup:function(){tone(340,0.16,"triangle",0.12,720);noiseBurst(0.07,0.05,1400);},
  drop:function(){tone(520,0.12,"triangle",0.13,210);noiseBurst(0.09,0.1,700);},
  select:function(){tone(880,0.06,"triangle",0.06,1180);},
  star:function(){[784,988,1175,1568].forEach(function(f,i){tone(f,0.34,"triangle",0.15,null,i*0.09);});
    noiseBurst(0.25,0.05,6000);},
  tick:function(){tone(1150,0.05,"square",0.045);},
  collapse:function(){noiseBurst(0.6,0.3,200);tone(60,0.55,"sine",0.22,34);},
  deployKnight:function(){tone(520,0.09,"triangle",0.1,780);noiseBurst(0.08,0.07,3400);},
  deployArcher:function(){noiseBurst(0.12,0.07,2200);tone(880,0.12,"sine",0.07,1320);},
  deployGolem:function(){noiseBurst(0.3,0.28,180);tone(72,0.32,"sine",0.24,40);},
  deployDragon:function(){tone(196,0.5,"sawtooth",0.07,587);noiseBurst(0.45,0.12,900);},
  healSfx:function(){[659,784,988].forEach(function(f,i){tone(f,0.26,"sine",0.09,null,i*0.08);});},
  rageSfx:function(){tone(147,0.4,"sawtooth",0.09,440);noiseBurst(0.3,0.1,700);},
  freeze:function(){tone(1568,0.5,"sine",0.1,392);tone(2093,0.42,"triangle",0.07,523,null,0.06);noiseBurst(0.3,0.06,5200);},
  jumpSfx:function(){tone(330,0.34,"triangle",0.11,990);tone(660,0.3,"sine",0.07,1320,null,0.08);},
  guild:function(){[392,523,659,784].forEach(function(f,i){tone(f,0.24,"triangle",0.12,null,i*0.1);});},
  siege:function(){noiseBurst(0.4,0.3,160);tone(58,0.45,"sine",0.24,36);tone(196,0.3,"triangle",0.1,147,null,0.1);},
  league:function(){[523,659,784,1046,1318].forEach(function(f,i){tone(f,0.34,"triangle",0.14,null,i*0.12);});},
  drum:function(hi){noiseBurst(hi?0.09:0.16,hi?0.1:0.2,hi?1400:220,"music");
    if(!hi)tone(82,0.18,"sine",0.16,48,0,"music");},
  achievement:function(){[659,784,988,1318].forEach(function(f,i){tone(f,0.3,"triangle",0.13,null,i*0.09);});
    tone(1568,0.45,"sine",0.09,null,0.38);noiseBurst(0.2,0.04,6500);},
  dailyClaim:function(){[523,659,784].forEach(function(f,i){tone(f,0.26,"triangle",0.12,null,i*0.1);});
    tone(1046,0.5,"sine",0.1,null,0.32);tone(1318,0.42,"triangle",0.08,null,0.44);},
  themeDay:function(){[523,659,784].forEach(function(f,i){tone(f,0.28,"sine",0.09,null,i*0.09);});},
  themeNight:function(){[784,659,523,392].forEach(function(f,i){tone(f,0.34,"sine",0.08,null,i*0.11);});},
  cricket:function(){for(var i=0;i<3;i++)tone(4200,0.045,"sine",0.014,null,i*0.09,"music");},
  creak:function(){tone(140,0.32,"sawtooth",0.025,95);noiseBurst(0.18,0.03,500);},
  gust:function(){noiseBurst(0.55,0.16,900);tone(320,0.5,"sine",0.05,140);},
  spikeZap:function(){tone(1900,0.1,"sawtooth",0.04,700);noiseBurst(0.06,0.06,4200);},
  crossbow:function(){noiseBurst(0.05,0.045,3000);tone(1050,0.06,"triangle",0.035,620);},
  inferno:function(){tone(180,0.3,"sawtooth",0.045,340);noiseBurst(0.22,0.07,700);},
  eagle:function(){tone(1568,0.42,"sawtooth",0.07,880);tone(2093,0.3,"sawtooth",0.05,1175,0.12);noiseBurst(0.3,0.06,2400);},
  scatter:function(){noiseBurst(0.28,0.2,520);tone(120,0.26,"sine",0.16,55);},
  totem:function(){tone(587,0.3,"sine",0.07,440);tone(880,0.26,"triangle",0.05,659,0.08);},
  monolith:function(){tone(98,0.5,"sawtooth",0.09,196);tone(147,0.5,"sine",0.08,294);noiseBurst(0.3,0.05,380);},
  tornado:function(){noiseBurst(0.7,0.18,650);tone(220,0.65,"sine",0.06,520);},
  bell:function(){tone(1318,0.5,"sine",0.11,1310);tone(1975,0.4,"sine",0.07,1960,0.02);tone(2637,0.3,"sine",0.05,2620,0.04);},
  ricochet:function(){noiseBurst(0.16,0.2,380);tone(140,0.16,"sine",0.16,70);tone(1568,0.14,"triangle",0.06,2093,0.1);},
  gear:function(){noiseBurst(0.09,0.1,1600);tone(440,0.09,"square",0.04,330);tone(660,0.08,"square",0.035,495,0.07);},
  flame:function(){noiseBurst(0.32,0.13,800);tone(160,0.3,"sawtooth",0.035,90);},
  storm:function(){tone(1200,0.18,"sawtooth",0.05,380);noiseBurst(0.16,0.09,3400);tone(784,0.22,"triangle",0.05,523,0.05);},
  spikes:function(){noiseBurst(0.2,0.16,500);tone(220,0.2,"triangle",0.1,110);tone(1760,0.1,"triangle",0.04,1320,0.04);},
  firecracker:function(){noiseBurst(0.12,0.14,2600);tone(880,0.2,"sawtooth",0.04,1760);noiseBurst(0.2,0.12,900);},
  craftDone:function(){[659,784,988,1318].forEach(function(f,i){tone(f,0.24,"triangle",0.11,null,i*0.09);});noiseBurst(0.12,0.06,3000);},
  revenge:function(){tone(196,0.4,"sawtooth",0.07,147);tone(294,0.36,"sawtooth",0.06,220,0.1);},
  cake:function(){noiseBurst(0.18,0.12,600);tone(523,0.16,"sine",0.07,784);},
  skeleton:function(){noiseBurst(0.14,0.1,1800);tone(740,0.12,"square",0.04,520);tone(880,0.12,"square",0.04,620,0.1);},
  cloneSfx:function(){[784,988,784,1175].forEach(function(f,i){tone(f,0.2,"sine",0.09,null,i*0.07);});noiseBurst(0.2,0.05,5200);},
  invisSfx:function(){tone(1568,0.45,"sine",0.07,392);noiseBurst(0.35,0.04,6000);},
  recallSfx:function(){[523,659,784].forEach(function(f,i){tone(f,0.18,"triangle",0.1,null,i*0.06);});tone(1046,0.3,"sine",0.09,523,0.2);},
  reviveSfx:function(){[392,523,659,784,1046].forEach(function(f,i){tone(f,0.3,"sine",0.09,null,i*0.09);});},
  totemSpell:function(){noiseBurst(0.35,0.24,170);tone(66,0.4,"sine",0.2,42);tone(440,0.25,"triangle",0.07,330,0.08);},
  heroicSfx:function(){[392,523,659,784,1046].forEach(function(f,i){tone(f,0.28,"triangle",0.12,null,i*0.08);});noiseBurst(0.25,0.06,5600);},
  poisonSfx:function(){noiseBurst(0.5,0.1,900);tone(220,0.5,"sawtooth",0.035,110);},
  quakeSfx:function(){noiseBurst(0.7,0.32,140);tone(52,0.7,"sine",0.26,30);tone(78,0.5,"sine",0.18,40,0.12);},
  hasteSfx:function(){noiseBurst(0.4,0.12,2400);tone(660,0.35,"triangle",0.07,1320);},
  batSfx:function(){for(var i=0;i<4;i++)tone(1900+Math.random()*600,0.07,"square",0.03,1200,i*0.07);noiseBurst(0.3,0.07,3400);},
  overgrowthSfx:function(){tone(196,0.5,"triangle",0.09,294);noiseBurst(0.45,0.08,700);},
  iceBlockSfx:function(){tone(2093,0.5,"sine",0.1,784);tone(1568,0.45,"triangle",0.08,587,0.07);noiseBurst(0.3,0.07,5600);},
  angrySfx:function(){tone(147,0.55,"sawtooth",0.13,294);tone(98,0.55,"sawtooth",0.1,196,0.05);noiseBurst(0.4,0.14,600);},
  snowSfx:function(){noiseBurst(0.4,0.12,4800);tone(1318,0.4,"sine",0.08,659);},
  birthdaySfx:function(){noiseBurst(0.4,0.26,300);[523,659,784,1046].forEach(function(f,i){tone(f,0.25,"triangle",0.11,null,0.05+i*0.08);});},
  yellowSfx:function(){tone(2093,0.16,"square",0.06,2093);tone(2093,0.22,"square",0.06,2093,0.2);},
  chirp:function(){var f=2400+Math.random()*900;
    tone(f,0.09,"sine",0.022,f*1.35,0,"music");tone(f*1.18,0.11,"sine",0.02,f*0.92,0.13,"music");}
};

/* ================= SFX FILES =================
   Real sound-effect assets in assets/audio/sfx/*.mp3.b64 (base64 text,
   decoded with fetchAudioArrayBuffer below). Existing SFX.<method>() call
   sites are routed to file sounds via SFX_METHOD_MAP; while a file is
   still loading (or if it fails) the original synthesized sound plays,
   so nothing is ever silent or broken. Throttled per sound + a cap on
   concurrent sounds so battles don't turn into noise soup. */
var SFX_NAMES=["ui-click","ui-open","ui-close","error","coin-collect",
  "elixir-collect","gem-collect","build-place","build-start","build-complete",
  "upgrade-complete","train-complete","deploy-troop","sword-swing","sword-hit",
  "arrow-shoot","arrow-hit","cannon-fire","cannon-hit","mortar-fire",
  "explosion-small","explosion-big","building-collapse","wall-break",
  "dragon-roar","dragon-fire","lightning","freeze","heal","rage","jump-spell",
  "poison","trap-trigger","spring-launch","hero-ability","star-earn",
  "victory-sting","defeat-sting","chest-open","level-up"];
var SFX_FILES={};
SFX_NAMES.forEach(function(n){SFX_FILES[n]="assets/audio/sfx/"+n+".mp3.b64";});
/* synth method -> [file sound, volume, min ms between plays] */
var SFX_METHOD_MAP={
  tap:["ui-click",0.7,50], select:["ui-open",0.7,80],
  pickup:["ui-open",0.75,100], drop:["ui-close",0.75,100],
  error:["error",0.8,180], coin:["coin-collect",0.85,90],
  hammer:["build-start",0.9,350], place:["build-place",0.9,120],
  train:["train-complete",0.85,200], deploy:["deploy-troop",0.85,120],
  deployKnight:["deploy-troop",0.85,150], deployArcher:["deploy-troop",0.8,150],
  deployGolem:["deploy-troop",0.95,200], deployDragon:["dragon-roar",0.9,600],
  cannon:["cannon-fire",0.9,140], arrow:["arrow-shoot",0.55,90],
  crossbow:["arrow-shoot",0.5,90], slash:["sword-swing",0.65,110],
  hurt:["sword-hit",0.6,140], bolt:["lightning",0.45,160],
  zap:["lightning",0.5,160], spikeZap:["lightning",0.45,160],
  storm:["lightning",0.6,200], lightning:["lightning",0.95,300],
  boom:["explosion-small",0.9,180], scatter:["explosion-small",0.8,180],
  ricochet:["cannon-hit",0.75,160], siege:["explosion-big",0.9,400],
  quakeSfx:["explosion-big",0.95,500], collapse:["building-collapse",0.9,300],
  breath:["dragon-fire",0.75,350], flame:["dragon-fire",0.65,300],
  inferno:["dragon-fire",0.6,300], freeze:["freeze",0.85,300],
  freezeSfx:["freeze",0.85,300], iceBlockSfx:["freeze",0.85,300],
  snowSfx:["freeze",0.7,300], healSfx:["heal",0.8,250],
  rageSfx:["rage",0.85,300], angrySfx:["rage",0.9,300],
  jumpSfx:["jump-spell",0.85,250], poisonSfx:["poison",0.8,300],
  hero:["hero-ability",0.85,300], heroicSfx:["hero-ability",0.9,300],
  star:["star-earn",0.9,300], win:["victory-sting",0.9,600],
  league:["victory-sting",0.9,600], lose:["defeat-sting",0.85,600],
  achievement:["level-up",0.85,400], craftDone:["level-up",0.8,400],
  dailyClaim:["chest-open",0.9,400], guild:["chest-open",0.8,400],
  tornado:["spring-launch",0.6,400], bell:["trap-trigger",0.8,300],
  spikes:["trap-trigger",0.75,250], skeleton:["trap-trigger",0.65,250],
  birthdaySfx:["explosion-small",0.85,300]
};
var SFX_VOLUME=0.9, SFX_MAX_CONCURRENT=8;
var sfxBuffers={}, sfxLoading={}, sfxFailed={}, sfxLastAt={}, sfxActive=0, sfxLog=[];
function loadSfxBuffer(name){
  if(sfxBuffers[name]||sfxLoading[name]||sfxFailed[name]||!SFX_FILES[name])return;
  var ac=audio(); if(!ac||typeof fetch!=="function"){sfxFailed[name]=true;return;}
  sfxLoading[name]=true;
  fetchAudioArrayBuffer(SFX_FILES[name]).then(function(buf){
    return new Promise(function(res,rej){
      var p=ac.decodeAudioData(buf,res,rej);
      if(p&&p.then)p.then(res,rej);
    });
  }).then(function(decoded){
    sfxBuffers[name]=decoded; sfxLoading[name]=false;
  }).catch(function(){ sfxLoading[name]=false; sfxFailed[name]=true; });
}
/* returns "played" | "throttled" | "unavailable" (caller may synth-fallback) */
function playSfxFile(name,vol,minGap){
  if(muted||!SFX_FILES[name])return "unavailable";
  var now=Date.now();
  if(now-(sfxLastAt[name]||0)<(minGap||70))return "throttled";
  if(sfxActive>=SFX_MAX_CONCURRENT)return "throttled";
  if(!sfxBuffers[name]){loadSfxBuffer(name);return "unavailable";}
  var ac=audio(); if(!ac)return "unavailable";
  try{
    var src=ac.createBufferSource(); src.buffer=sfxBuffers[name];
    var g=ac.createGain(); g.gain.value=(vol==null?SFX_VOLUME:vol);
    src.connect(g); g.connect(masterGain||ac.destination);
    sfxActive++; sfxLastAt[name]=now;
    src.onended=function(){sfxActive=Math.max(0,sfxActive-1);};
    src.start();
    sfxLog.push(name); if(sfxLog.length>60)sfxLog.shift();
    return "played";
  }catch(e){ return "unavailable"; }
}
/* public: play a file SFX by name; true if it actually played */
function playSfx(name,vol){
  return playSfxFile(name,vol,70)==="played";
}
function preloadSfx(names){
  (names||SFX_NAMES).forEach(loadSfxBuffer);
}
/* route existing synth call sites to file sounds (synth = fallback) */
if(!SFX.freezeSfx)SFX.freezeSfx=SFX.freeze;
Object.keys(SFX_METHOD_MAP).forEach(function(method){
  var orig=SFX[method]; if(!orig)return;
  var spec=SFX_METHOD_MAP[method];
  SFX[method]=function(){
    if(playSfxFile(spec[0],spec[1],spec[2])==="unavailable")
      return orig.apply(this,arguments);
  };
});

/* gentle background music loop (synthesized, starts on first tap) */
var musicStarted=false, musicStep=0, musicTimer=null;
var MUSIC_CHORDS=[[261.6,329.6,392],[220,261.6,329.6],[174.6,220,261.6],[196,246.9,293.7]];
var MUSIC_MELODY=[523.3,587.3,659.3,784,659.3,587.3,523.3,440,493.9,587.3,659.3,587.3,523.3,0,440,0];
function startMusic(){
  var ac=audio(); if(!ac)return;
  updateMusicTrack(); /* file music (assets/audio/music) — lazy, after gesture */
  if(musicStarted)return; musicStarted=true;
  musicTimer=setInterval(function(){
    if(document.hidden||musicMuted||!AC||AC.state!=="running")return;
    updateMusicTrack(); /* cheap poll: catches every screen change */
    var bar=Math.floor(musicStep/8)%4, beat=musicStep%8;
    if(fileMusicActive){
      /* real track is playing: keep only village ambience on top */
      if(mode==="home"&&musicStep%8===4){
        if(nightFactor>0.55){if(Math.random()<0.5)SFX.cricket();}
        else if(Math.random()<0.34)SFX.chirp();
      }
      musicStep++;return;
    }
    if(mode==="attack"&&battle&&!battle.over){
      /* battle drums: deep pulse + sharp off-beats, village melody rests */
      if(beat%2===0)SFX.drum(false);
      if(beat===3||beat===6)SFX.drum(true);
      if(beat===0)tone(MUSIC_CHORDS[bar][0]/2,1.4,"sine",0.05,null,0,"music");
      musicStep++;return;
    }
    var chord=MUSIC_CHORDS[bar];
    if(beat===0)tone(chord[0]/2,1.7,"sine",0.055,null,0,"music");
    if(beat%2===0)tone(chord[beat/2%3],0.85,"triangle",0.028,null,0,"music");
    var note=MUSIC_MELODY[(musicStep>>1)%16];
    if(beat%2===0&&note)tone(note,0.62,"triangle",0.04,null,0,"music");
    /* village ambience: bird chirps by day, soft crickets at night */
    if(mode==="home"&&musicStep%8===4){
      if(nightFactor>0.55){if(Math.random()<0.5)SFX.cricket();}
      else if(Math.random()<0.34)SFX.chirp();
    }
    musicStep++;
  },265);
}


/* ================= MUSIC FILES + VOICE LINES =================
   Real audio assets in assets/audio/ (relative paths — GitHub Pages safe).
   Stored as base64 text (.mp3.b64, see tools/encode-audio.py) so every
   repo file is plain UTF-8 text; decoded back to exact MP3 bytes here.
   Music: WebAudio buffer loops (gapless) with crossfade; if a file cannot
   load, the synthesized loop above keeps playing as fallback.
   Voice: one line at a time, lazy-loaded, throttled so deploys don't spam. */
var MUSIC_FILES={
  village:"assets/audio/music/village-theme.mp3.b64",
  battle:"assets/audio/music/battle-theme.mp3.b64",
  builder:"assets/audio/music/builder-theme.mp3.b64"
};
/* fetch a .mp3.b64 text file -> Promise<ArrayBuffer> of the MP3 bytes */
function fetchAudioArrayBuffer(url){
  return fetch(url).then(function(r){
    if(!r.ok)throw new Error("http "+r.status); return r.text();
  }).then(function(text){
    var bin=atob(text.replace(/\s+/g,""));
    var bytes=new Uint8Array(bin.length);
    for(var i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
    return bytes.buffer;
  });
}
var MUSIC_VOLUME=0.42, VOICE_VOLUME=0.95;
var fileMusicActive=false;      /* true while a file track is audible */
var musicTrackWanted=null;      /* village | battle | builder */
var musicBuffers={}, musicLoading={}, musicFailed={};
var musicVoices={};             /* track -> {src,gain} currently sounding */
var musicStartedAt=0;
function desiredMusicTrack(){
  if(typeof expeditionOpen!=="undefined"&&expeditionOpen)
    return expeditionTab==="builder"?"builder":"village";
  if(mode==="attack")return "battle";
  return "village";
}
function loadMusicBuffer(track){
  if(musicBuffers[track]||musicLoading[track]||musicFailed[track])return;
  var ac=audio(); if(!ac||typeof fetch!=="function"){musicFailed[track]=true;return;}
  musicLoading[track]=true;
  fetchAudioArrayBuffer(MUSIC_FILES[track]).then(function(buf){
    return new Promise(function(res,rej){
      var p=ac.decodeAudioData(buf,res,rej);
      if(p&&p.then)p.then(res,rej);
    });
  }).then(function(decoded){
    musicBuffers[track]=decoded; musicLoading[track]=false;
    updateMusicTrack();
  }).catch(function(){ musicLoading[track]=false; musicFailed[track]=true; });
}
function fadeMusicVoice(track,to,dur,stopAfter){
  var v=musicVoices[track]; if(!v||!AC)return;
  var t=AC.currentTime;
  try{
    v.gain.gain.cancelScheduledValues(t);
    v.gain.gain.setValueAtTime(v.gain.gain.value,t);
    v.gain.gain.linearRampToValueAtTime(to,t+dur);
    if(stopAfter){v.src.stop(t+dur+0.05);delete musicVoices[track];}
  }catch(e){}
}
function updateMusicTrack(){
  if(!AC)return; /* no gesture yet — startMusic() calls us after one */
  var want=musicMuted?null:desiredMusicTrack();
  musicTrackWanted=want;
  Object.keys(musicVoices).forEach(function(track){
    if(track!==want)fadeMusicVoice(track,0,0.9,true);
  });
  if(!want){fileMusicActive=false;return;}
  if(musicFailed[want]){fileMusicActive=false;return;} /* synth fallback */
  if(!musicBuffers[want]){loadMusicBuffer(want);return;}
  if(AC.state!=="running")return;
  if(!musicVoices[want]){
    var src=AC.createBufferSource(); src.buffer=musicBuffers[want]; src.loop=true;
    var g=AC.createGain(); g.gain.value=0;
    src.connect(g); g.connect(masterGain||AC.destination); src.start();
    musicVoices[want]={src:src,gain:g};
    musicStartedAt=Date.now();
  }
  fadeMusicVoice(want,MUSIC_VOLUME,1.1,false);
  fileMusicActive=true;
}

/* ---- voice lines ---- */
var VOICE_FILES={
  "queen-deploy":"assets/audio/voice/queen-deploy.mp3.b64",
  "queen-ability":"assets/audio/voice/queen-ability.mp3.b64",
  "king-deploy":"assets/audio/voice/king-deploy.mp3.b64",
  "king-ability":"assets/audio/voice/king-ability.mp3.b64",
  "warden-deploy":"assets/audio/voice/warden-deploy.mp3.b64",
  "champion-deploy":"assets/audio/voice/champion-deploy.mp3.b64",
  "prince-deploy":"assets/audio/voice/prince-deploy.mp3.b64",
  "duke-deploy":"assets/audio/voice/duke-deploy.mp3.b64",
  "knight-deploy":"assets/audio/voice/knight-deploy.mp3.b64",
  "archer-deploy":"assets/audio/voice/archer-deploy.mp3.b64",
  "battle-start":"assets/audio/voice/battle-start.mp3.b64",
  "victory":"assets/audio/voice/victory.mp3.b64",
  "defeat":"assets/audio/voice/defeat.mp3.b64",
  "welcome":"assets/audio/voice/welcome.mp3.b64"
};
var HERO_VOICE={hero:"queen-deploy",king:"king-deploy",warden:"warden-deploy",
  champion:"champion-deploy",prince:"prince-deploy",duke:"duke-deploy"};
var voiceCache={}, voicePlaying=null, voiceLastAt=0, voiceLog=[];
var voiceBattleRef=null, voiceBattleFlags={};
var voicePending=null, voiceToken=0; /* line currently loading (async decode) */
/* decode a .mp3.b64 voice file once -> cached object URL for <audio> */
function loadVoiceUrl(name){
  if(voiceCache[name])return voiceCache[name];
  voiceCache[name]=fetchAudioArrayBuffer(VOICE_FILES[name]).then(function(buf){
    return URL.createObjectURL(new Blob([buf],{type:"audio/mpeg"}));
  }).catch(function(err){ delete voiceCache[name]; throw err; });
  return voiceCache[name];
}
function playVoice(name,priority){
  if(voiceMuted||muted||!VOICE_FILES[name])return false;
  var now=Date.now();
  if(voicePlaying&&!voicePlaying.ended&&!priority)return false; /* one at a time */
  if(voicePending&&voicePending!==name&&!priority)return false; /* loading one */
  if(now-voiceLastAt<900&&!priority)return false;               /* anti-spam */
  voiceLastAt=now; voicePending=name;
  var token=++voiceToken;
  loadVoiceUrl(name).then(function(url){
    if(token!==voiceToken)return;               /* superseded by priority line */
    voicePending=null;
    if(voiceMuted||muted)return;
    try{
      var el=new Audio(url); el.preload="auto";
      if(voicePlaying&&!voicePlaying.ended)voicePlaying.pause();
      el.volume=VOICE_VOLUME;
      var p=el.play();
      if(p&&p.catch)p.catch(function(){});
      voicePlaying=el;
      voiceLog.push(name); if(voiceLog.length>40)voiceLog.shift();
    }catch(e){}
  }).catch(function(){
    if(token===voiceToken)voicePending=null;    /* load failed: stay silent */
  });
  return true;
}
/* first-deploy-per-battle voices (knight/archer) without spam */
function battleVoiceOnce(key,name){
  if(voiceBattleRef!==battle){voiceBattleRef=battle;voiceBattleFlags={};}
  if(voiceBattleFlags[key])return false;
  if(playVoice(name)){voiceBattleFlags[key]=true;return true;}
  /* another line is speaking (e.g. battle-start): retry once shortly,
     still inside the same battle, so the first deploy is not lost */
  var ref=battle;
  setTimeout(function(){
    if(battle===ref&&!voiceBattleFlags[key]&&playVoice(name))
      voiceBattleFlags[key]=true;
  },1400);
  return false;
}
function heroDeployVoice(kind){
  if(HERO_VOICE[kind])playVoice(HERO_VOICE[kind],true);
}
function heroAbilityVoice(kind){
  if(kind==="hero")playVoice("queen-ability",true);
  else if(kind==="king")playVoice("king-ability",true);
}
/* welcome line + music start on the very first user gesture (autoplay policy) */
var audioGestureDone=false;
document.addEventListener("pointerdown",function(){
  if(audioGestureDone)return; audioGestureDone=true;
  audio(); startMusic();
  preloadSfx(["ui-click","ui-open","error","coin-collect"]);
  /* defer the rest so first tap / loading stays fast on phone data */
  var idle=window.requestIdleCallback||function(f){setTimeout(f,1800);};
  idle(function(){preloadSfx(["ui-close","build-place","build-start",
    "deploy-troop","cannon-fire","arrow-shoot","sword-swing",
    "explosion-small","building-collapse","star-earn"]);});
  if(mode==="home"&&!(typeof expeditionOpen!=="undefined"&&expeditionOpen))
    setTimeout(function(){playVoice("welcome",true);},450);
},{passive:true});
/* debug/verification hooks */
window.AoiAudio={
  playVoice:playVoice,updateMusicTrack:updateMusicTrack,
  playSfx:playSfx,preloadSfx:preloadSfx,
  sfxState:function(){return{loaded:Object.keys(sfxBuffers),
    failed:Object.keys(sfxFailed),active:sfxActive,log:sfxLog.slice()};},
  fetchAudioArrayBuffer:fetchAudioArrayBuffer,
  desiredTrack:desiredMusicTrack,
  state:function(){return{wanted:musicTrackWanted,fileActive:fileMusicActive,
    sounding:Object.keys(musicVoices),loaded:Object.keys(musicBuffers),
    failed:Object.keys(musicFailed),voiceLog:voiceLog.slice(),
    voiceMuted:voiceMuted,musicMuted:musicMuted};}
};
