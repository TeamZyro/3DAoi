/* Aoi Kingdom — Grid helpers, collision, NPC pathfinding
   Split from the original single-file game; load order matters (see index.html).
   Classic script, shared global scope — do not wrap in a module. */
"use strict";
/* ---------- grid helpers ---------- */
function tileToWorld(gx,gz){return {x:gx-GRID/2+0.5,z:gz-GRID/2+0.5};}
function buildingCenter(b){
  var t=TYPES[b.type];
  return {x:b.x-GRID/2+t.w/2, z:b.z-GRID/2+t.h/2};
}
function currentBuildings(){return mode==="home"?S.buildings:enemyBuildings;}
function canPlace(type,x,z,ignoreId,list){
  var t=TYPES[type];
  if(x<0||z<0||x+t.w>GRID||z+t.h>GRID)return false;
  var bs=list||currentBuildings();
  for(var i=0;i<bs.length;i++){
    var b=bs[i]; if(b.dead)continue;
    if(Array.isArray(ignoreId)?ignoreId.indexOf(b.id)>=0:b.id===ignoreId)continue;
    var bt=TYPES[b.type];
    if(x<b.x+bt.w&&x+t.w>b.x&&z<b.z+bt.h&&z+t.h>b.z)return false;
  }
  return true;
}
function buildingAtTile(gx,gz){
  var bs=currentBuildings();
  for(var i=0;i<bs.length;i++){
    var b=bs[i],t=TYPES[b.type];
    if(gx>=b.x&&gx<b.x+t.w&&gz>=b.z&&gz<b.z+t.h)return b;
  }
  return null;
}

