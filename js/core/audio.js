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

/* gentle background music loop (synthesized, starts on first tap) */
var musicStarted=false, musicStep=0, musicTimer=null;
var MUSIC_CHORDS=[[261.6,329.6,392],[220,261.6,329.6],[174.6,220,261.6],[196,246.9,293.7]];
var MUSIC_MELODY=[523.3,587.3,659.3,784,659.3,587.3,523.3,440,493.9,587.3,659.3,587.3,523.3,0,440,0];
function startMusic(){
  if(musicStarted)return; var ac=audio(); if(!ac)return; musicStarted=true;
  musicTimer=setInterval(function(){
    if(musicMuted||!AC||AC.state!=="running")return;
    var bar=Math.floor(musicStep/8)%4, beat=musicStep%8;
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