/* ---------- collision + pathfinding (NPCs never walk through things) ---------- */
var QUEEN_DAIS={x:-3.2,z:1.7,r:0.95};
function isStoneTile(gx,gz){
  if(gx===21||gx===22||gz===21||gz===22)return true;              // roads
  if(gx>=17&&gx<=26&&gz>=17&&gz<=26)return true;                  // plaza
  if(gx>=15&&gx<=27&&gz>=31&&gz<=35)return true;                  // barracks/camp yard
  if(gx>=13&&gx<=30&&gz>=36&&gz<=39)return true;                  // parade ground
  if(((gx>=7&&gx<=11)||(gx>=32&&gx<=36))&&((gz>=18&&gz<=22)||(gz>=26&&gz<=30)))return true;
  if(((gx>=14&&gx<=18)||(gx>=25&&gx<=29))&&gz>=11&&gz<=15)return true;
  return false;
}
function buildOccupancy(buildings,extraCircles){
  var blocked=new Uint8Array(GRID*GRID), i, gx, gz;
  for(i=0;i<GRID;i++){blocked[i]=1;blocked[(GRID-1)*GRID+i]=1;blocked[i*GRID]=1;blocked[i*GRID+GRID-1]=1;}
  buildings.forEach(function(b){
    if(b.dead)return;
    var t=TYPES[b.type];
    for(gx=b.x;gx<b.x+t.w;gx++)for(gz=b.z;gz<b.z+t.h;gz++)
      if(gx>=0&&gz>=0&&gx<GRID&&gz<GRID)blocked[gz*GRID+gx]=1;
  });
  (extraCircles||[]).forEach(function(c){
    var r=c.r+0.25;
    for(gx=Math.max(0,Math.floor(c.x-r+GRID/2));gx<=Math.min(GRID-1,Math.floor(c.x+r+GRID/2));gx++)
      for(gz=Math.max(0,Math.floor(c.z-r+GRID/2));gz<=Math.min(GRID-1,Math.floor(c.z+r+GRID/2));gz++){
        var cx=gx-GRID/2+0.5,cz=gz-GRID/2+0.5;
        if(Math.hypot(cx-c.x,cz-c.z)<r)blocked[gz*GRID+gx]=1;
      }
  });
  // clearance penalty: tiles hugging obstacles cost more, so paths keep a gap
  var penalty=new Float32Array(GRID*GRID);
  for(gx=1;gx<GRID-1;gx++)for(gz=1;gz<GRID-1;gz++){
    if(blocked[gz*GRID+gx])continue;
    var n=0;
    for(var dx=-1;dx<=1;dx++)for(var dz=-1;dz<=1;dz++)
      if((dx||dz)&&blocked[(gz+dz)*GRID+gx+dx])n++;
    penalty[gz*GRID+gx]=n>=4?2.0:n*0.42;
  }
  return {blocked:blocked,penalty:penalty,buildings:buildings,circles:extraCircles||[]};
}
var occCache={home:{key:"",occ:null},enemy:{key:"",occ:null}};
function occupancyFor(which,buildings,extraCircles){
  var key=buildings.map(function(b){return b.id+":"+b.x+","+b.z+(b.dead?"d":"");}).join(";");
  var slot=occCache[which];
  if(slot.key!==key||!slot.occ){slot.key=key;slot.occ=buildOccupancy(buildings,extraCircles);}
  return slot.occ;
}
function homeOccupancy(){return occupancyFor("home",S.buildings,[QUEEN_DAIS]);}
function enemyOccupancy(){return occupancyFor("enemy",enemyBuildings,[]);}
/* live circles NPCs must not overlap: queen dais + ground camp figures */
function homeLiveCircles(){
  var cs=[QUEEN_DAIS];
  campFigures.forEach(function(f){
    if((f.userData.baseY||0)<0.5||f.userData.perched)
      cs.push({x:f.position.x,z:f.position.z,r:f.userData.groundR||0.58});
  });
  return cs;
}
function pointBlocked(occ,x,z,radius,excludeId){
  if(Math.abs(x)>20.7||Math.abs(z)>20.7)return true;
  var bs=occ.buildings;
  for(var i=0;i<bs.length;i++){
    var b=bs[i];if(b.dead||b.id===excludeId)continue;
    var t=TYPES[b.type];
    var minX=b.x-GRID/2-radius-0.06,maxX=b.x+t.w-GRID/2+radius+0.06;
    var minZ=b.z-GRID/2-radius-0.06,maxZ=b.z+t.h-GRID/2+radius+0.06;
    if(x>minX&&x<maxX&&z>minZ&&z<maxZ){
      var cx=Math.max(b.x-GRID/2,Math.min(b.x+t.w-GRID/2,x));
      var cz=Math.max(b.z-GRID/2,Math.min(b.z+t.h-GRID/2,z));
      if(Math.hypot(x-cx,z-cz)<radius+0.06)return true;
    }
  }
  for(var j=0;j<occ.circles.length;j++){
    var c=occ.circles[j];
    if(Math.hypot(x-c.x,z-c.z)<c.r+radius)return true;
  }
  return false;
}
/* push a circle of `radius` out of every footprint/circle; pos has x,z */
function resolveCollision(pos,buildings,circles,radius){
  for(var iter=0;iter<4;iter++){
    for(var i=0;i<buildings.length;i++){
      var b=buildings[i];if(b.dead)continue;
      var t=TYPES[b.type];
      var minX=b.x-GRID/2,maxX=b.x+t.w-GRID/2,minZ=b.z-GRID/2,maxZ=b.z+t.h-GRID/2;
      if(pos.x<minX-radius-0.1||pos.x>maxX+radius+0.1||pos.z<minZ-radius-0.1||pos.z>maxZ+radius+0.1)continue;
      var cx=Math.max(minX,Math.min(maxX,pos.x)),cz=Math.max(minZ,Math.min(maxZ,pos.z));
      var dx=pos.x-cx,dz=pos.z-cz,d=Math.hypot(dx,dz),need=radius+0.09;
      if(d>0.0001){
        if(d<need){pos.x=cx+dx/d*need;pos.z=cz+dz/d*need;}
      }else{ // centre inside the footprint: exit by the shallowest side
        var pl=pos.x-minX,pr=maxX-pos.x,pt=pos.z-minZ,pb=maxZ-pos.z;
        var m=Math.min(pl,pr,pt,pb);
        if(m===pl)pos.x=minX-need;else if(m===pr)pos.x=maxX+need;
        else if(m===pt)pos.z=minZ-need;else pos.z=maxZ+need;
      }
    }
    (circles||[]).forEach(function(c){
      var dx=pos.x-c.x,dz=pos.z-c.z,d=Math.hypot(dx,dz),need=c.r+radius;
      if(d<need){
        if(d<0.0001){pos.x=c.x+need;pos.z=c.z;}
        else{pos.x=c.x+dx/d*need;pos.z=c.z+dz/d*need;}
      }
    });
  }
  pos.x=Math.max(-20.65,Math.min(20.65,pos.x));
  pos.z=Math.max(-20.65,Math.min(20.65,pos.z));
  return pos;
}
function segmentClear(occ,x0,z0,x1,z1,radius,excludeId){
  var d=Math.hypot(x1-x0,z1-z0),steps=Math.max(1,Math.ceil(d/0.16));
  for(var i=1;i<steps;i++){
    var k=i/steps;
    if(pointBlocked(occ,x0+(x1-x0)*k,z0+(z1-z0)*k,radius,excludeId))return false;
  }
  return !pointBlocked(occ,x1,z1,radius,excludeId);
}
function nearestFreeTile(occ,gx,gz){
  gx=Math.max(1,Math.min(GRID-2,gx));gz=Math.max(1,Math.min(GRID-2,gz));
  if(!occ.blocked[gz*GRID+gx])return {gx:gx,gz:gz};
  for(var r=1;r<GRID;r++)
    for(var dx=-r;dx<=r;dx++)for(var dz=-r;dz<=r;dz++){
      if(Math.max(Math.abs(dx),Math.abs(dz))!==r)continue;
      var x=gx+dx,z=gz+dz;
      if(x<1||z<1||x>=GRID-1||z>=GRID-1)continue;
      if(!occ.blocked[z*GRID+x])return {gx:x,gz:z};
    }
  return {gx:21,gz:21};
}
/* A* over free tiles (4-dir, so corners are never cut).
   isGoal(gx,gz) picks the destination; heur(gx,gz) guides the search.
   Returns {tiles,parent,goal} or {tiles:null,parent} with the reachable set. */
function findTilePath(occ,sx,sz,isGoal,heur){
  var start=nearestFreeTile(occ,Math.floor(sx+GRID/2),Math.floor(sz+GRID/2));
  var parent=new Int32Array(GRID*GRID).fill(-2);
  var gScore=new Float32Array(GRID*GRID).fill(Infinity);
  var closed=new Uint8Array(GRID*GRID);
  var heap=[],heapF=[];
  function push(idx,f){
    heap.push(idx);heapF.push(f);
    var i=heap.length-1;
    while(i>0){var p=(i-1)>>1;if(heapF[p]<=heapF[i])break;
      var ti=heap[p];heap[p]=heap[i];heap[i]=ti;
      var tf=heapF[p];heapF[p]=heapF[i];heapF[i]=tf;i=p;}
  }
  function pop(){
    var top=heap[0],li=heap.pop(),lf=heapF.pop();
    if(heap.length){
      heap[0]=li;heapF[0]=lf;
      var i=0;
      for(;;){
        var l=i*2+1,r=l+1,m=i;
        if(l<heap.length&&heapF[l]<heapF[m])m=l;
        if(r<heap.length&&heapF[r]<heapF[m])m=r;
        if(m===i)break;
        var ti=heap[m];heap[m]=heap[i];heap[i]=ti;
        var tf=heapF[m];heapF[m]=heapF[i];heapF[i]=tf;i=m;
      }
    }
    return top;
  }
  var sIdx=start.gz*GRID+start.gx;
  parent[sIdx]=-1;gScore[sIdx]=0;
  push(sIdx,heur(start.gx,start.gz));
  var goal=-1,dirs=[[1,0],[-1,0],[0,1],[0,-1]];
  while(heap.length){
    var cur=pop();
    if(closed[cur])continue;
    closed[cur]=1;
    var cgx=cur%GRID,cgz=(cur/GRID)|0;
    if(isGoal(cgx,cgz)){goal=cur;break;}
    for(var di=0;di<4;di++){
      var nx=cgx+dirs[di][0],nz=cgz+dirs[di][1];
      if(nx<1||nz<1||nx>=GRID-1||nz>=GRID-1)continue;
      var nIdx=nz*GRID+nx;
      if(occ.blocked[nIdx]||closed[nIdx])continue;
      var step=(1+occ.penalty[nIdx])*(isStoneTile(nx,nz)?0.85:1);
      var ng=gScore[cur]+step;
      if(ng<gScore[nIdx]-0.0001){
        gScore[nIdx]=ng;parent[nIdx]=cur;
        push(nIdx,ng+heur(nx,nz));
      }
    }
  }
  if(goal<0)return {tiles:null,parent:parent,closed:closed};
  var tiles=[],cur2=goal;
  while(cur2>=0){tiles.push({gx:cur2%GRID,gz:(cur2/GRID)|0});cur2=parent[cur2];}
  tiles.reverse();
  return {tiles:tiles,parent:parent,closed:closed,goal:goal};
}
/* tile path -> smoothed world waypoints (string-pulled, collision-checked) */
function pathWaypoints(occ,tiles,fromX,fromZ,radius){
  var pts=tiles.map(function(t){return {x:t.gx-GRID/2+0.5,z:t.gz-GRID/2+0.5};});
  var out=[],cx=fromX,cz=fromZ,i=0;
  while(i<pts.length){
    var j=pts.length-1;
    while(j>i&&!segmentClear(occ,cx,cz,pts[j].x,pts[j].z,radius*0.85))j--;
    out.push(pts[j]);cx=pts[j].x;cz=pts[j].z;i=j+1;
  }
  return out;
}
/* pick a wander destination on a free tile (roads/plaza preferred) + path to it */
function pickVillagerPath(x,z){
  var occ=homeOccupancy();
  for(var attempt=0;attempt<26;attempt++){
    var gx,gz,roll=Math.random();
    if(roll<0.42){ // roads
      if(Math.random()<0.5){gx=Math.random()<0.5?21:22;gz=3+Math.floor(Math.random()*38);}
      else{gz=Math.random()<0.5?21:22;gx=3+Math.floor(Math.random()*38);}
    }else if(roll<0.68){ // plaza inside the wall ring
      gx=17+Math.floor(Math.random()*10);gz=17+Math.floor(Math.random()*10);
    }else{
      gx=3+Math.floor(Math.random()*38);gz=3+Math.floor(Math.random()*38);
    }
    if(occ.blocked[gz*GRID+gx])continue;
    var tx=gx-GRID/2+0.5,tz=gz-GRID/2+0.5;
    if(Math.hypot(tx-x,tz-z)<4.5)continue;
    if(pointBlocked(occ,tx,tz,0.32))continue;
    var res=findTilePath(occ,x,z,
      function(ax,az){return ax===gx&&az===gz;},
      function(ax,az){return Math.hypot(ax-gx,az-gz);});
    if(!res.tiles||res.tiles.length<3)continue;
    return {tx:tx,tz:tz,path:pathWaypoints(occ,res.tiles,x,z,0.32)};
  }
  return null;
}
/* after a building is placed/moved: nobody stays inside it, stale paths drop */
function relocateVillagers(){
  if(mode!=="home")return;
  var occ=homeOccupancy(),circles=homeLiveCircles();
  villagers.forEach(function(v){
    var m=v.mesh;
    if(pointBlocked(occ,m.position.x,m.position.z,0.32)){
      var t=nearestFreeTile(occ,Math.floor(m.position.x+GRID/2),Math.floor(m.position.z+GRID/2));
      m.position.x=t.gx-GRID/2+0.5;m.position.z=t.gz-GRID/2+0.5;
    }
    resolveCollision(m.position,S.buildings,circles,0.32);
    v.path=null;v.pathI=0;v.wait=Math.min(v.wait,0.4);
  });
  patrolGuards.forEach(function(gd){
    var m=gd.mesh;
    if(pointBlocked(occ,m.position.x,m.position.z,0.36)){
      var t=nearestFreeTile(occ,Math.floor(m.position.x+GRID/2),Math.floor(m.position.z+GRID/2));
      m.position.x=t.gx-GRID/2+0.5;m.position.z=t.gz-GRID/2+0.5;
    }
    resolveCollision(m.position,S.buildings,circles,0.36);
    gd.path=null;gd.pathI=0;
  });
}
function angleLerp(a,b,k){
  var d=(b-a)%(Math.PI*2);
  if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;
  return a+d*Math.min(1,k);
}

