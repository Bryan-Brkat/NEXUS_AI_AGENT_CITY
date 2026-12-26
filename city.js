/* The live city on Home: traffic, train, people, screens and water on one canvas.
   Everything repeats every LOOP seconds, so the loop has no seam.
   window.CITY.mount(canvas) starts it and returns a function that stops it. */
window.CITY=(()=>{
"use strict";
const W=2581,H=1386,LOOP=24;
let cv,ctx;
const A='assets/live/';
const META={"train": [{"w": 651, "h": 407, "ang": 22.11622428894043}, {"w": 590, "h": 388, "ang": 22.522594451904297}, {"w": 598, "h": 395, "ang": 23.0438232421875}]};

const SLOTS=[
 {id:'B1',q:[[1507,148],[1550,157],[1548,198],[1508,191]],seq:['E1','E3','E2','E1'],glow:'255,120,200'},
 {id:'B2',q:[[1625,119],[1685,132],[1681,263],[1622,251]],seq:['E2','E1','E3','E2'],glow:'255,140,210'},
 {id:'B3',q:[[1707,193],[1753,206],[1753,231],[1707,218]],seq:['E5','E4','E6','E5'],glow:'255,160,120'},
 {id:'B4',q:[[1712,230],[1800,259],[1798,291],[1711,275]],seq:['E6','E5','E4','E6'],glow:'160,150,255'},
 {id:'B5',q:[[1616,399],[1714,422],[1715,457],[1613,430]],seq:['E4','E6','E5','E4'],glow:'255,140,200'},
 {id:'B6',q:[[1751,404],[1820,377],[1818,427],[1750,455]],seq:['E5','E4','E6','E5'],glow:'255,170,120'},
 {id:'B7',q:[[1260,381],[1294,394],[1296,414],[1260,402]],seq:['E5','E6','E4','E5'],glow:'255,140,200'}
];
const TICKERS=[   // slim LED strips: text scrolls a whole number of times per loop
 {q:[[1641,363],[1699,382],[1641,377.5]],txt:'NEXUS SOCIAL   ●   LIVE NOW   ●   学中   ●   JOIN THE CITY   ●   ',col:'#ffb35c',k:2},
 {q:[[1785,237],[1820,247],[1785,245]],txt:'NOW SHOWING   ●   NEXUS SOCIAL   ●   ',col:'#7fe9ff',k:2},
 {q:[[1824.5,247],[1852.5,236],[1824.5,258.5]],txt:'学中   ●   NEXUS   ●   ',col:'#ff9ad5',k:2}
];
const TOWERS=[
 {id:'T1',q:[[165,390],[244,371],[257,487],[190,508]],off:0,src:[0,0,1,0.56],glow:'70,230,210'},
 {id:'T2L',q:[[299,386],[350,399],[363,552],[311,534]],off:3,src:[0,0.08,1,1],glow:'70,230,210'},
 {id:'T2R',q:[[350,399],[409,381],[421,533],[366,552]],off:6,src:[0,0,1,1],glow:'70,230,210'}
];

const AD_SEC=6, AD_FADE=0.9, TW_FPS=4;
const FRAME_SEQ=[0,1,2,3,4,5,6,7,7,6,5,4,3,2,1,0];

/* ---------- traffic ----------
   Roads run from their far end to the roundabout. A journey is: road in, clockwise round the ring, road out.
   Every car drives at the same ground speed, so cars never catch each other up; departure times in
   TRAFFIC were searched offline so that no two vehicles ever touch. */
const ROADS={
 north:{w:11,th:-112,pts:[[935,93],[956,112],[1032,174],[1098,227],[1122,276],[1137,335],[1143,375],[1167,428],[1183,452],[1213,515],[1226,544]]},
 west:{w:11,th:180,pts:[[-60,946],[0,928],[165,879],[330,830],[440,785],[517,763],[616,736],[770,692],[840,677],[900,667],[960,658],[1020,652],[1100,645],[1142,640]]},
 ne:{w:11,th:-58,pts:[[1690,378],[1641,406],[1578,444],[1531,472],[1470,508],[1447,522],[1400,551]]},
 east:{w:11,th:-7,pts:[[1960,588],[1905,590],[1862,591],[1800,595],[1700,602],[1600,608],[1500,619],[1462,624]]},
 se:{w:11,th:68,pts:[[1745,1310],[1700,1234],[1657,1161],[1601,1072],[1568,1021],[1535,973],[1502,924],[1473,882],[1440,834],[1405,781],[1381,746]]}
};
const SOUTH=[[790,1428],[818,1386],[869,1315],[922,1242],[953,1194],[976,1168],[1008,1156],[1060,1146],[1120,1130],[1180,1106],[1230,1080],[1275,1052]];
const RING={c:[1291,638],rx:124,ry:55};
const CAR_SPEED=62;   // ground px per second at depth 1
const TRAFFIC=[["west>east",0.5,0,1],["west>north",13,2,1],["ne>se",15.2,5,1],["east>west",2.7,7,1],["south>quay",11.9,4,0],["quay>south",13.2,5,0],["south>quay",14.3,6,0],["quay>south",18.8,7,0],["west>east",17.9,0,0],["east>west",23.2,3,0],["north>se",1.8,0,0],["se>north",16.8,1,0],["ne>west",9.5,2,0],["west>ne",9.7,3,0],["east>ne",10.1,4,0],["se>west",12,5,0],["west>se",2.1,6,0],["north>east",7.5,7,0],["ne>se",13.8,0,0],["se>ne",18.7,3,0],["east>north",13.1,0,0],["west>north",15.8,1,0],["north>west",11,2,0],["ne>east",8,3,0],["east>se",8.4,4,0],["se>east",5.1,5,0],["north>ne",21.7,6,0]];   // [route, departure second, colour, bus]
// things that stand in front of the roads: shop block, rail viaduct, purple tower
const vy=x=>1138+(x-1400)*Math.tan(29.3*Math.PI/180);
const HIDE=[[[1384,835],[1424,828],[1451,869],[1447,922],[1395,922]],[[1400,952],[1482,943],[1514,988],[1514,1012],[1400,1012]],[[1467,1020],[1500,1008],[1577,1076],[1574,1112],[1467,1112]],[[1718,616],[1739,600],[1762,622]],[[1606,365],[1606,436],[1640,446],[1700,446],[1700,365]],[[1908,520],[1909,602],[1965,606],[1965,520]],[[1150,vy(1150)-20],[1240,vy(1240)-58],[2100,vy(2100)-66],[2100,vy(2100)+32],[1150,vy(1150)+28]]];
const CAR_COLS=[[205,210,205],[180,192,176],[150,156,162],[58,62,70],[150,48,44],[52,72,118],[218,178,70],[228,228,222]];
const KY=0.46, KZ=0.88;
const PED_SCALE=0.105, PC=96;   // PC: size of one walk-cycle cell in peds.webp

const WALKS=[
 {kind:'ell',c:[1290,636],rx:72,ry:29,n:2},
 {kind:'seg',a:[855,937],b:[960,982],n:2},
 {kind:'seg',a:[435,764],b:[545,754],n:1},
 {kind:'seg',a:[1468,470],b:[1538,431],n:2},
 {kind:'seg',a:[1481,850],b:[1525,918],n:1},
 {kind:'seg',a:[1549,937],b:[1594,1019],n:1},
 {kind:'seg',a:[2067,704],b:[2102,690],n:1},
 {kind:'seg',a:[1425,772],b:[1465,827],n:1},
 {kind:'seg',a:[1645,500],b:[1740,487],n:1}
];

const TRACK_ANG=29.3*Math.PI/180, TRACK_M=[1118,1138-282*Math.tan(TRACK_ANG)], TRAIN_LIFT=11;
const TD=[Math.cos(TRACK_ANG),Math.sin(TRACK_ANG)];
const TRACK_END=[1880,1138+480*Math.tan(TRACK_ANG)];
const TS=0.18;

const rnd=(function(s){return function(){s=(s*1664525+1013904223)>>>0;return s/4294967296}})(20261224);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const smooth=x=>x*x*(3-2*x);
const TAU=Math.PI*2;
function tri(x){x=x-Math.floor(x);return x<.5?x*2:2-x*2}
const load=n=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(new Error('City image missing: '+n));i.src=A+n+'?v=1'});   // raise v when images change

function drawTri(c,img,s0,s1,s2,d0,d1,d2){
 const [x0,y0]=s0,[x1,y1]=s1,[x2,y2]=s2,[u0,v0]=d0,[u1,v1]=d1,[u2,v2]=d2;
 const D=x0*(y1-y2)+x1*(y2-y0)+x2*(y0-y1); if(Math.abs(D)<1e-9)return;
 const a=(u0*(y1-y2)+u1*(y2-y0)+u2*(y0-y1))/D, b=(v0*(y1-y2)+v1*(y2-y0)+v2*(y0-y1))/D;
 const cc=(u0*(x2-x1)+u1*(x0-x2)+u2*(x1-x0))/D, d=(v0*(x2-x1)+v1*(x0-x2)+v2*(x1-x0))/D;
 const e=(u0*(x1*y2-x2*y1)+u1*(x2*y0-x0*y2)+u2*(x0*y1-x1*y0))/D, f=(v0*(x1*y2-x2*y1)+v1*(x2*y0-x0*y2)+v2*(x0*y1-x1*y0))/D;
 const gx=(u0+u1+u2)/3, gy=(v0+v1+v2)/3, g=0.6;
 const ex=(u,v)=>[u+Math.sign(u-gx)*g, v+Math.sign(v-gy)*g];
 c.save(); c.beginPath(); let p=ex(u0,v0); c.moveTo(p[0],p[1]); p=ex(u1,v1); c.lineTo(p[0],p[1]); p=ex(u2,v2); c.lineTo(p[0],p[1]); c.closePath(); c.clip();
 c.transform(a,b,cc,d,e,f); c.drawImage(img,0,0); c.restore();
}
function warpToQuad(img,q,src){
 const xs=q.map(p=>p[0]),ys=q.map(p=>p[1]);
 const bx=Math.floor(Math.min(...xs))-3,by=Math.floor(Math.min(...ys))-3;
 const bw=Math.ceil(Math.max(...xs))-bx+3,bh=Math.ceil(Math.max(...ys))-by+3;
 const oc=document.createElement('canvas'); oc.width=bw; oc.height=bh; const c=oc.getContext('2d');
 const qw=(Math.hypot(q[1][0]-q[0][0],q[1][1]-q[0][1])+Math.hypot(q[2][0]-q[3][0],q[2][1]-q[3][1]))/2;
 const qh=(Math.hypot(q[3][0]-q[0][0],q[3][1]-q[0][1])+Math.hypot(q[2][0]-q[1][0],q[2][1]-q[1][1]))/2;
 const r=src||[0,0,1,1], RX=img.width*r[0], RY=img.height*r[1], RW=img.width*(r[2]-r[0]), RH=img.height*(r[3]-r[1]);
 const qa=qw/qh, ia=RW/RH; let sx=RX,sy=RY,sw=RW,sh=RH;
 if(ia>qa){sw=RH*qa;sx=RX+(RW-sw)/2}else{sh=RW/qa;sy=RY+(RH-sh)/2}
 const N=6, P=(u,v)=>{const t=[q[0][0]+(q[1][0]-q[0][0])*u,q[0][1]+(q[1][1]-q[0][1])*u],b=[q[3][0]+(q[2][0]-q[3][0])*u,q[3][1]+(q[2][1]-q[3][1])*u];return[t[0]+(b[0]-t[0])*v-bx,t[1]+(b[1]-t[1])*v-by]};
 const S=(u,v)=>[sx+sw*u,sy+sh*v];
 for(let i=0;i<N;i++)for(let j=0;j<N;j++){
  const u0=i/N,u1=(i+1)/N,v0=j/N,v1=(j+1)/N;
  drawTri(c,img,S(u0,v0),S(u1,v0),S(u1,v1),P(u0,v0),P(u1,v0),P(u1,v1));
  drawTri(c,img,S(u0,v0),S(u1,v1),S(u0,v1),P(u0,v0),P(u1,v1),P(u0,v1));
 }
 // screen finish: fine scanlines that follow the panel's slope, glass sheen, darker rim
 const ang=Math.atan2(q[1][1]-q[0][1],q[1][0]-q[0][0]);
 c.save();c.translate(-bx,-by);c.beginPath();q.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.clip();
 c.save();c.translate(q[0][0],q[0][1]);c.rotate(ang);c.fillStyle='rgba(0,0,0,0.16)';for(let y=-200;y<400;y+=2)c.fillRect(-200,y,600,0.8);c.restore();
 const cx=(q[0][0]+q[2][0])/2, cy=(q[0][1]+q[2][1])/2;
 const sg=c.createLinearGradient(q[0][0],q[0][1],q[2][0],q[2][1]);sg.addColorStop(0,'rgba(255,255,255,0.10)');sg.addColorStop(0.35,'rgba(255,255,255,0)');sg.addColorStop(1,'rgba(0,0,0,0.18)');c.fillStyle=sg;c.fillRect(bx,by,bw,bh);
 c.strokeStyle='rgba(0,0,0,0.55)';c.lineWidth=1.4;c.beginPath();q.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.stroke();
 c.restore();
 c.globalCompositeOperation='destination-in'; c.beginPath(); q.forEach((p,i)=>i?c.lineTo(p[0]-bx,p[1]-by):c.moveTo(p[0]-bx,p[1]-by)); c.closePath(); c.fillStyle='#fff'; c.fill();
 return {cv:oc,x:bx,y:by,w:bw,h:bh};
}

const POOLS=[{x:260,y:230,r:230,c:'90,190,255',a:0.12,k:1,ph:0.1},{x:220,y:1080,r:260,c:'80,160,255',a:0.11,k:2,ph:0.5},{x:470,y:1240,r:200,c:'120,140,255',a:0.10,k:1,ph:0.8},{x:1290,y:850,r:130,c:'110,200,255',a:0.12,k:2,ph:0.3},{x:1450,y:1240,r:130,c:'110,170,255',a:0.10,k:1,ph:0.6},{x:1890,y:520,r:140,c:'210,120,255',a:0.12,k:2,ph:0.2}];
// glint positions, sampled only from the traced water
const GLINTS=[[222,1234],[583,135],[415,210],[147,1366],[457,1012],[344,207],[28,373],[684,240],[532,1264],[183,1210],[660,1372],[403,1246],[360,1266],[387,1234],[338,209],[110,346],[1,441],[21,1257],[642,230],[456,1025],[10,833],[501,181],[299,1148],[511,147],[1299,851],[346,1229],[128,1074],[276,1233],[303,1333],[474,1244],[387,1218],[353,177],[570,145],[314,958],[396,1278],[68,343],[482,1364],[294,985],[4,1085],[203,1267],[236,1063],[18,1352],[454,142],[447,1318],[56,421],[335,1118],[498,1375],[378,1281],[44,1323],[573,1311],[11,725],[312,182],[183,1022],[466,986],[616,267],[62,1139],[316,1060],[445,1034],[402,1260],[313,972],[8,500],[472,254],[89,140],[32,1150],[624,800],[154,130],[687,1384],[323,1262],[209,975],[351,1225],[170,990],[99,247],[60,1200],[1413,1257],[498,272],[179,1034],[1482,1308],[631,178],[1963,332],[467,275],[393,139],[119,1193],[182,1150],[318,1063],[196,1362],[393,1022],[513,1345],[404,918],[1055,701],[247,1209],[203,1058],[278,948],[153,855],[232,1022],[441,1096],[173,1162],[81,1018],[54,237],[238,261],[353,1163],[264,1243],[369,1367],[407,283],[27,1195],[721,226],[448,1204],[402,929],[30,779],[341,1236],[456,189],[64,862],[348,1076],[401,1168],[70,1384],[14,791],[162,1050],[199,1276],[103,495],[279,1226],[74,475],[1011,695],[390,1157],[1951,458],[353,269],[409,1114],[72,1323],[456,1299],[275,273],[8,693],[56,1196],[251,1059],[76,483],[193,229],[191,1165],[177,1303],[36,379],[165,1183],[439,1095],[385,1033],[318,165],[551,1288],[120,1273],[70,342],[286,974],[147,1222],[538,1291],[63,183],[397,1116],[468,1231],[1342,1202],[346,161],[322,1131],[468,289],[455,1377],[384,1045],[428,1219],[581,1334],[469,1334],[109,1299],[499,186],[481,218],[376,1073],[320,1160],[20,245],[1851,532],[32,1223],[364,260],[363,158],[461,177],[46,1096],[281,1207],[83,1088],[162,1293],[392,1330],[623,816],[152,996],[424,1036],[50,1026],[202,1237],[98,1321],[63,1228],[90,1333],[12,362],[301,1329],[230,1381],[467,1227],[78,335],[85,406],[184,1075],[1059,688],[24,689],[2,377],[273,1329],[469,254],[385,204],[67,1145],[79,815],[227,1133],[402,206],[232,1258],[346,961],[1849,544],[1544,1304],[197,213],[565,1349],[482,131],[69,1010],[28,1253],[378,1071],[307,254],[358,1090],[267,1065],[317,235],[92,1353],[199,264],[505,885],[488,1238],[666,234],[182,1069],[256,1327],[679,786],[1530,1313],[370,158],[275,1103],[11,359],[198,1273],[338,976],[302,1014],[310,1213],[552,163],[264,1019],[384,253],[375,984],[31,1150],[282,1124],[17,680],[568,260],[589,145],[176,187],[277,241],[96,487],[219,154],[67,1211],[103,207],[332,159],[76,1108],[77,1027],[490,959],[261,1335],[80,461],[238,1189],[342,1077],[49,1293],[44,1162],[295,1289],[176,1056],[39,1356],[357,1297],[125,1236],[21,1104],[426,896],[26,1220],[420,143],[636,263],[254,1207],[291,1098],[254,1216],[452,1307],[224,1130],[278,252],[1467,1292],[279,196],[369,254],[275,1297],[157,1362],[125,1338],[94,362],[398,247],[619,813],[576,290],[4,481],[39,1349],[52,1149],[667,219],[420,1090],[457,1305],[121,246],[877,638],[1920,502],[332,1039],[488,1304],[321,1225],[217,1226],[393,1367],[381,224],[161,1008],[1800,550],[207,1119],[220,1167],[523,311],[629,136],[344,1168],[59,364],[55,1265],[218,275],[430,228],[398,930],[3,1128],[500,278],[1302,758],[223,181],[321,1127],[134,149],[93,1147],[70,450],[484,245],[46,1290],[221,1314],[404,302],[433,207],[8,268],[579,158],[414,1356],[588,135],[538,1267],[358,915],[296,1040],[87,1084],[1522,1290],[150,139],[108,226],[295,1125],[1501,1279],[77,817],[181,993],[234,1356],[15,836],[472,1308],[271,1239],[494,305],[588,1367],[1452,1263],[259,1309],[354,936],[142,1112],[455,992],[94,1272],[572,1354],[596,186],[42,685],[4,290],[605,238],[283,194],[453,337],[312,1170],[9,1176],[441,1072],[386,220],[244,1070],[234,1298],[286,1084],[461,1379],[365,272],[53,251],[547,240],[130,1071],[521,223],[385,157],[283,984],[470,1005],[376,216],[587,236],[188,130],[537,882],[263,207],[103,493],[42,1145],[135,1014],[394,1218],[299,1284],[352,1322],[392,202],[72,176],[41,1024],[36,351],[268,1065],[217,1102],[451,150],[467,1040],[1321,890],[125,1202],[205,1284],[364,1109],[30,1312],[145,1339],[113,280],[391,1018],[235,1198],[65,163],[67,1232],[127,1290],[32,238],[29,689],[1505,1282],[489,1310],[371,954],[479,169],[293,972],[398,305],[139,1283],[349,1352],[89,1130],[348,1129],[334,269],[140,1150],[85,1066],[237,266],[633,256],[1050,685],[111,225],[84,1201],[85,287],[219,1017],[225,1083],[364,1291],[55,1118],[143,1046],[84,1166],[172,1342],[460,1325],[153,175],[564,1378],[629,208],[462,1330],[355,218],[1390,1228],[1243,767],[468,151],[375,1224],[341,1003],[1414,1260],[529,278],[26,156],[8,1070],[89,423],[831,603],[52,815],[645,1362],[138,1183],[218,129],[71,1149],[79,801],[271,1202],[327,1146],[268,244],[203,204],[424,208],[588,197],[30,342],[307,1086],[66,393],[5,129],[496,244],[181,151],[367,1273],[500,1272],[502,197],[459,1263],[528,904],[93,1327],[0,391],[113,218],[140,1118],[1340,953],[328,211],[300,1353],[407,241],[15,1292],[583,1318],[418,931],[154,1369],[491,1004],[415,1068],[144,1368],[60,304],[212,1357],[608,196],[1794,542],[66,187],[13,226],[437,1087],[144,1273],[362,912],[399,972],[367,1122],[489,1381],[387,929],[520,1277],[285,1315],[145,161],[604,1359],[132,153],[179,161],[1496,1314],[386,980],[406,170],[592,1322],[45,825],[188,249],[418,222],[335,1257],[59,341],[135,1178],[33,211],[38,386],[632,166],[434,1110],[94,1374],[656,186],[564,1315],[1094,717],[217,1163],[876,616],[214,1206],[395,1149],[150,1331],[250,253],[356,1121],[249,277],[527,183],[169,1128],[232,134],[118,1101],[163,1357],[1487,1291],[129,237],[23,368],[364,241],[347,1324],[502,932],[306,1145],[402,1083],[410,1382],[429,1279],[406,1336],[872,632],[478,1356],[248,1088],[363,215],[313,1305],[133,1311],[97,1051],[302,255],[605,241],[362,1366],[279,1270],[427,1205],[455,164],[718,525],[1074,686],[224,1003],[208,200],[323,1349],[558,294],[423,184],[93,481],[1534,1309],[165,206],[460,224],[379,1126],[429,350],[619,1327],[43,377],[56,424],[176,1291],[1500,1302],[516,292],[215,234],[206,1193],[493,958],[679,1368],[283,1131],[598,193],[95,1367],[1104,694],[332,1323],[297,1038],[309,972],[457,192],[232,1201],[451,1291],[428,893],[468,1254],[1061,699],[489,238],[417,196],[42,194],[62,1190],[70,1282],[469,181],[110,1246],[323,1170],[46,1260],[48,1313],[1098,695],[168,1132],[10,1032],[189,1295],[511,1352],[605,274],[292,974],[320,1269],[179,999],[222,1079],[348,1332],[593,203],[723,769],[420,1272],[538,274],[99,364]];
let glintSpr=[];
let I={},slots=[],towers=[],cars=[],walkers=[],streaks=[],waterLayer;
function smoothPts(p,N){const o=[];for(let i=0;i<p.length-1;i++){const p0=p[Math.max(0,i-1)],p1=p[i],p2=p[i+1],p3=p[Math.min(p.length-1,i+2)];
 for(let j=0;j<N;j++){const u=j/N,u2=u*u,u3=u2*u;const f=(a,b,c,d)=>0.5*((2*b)+(-a+c)*u+(2*a-5*b+4*c-d)*u2+(-a+3*b-3*c+d)*u3);o.push([f(p0[0],p1[0],p2[0],p3[0]),f(p0[1],p1[1],p2[1],p3[1])])}}
 o.push(p[p.length-1]);return o}

const ROUTES={};
function offsetLeft(pts,w){return pts.map((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)];let gx=b[0]-a[0],gy=(b[1]-a[1])/KY;const l=Math.hypot(gx,gy)||1;gx/=l;gy/=l;const o=w*depth(p[1]);return[p[0]+gy*o,p[1]-gx*o*KY]})}
function bridgePts(p,dp,q,dq,n){const L=Math.hypot(q[0]-p[0],q[1]-p[1])*0.5,o=[];const a=[p[0]+dp[0]*L,p[1]+dp[1]*L],b=[q[0]-dq[0]*L,q[1]-dq[1]*L];
 for(let i=1;i<n;i++){const u=i/n,v=1-u,f=k=>v*v*v*p[k]+3*v*v*u*a[k]+3*v*u*u*b[k]+u*u*u*q[k];o.push([f(0),f(1)])}return o}
const unit=(a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y)||1;return[x/l,y/l]};
const ringAt=th=>[RING.c[0]+Math.cos(th)*RING.rx,RING.c[1]+Math.sin(th)*RING.ry], ringDir=th=>unit(ringAt(th-0.01),ringAt(th+0.01));
function timed(pts){ // cumulative driving time along the points
 const T=[0];for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];T.push(T[i-1]+Math.hypot(b[0]-a[0],(b[1]-a[1])/KY)/(CAR_SPEED*depth((a[1]+b[1])/2)))}
 return{pts,T,D:T[T.length-1]}}
function buildRoutes(){
 const names=Object.keys(ROADS), D2=Math.PI/180;
 for(const a of names)for(const b of names){ if(a===b)continue;
  const A=offsetLeft(smoothPts(ROADS[a].pts,10),ROADS[a].w), B=offsetLeft(smoothPts(ROADS[b].pts,10).reverse(),ROADS[b].w);
  const t0=(ROADS[a].th+17)*D2; let t1=(ROADS[b].th-17)*D2; while(t1<t0+0.02)t1+=TAU;
  const arc=[],n=Math.max(2,Math.ceil((t1-t0)/0.06));for(let i=0;i<=n;i++)arc.push(ringAt(t0+(t1-t0)*i/n));
  const m=A.length-1;
  ROUTES[a+'>'+b]=timed([...A,...bridgePts(A[m],unit(A[m-1],A[m]),arc[0],ringDir(t0),10),...arc,...bridgePts(arc[n],ringDir(t1),B[0],unit(B[0],B[1]),10),...B]);
 }
 const S=smoothPts(SOUTH,10);ROUTES['south>quay']=timed(offsetLeft(S,9));ROUTES['quay>south']=timed(offsetLeft(S.slice().reverse(),9));
}
function carAt(R,age){ // position and heading, averaged over a short stretch so the nose swings smoothly
 const f=s=>{s=clamp(s,0,R.D);let lo=1,hi=R.T.length-1;while(lo<hi){const m=(lo+hi)>>1;if(R.T[m]<s)lo=m+1;else hi=m}
  const u=(s-R.T[lo-1])/((R.T[lo]-R.T[lo-1])||1),a=R.pts[lo-1],b=R.pts[lo];return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]};
 const p=f(age),a=f(age-0.14),b=f(age+0.14);let gx=b[0]-a[0],gy=(b[1]-a[1])/KY;const l=Math.hypot(gx,gy)||1;
 return{x:p[0],y:p[1],gx:gx/l,gy:gy/l}}
async function init(){
 const names=['plate_on.webp','plate_off.webp','water.webp','peds.webp','train0.webp','train1.webp','train2.webp'];
 for(let i=1;i<=6;i++)names.push('ad_E'+i+'.webp'); names.push('mast.webp','star_on.webp','star_off.webp','occ_on.webp','occ_off.webp'); for(let i=1;i<=8;i++)names.push('tw_F'+i+'.webp');
 const imgs=await Promise.all(names.map(load)); names.forEach((n,i)=>I[n.replace(/\.\w+$/,'')]=imgs[i]);
 slots=SLOTS.map(s=>({...s,cache:{}}));
 slots.forEach(s=>{new Set(s.seq).forEach(a=>s.cache[a]=warpToQuad(I['ad_'+a],s.q))});
 towers=TOWERS.map(t=>({...t,cache:[...Array(8)].map((_,k)=>warpToQuad(I['tw_F'+(k+1)],t.q,t.src))}));
 for(const [gx,gy] of GLINTS){const z=0.45+0.75*gy/H;streaks.push({x:gx,y:gy,w:(9+rnd()*16)*z,h:(1.4+rnd()*1.2)*z,k:1+Math.floor(rnd()*4),ph:rnd(),a:.10+rnd()*.24,s:rnd()<.75?0:1})}
 glintSpr=['165,215,255','255,222,170'].map(col=>{const g=document.createElement('canvas');g.width=64;g.height=16;const q=g.getContext('2d');q.translate(32,8);q.scale(1,0.25);const r=q.createRadialGradient(0,0,0,0,0,32);r.addColorStop(0,'rgba('+col+',1)');r.addColorStop(1,'rgba('+col+',0)');q.fillStyle=r;q.fillRect(-32,-32,64,64);return g});
 waterLayer=document.createElement('canvas');waterLayer.width=W>>1;waterLayer.height=H>>1;   // half size: the glints are soft, and phones stay smooth
 buildRoutes();
 cars=TRAFFIC.map(([route,t0,c,big])=>({route,t0,col:CAR_COLS[c],big:!!big}));
 WALKS.forEach((w,wi)=>{if(w.kind==='seg'){const len=Math.hypot(w.b[0]-w.a[0],w.b[1]-w.a[1]);w.k=Math.max(1,Math.round(264/len));}
  for(let n=0;n<w.n;n++){
  walkers.push({w,ph:n/w.n+rnd()*.2,person:(wi*2+n)%6,fo:Math.floor(rnd()*8),dirflip:n%2});}});
}

function drawWater(t){
 const c=waterLayer.getContext('2d');c.setTransform(0.5,0,0,0.5,0,0);c.globalCompositeOperation='source-over';c.clearRect(0,0,W,H);
 for(const s of streaks){const a=s.a*(0.5+0.5*Math.sin(TAU*(s.k*t/LOOP+s.ph)));if(a<0.02)continue;
  c.globalAlpha=a;const dx=Math.sin(TAU*(t/LOOP+s.ph))*6;c.drawImage(glintSpr[s.s],s.x+dx-s.w,s.y-s.h*1.5,s.w*2,s.h*3)}
 c.globalAlpha=1;
 for(const p of POOLS){const a=p.a*(0.55+0.45*Math.sin(TAU*(p.k*t/LOOP+p.ph)));const x=p.x+Math.sin(TAU*(t/LOOP+p.ph))*14;
  const g=c.createRadialGradient(x,p.y,0,x,p.y,p.r);g.addColorStop(0,'rgba('+p.c+','+a.toFixed(3)+')');g.addColorStop(1,'rgba('+p.c+',0)');c.fillStyle=g;c.save();c.translate(x,p.y);c.scale(1,0.35);c.translate(-x,-p.y);c.fillRect(x-p.r,p.y-p.r,p.r*2,p.r*2);c.restore()}
 c.globalCompositeOperation='destination-in';c.drawImage(I.water,0,0,W,H);
 ctx.globalCompositeOperation='lighter';ctx.globalAlpha=1;ctx.drawImage(waterLayer,0,0,W,H);ctx.globalCompositeOperation='source-over';
}
function drawScreens(t){
 slots.forEach((s,i)=>{
  const tt=t+i*1.7, step=Math.floor(tt/AD_SEC), fr=(tt%AD_SEC);
  const a=s.seq[step%4], b=s.seq[(step+1)%4];
  const ft=clamp((fr-(AD_SEC-AD_FADE))/AD_FADE,0,1);
  const flick=0.93+0.045*Math.sin(TAU*(173*t/LOOP+i))+0.025*Math.sin(TAU*(61*t/LOOP+i*2));
  const A=s.cache[a],B=s.cache[b];
  ctx.globalAlpha=flick;ctx.drawImage(A.cv,A.x,A.y);
  if(ft>0){ctx.globalAlpha=flick*smooth(ft);ctx.drawImage(B.cv,B.x,B.y)}
  const cx=s.q.reduce((p,q)=>p+q[0],0)/4,cy=s.q.reduce((p,q)=>p+q[1],0)/4,R=Math.max(A.w,A.h)*1.4;
  const g=ctx.createRadialGradient(cx,cy,2,cx,cy,R);g.addColorStop(0,'rgba('+s.glow+','+(0.22*flick).toFixed(3)+')');g.addColorStop(1,'rgba('+s.glow+',0)');
  ctx.globalCompositeOperation='lighter';ctx.globalAlpha=1;ctx.fillStyle=g;ctx.fillRect(cx-R,cy-R,R*2,R*2);ctx.globalCompositeOperation='source-over';
 });
 ctx.globalAlpha=1;
}
function drawTickers(t){
 for(const s of TICKERS){const [a,b,d]=s.q, h=20, w=Math.round(h*Math.hypot(b[0]-a[0],b[1]-a[1])/Math.hypot(d[0]-a[0],d[1]-a[1]));
  ctx.save();ctx.transform((b[0]-a[0])/w,(b[1]-a[1])/w,(d[0]-a[0])/h,(d[1]-a[1])/h,a[0],a[1]);
  ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();ctx.fillStyle='#0b0a12';ctx.fillRect(0,0,w,h);
  ctx.font='bold 14px Arial';ctx.textBaseline='middle';ctx.fillStyle=s.col;const tw=ctx.measureText(s.txt).width;
  for(let x=-(t/LOOP*s.k%1)*tw;x<w;x+=tw)ctx.fillText(s.txt,x,h/2+1);
  ctx.restore();}
}
function drawTowers(t){
 towers.forEach((tw,i)=>{
  const f=t*TW_FPS+tw.off, k=Math.floor(f), fr=f-k;
  const A=tw.cache[FRAME_SEQ[((k%16)+16)%16]],B=tw.cache[FRAME_SEQ[(((k+1)%16)+16)%16]];
  const flick=0.95+0.03*Math.sin(TAU*(97*t/LOOP+i*3));
  ctx.globalAlpha=flick;ctx.drawImage(A.cv,A.x,A.y);
  ctx.globalAlpha=flick*smooth(fr);ctx.drawImage(B.cv,B.x,B.y);
  const cx=tw.q.reduce((p,q)=>p+q[0],0)/4,cy=tw.q.reduce((p,q)=>p+q[1],0)/4,R=90;
  const g=ctx.createRadialGradient(cx,cy,4,cx,cy,R);g.addColorStop(0,'rgba('+tw.glow+',0.16)');g.addColorStop(1,'rgba('+tw.glow+',0)');
  ctx.globalCompositeOperation='lighter';ctx.globalAlpha=1;ctx.fillStyle=g;ctx.fillRect(cx-R,cy-R,R*2,R*2);ctx.globalCompositeOperation='source-over';
 });
 ctx.globalAlpha=1;
}
function drawTrain(t){
 const trainLen=3*112, Lp=Math.hypot(TRACK_END[0]-TRACK_M[0],TRACK_END[1]-TRACK_M[1]);
 const sHead=-12+(Lp+trainLen+40)*(t/LOOP);
 ctx.save();
 const n=[-TD[1],TD[0]],M=[TRACK_M[0]-TD[0]*70,TRACK_M[1]-TD[1]*70],F=3200,Wd=500;
 ctx.beginPath();ctx.moveTo(M[0]+n[0]*Wd,M[1]+n[1]*Wd);ctx.lineTo(M[0]+TD[0]*F+n[0]*Wd,M[1]+TD[1]*F+n[1]*Wd);
 ctx.lineTo(M[0]+TD[0]*F-n[0]*Wd,M[1]+TD[1]*F-n[1]*Wd);ctx.lineTo(M[0]-n[0]*Wd,M[1]-n[1]*Wd);ctx.closePath();ctx.clip();
 let cursor=sHead;
 for(let k=0;k<3;k++){
  const m=META.train[k], len=0.96*m.w*TS, c=cursor-len/2;
  const px=TRACK_M[0]+TD[0]*c+TD[1]*TRAIN_LIFT, py=TRACK_M[1]+TD[1]*c-TD[0]*TRAIN_LIFT;
  ctx.save();ctx.translate(px,py);ctx.rotate(TRACK_ANG-m.ang*Math.PI/180);
  ctx.drawImage(I['train'+k],-m.w*TS/2,-m.h*TS/2,m.w*TS,m.h*TS);ctx.restore();
  cursor-=len-9;
 }
 ctx.restore();
 const off=0.5-0.5*Math.cos(TAU*3*t/LOOP);
 ctx.drawImage(I.occ_on,950,820);ctx.globalAlpha=off*0.95;ctx.drawImage(I.occ_off,950,820);ctx.globalAlpha=1;
}
const depth=y=>clamp(0.62+0.42*y/900,0.62,1.08);   // things further up the picture are further away
function drawCar(cx,cy,fx,fy,car,alpha){
 const Z=depth(cy);
 const CS=1.25*Z, L=(car.big?15.5:11)*CS, Wd=(car.big?6.6:5.2)*CS, H=(car.big?8.5:3.6)*CS, rx=-fy, ry=fx;
 const P=(f,r,z)=>[cx+(fx*f+rx*r), cy+(fy*f+ry*r)*KY - z*KZ];
 const g0=car.col, col=[g0[0]*0.80,g0[1]*0.85,g0[2]*0.97];               // night grade
 const C=(k,a=1)=>'rgba('+(Math.min(255,col[0]*k)|0)+','+(Math.min(255,col[1]*k)|0)+','+(Math.min(255,col[2]*k)|0)+','+a+')';
 const poly=(q,fill)=>{ctx.fillStyle=fill;ctx.beginPath();q.forEach((p,k)=>k?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fill()};
 const lgrad=(p0,p1,stops)=>{const g=ctx.createLinearGradient(p0[0],p0[1],p1[0],p1[1]);stops.forEach(s=>g.addColorStop(s[0],s[1]));return g};
 ctx.globalAlpha=alpha;
 // soft contact shadow
 {const p=P(-1,0,0);ctx.save();ctx.translate(p[0],p[1]+1.5);ctx.rotate(Math.atan2(fy*KY,fx));ctx.scale(1,Math.hypot(fx*KY,fy)<0.01?1:0.55);
  const g=ctx.createRadialGradient(0,0,2,0,0,L*1.35);g.addColorStop(0,'rgba(0,0,0,0.55)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(-L*1.4,-L*1.4,L*2.8,L*2.8);ctx.restore();}
 // which sides face the camera (screen-down normals)
 const sideR = ry>0 ? 1 : -1;            // +r side visible if its normal points down-screen
 const frontVis = fy>0;
 // wheels on visible side
 ctx.fillStyle='rgb(14,15,18)';
 for(const f of [-L*0.62,L*0.62]){const p=P(f,sideR*Wd*0.98,1.6);ctx.beginPath();ctx.ellipse(p[0],p[1],2.3,1.9,0,0,TAU);ctx.fill()}
 // generic box face helper
 function faceQ(fA,rA,fB,rB,z0,z1){return [P(fA,rA,z0),P(fB,rB,z0),P(fB,rB,z1),P(fA,rA,z1)]}
 // skirt (dark lower trim)
 poly(faceQ(-L,sideR*Wd,L,sideR*Wd,0.9,2.2),'rgb(28,30,36)');
 poly(faceQ(frontVis?L:-L,Wd,frontVis?L:-L,-Wd,0.9,2.2),'rgb(24,26,31)');
 // body sides with vertical paint gradient
 {const q=faceQ(-L,sideR*Wd,L,sideR*Wd,2.2,H);const m0=P(0,sideR*Wd,2.2),m1=P(0,sideR*Wd,H);
  poly(q,lgrad(m0,m1,[[0,C(0.55)],[0.7,C(0.92)],[1,C(1.08)]]));
  // body pinstripe like the train's lower band
  poly(faceQ(-L*0.96,sideR*Wd*1.001,L*0.96,sideR*Wd*1.001,2.9,3.3),'rgba(20,22,28,0.55)');}
 {const fe=frontVis?L:-L;const q=faceQ(fe,Wd,fe,-Wd,2.2,H);const m0=P(fe,0,2.2),m1=P(fe,0,H);poly(q,lgrad(m0,m1,[[0,C(0.45)],[1,C(0.85)]]));
  // grille / rear panel
  if(frontVis)poly(faceQ(fe*1.001,Wd*0.45,fe*1.001,-Wd*0.45,2.5,3.6),'rgba(15,16,20,0.8)');}
 // body top (hood + trunk) with lengthwise sheen
 {const q=[P(L,Wd,H),P(L,-Wd,H),P(-L,-Wd,H),P(-L,Wd,H)];poly(q,lgrad(P(-L,0,H),P(L,0,H),[[0,C(0.88)],[0.5,C(1.12)],[1,C(0.95)]]));
  // highlight along top edges of visible side
  ctx.strokeStyle='rgba(255,255,255,0.28)';ctx.lineWidth=0.7;ctx.beginPath();let p=P(-L,sideR*Wd,H);ctx.moveTo(p[0],p[1]);p=P(L,sideR*Wd,H);ctx.lineTo(p[0],p[1]);ctx.stroke();}
 // cabin / window band
 const cf0=car.big?-L*0.98:-L*0.5, cf1=car.big?L*0.98:L*0.38, cw=Wd*(car.big?0.99:0.84), ch=car.big?0:3.4*CS;
 if(!car.big){
  {const q=faceQ(cf0,sideR*cw,cf1,sideR*cw,H,H+ch);poly(q,'rgb(18,24,34)');
   // warm lit windows (two panes) like the train
   for(const [a,b] of [[cf0+1.2,(cf0+cf1)/2-0.6],[(cf0+cf1)/2+0.6,cf1-1.2]]){poly(faceQ(a,sideR*cw*1.002,b,sideR*cw*1.002,H+0.7,H+ch-0.6),'rgba(255,196,120,0.32)')}}
  {const fe=frontVis?cf1:cf0;poly(faceQ(fe,cw,fe,-cw,H,H+ch),lgrad(P(fe,0,H),P(fe,0,H+ch),[[0,'rgb(20,28,40)'],[1,'rgb(60,78,100)']]));}
  {const q=[P(cf1,cw,H+ch),P(cf1,-cw,H+ch),P(cf0,-cw,H+ch),P(cf0,cw,H+ch)];poly(q,lgrad(P(cf0,-cw,H+ch),P(cf1,cw,H+ch),[[0,C(0.95)],[0.55,C(1.2)],[1,C(1.0)]]));
   ctx.strokeStyle='rgba(255,255,255,0.22)';ctx.lineWidth=0.6;ctx.beginPath();let p=P(cf0,sideR*cw,H+ch);ctx.moveTo(p[0],p[1]);p=P(cf1,sideR*cw,H+ch);ctx.lineTo(p[0],p[1]);ctx.stroke();}
 } else {
  // bus/van: window band cut into the body side + roof unit like the train
  poly(faceQ(-L*0.9,sideR*Wd*1.002,L*0.9,sideR*Wd*1.002,H*0.52,H*0.84),'rgb(18,24,34)');
  for(let k=0;k<4;k++){const a=-L*0.86+k*(L*1.72/4)+0.8,b=a+L*1.72/4-1.6;poly(faceQ(a,sideR*Wd*1.004,b,sideR*Wd*1.004,H*0.56,H*0.8),'rgba(255,196,120,0.34)')}
  const q=[P(L*0.4,Wd*0.5,H+1.4),P(L*0.4,-Wd*0.5,H+1.4),P(-L*0.2,-Wd*0.5,H+1.4),P(-L*0.2,Wd*0.5,H+1.4)];poly(q,C(0.75));
 }
 // fine paint grain
 // lights (subtle)
 ctx.globalCompositeOperation='lighter';
 const fe=L, be=-L;
 for(const s of [-1,1]){
  const vis=clamp(fy*3+0.6,0,1), visR=clamp(-fy*3+0.6,0,1);   // a lamp facing away from the camera is hidden by the body
  const h=P(fe,s*Wd*0.62,3.0);
  const g=ctx.createRadialGradient(h[0],h[1],0,h[0],h[1],3.2);g.addColorStop(0,'rgba(255,240,205,'+(0.8*vis).toFixed(3)+')');g.addColorStop(1,'rgba(255,230,170,0)');ctx.fillStyle=g;ctx.fillRect(h[0]-3.2,h[1]-3.2,6.4,6.4);
  const r=P(be,s*Wd*0.62,3.0);
  const g2=ctx.createRadialGradient(r[0],r[1],0,r[0],r[1],2.6);g2.addColorStop(0,'rgba(255,50,35,'+(0.65*visR).toFixed(3)+')');g2.addColorStop(1,'rgba(255,0,0,0)');ctx.fillStyle=g2;ctx.fillRect(r[0]-2.6,r[1]-2.6,5.2,5.2);
 }
 {const b1=P(L,Wd,0.5),b2=P(L,-Wd,0.5),bA=P(L+16,Wd*2,0),bB=P(L+16,-Wd*2,0),bm=P(L+16,0,0);
  ctx.fillStyle=lgrad(P(L,0,0),bm,[[0,'rgba(255,235,185,0.09)'],[1,'rgba(255,235,185,0)']]);ctx.beginPath();ctx.moveTo(b1[0],b1[1]);ctx.lineTo(bA[0],bA[1]);ctx.lineTo(bB[0],bB[1]);ctx.lineTo(b2[0],b2[1]);ctx.fill();}
 ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
}
function drawActors(t){
 const items=[];
 for(const car of cars){
  const R=ROUTES[car.route];
  for(let age=((t-car.t0)%LOOP+LOOP)%LOOP;age<R.D;age+=LOOP){
   const c=carAt(R,age); if(c.x<-40||c.y>H+40)continue;
   const fade=c.y<200?clamp(Math.min(age,R.D-age)/1.6,0,1):1;       // only the far, hazy end of the north road fades
   items.push({y:c.y,draw(){drawCar(c.x,c.y,c.gx,c.gy,car,fade)}});
  }
 }
 for(const wk of walkers){
  const w=wk.w;let x,y,dx;
  if(w.kind==='ell'){const a=TAU*(wk.ph+t/LOOP*(wk.dirflip?-1:1));x=w.c[0]+Math.cos(a)*w.rx;y=w.c[1]+Math.sin(a)*w.ry;dx=-Math.sin(a)*(wk.dirflip?-1:1)}
  else{const q=wk.ph+t/LOOP*w.k, u=tri(q), du=(q-Math.floor(q))<.5?1:-1;x=w.a[0]+(w.b[0]-w.a[0])*u;y=w.a[1]+(w.b[1]-w.a[1])*u;dx=(w.b[0]-w.a[0])*du}
  const row=wk.person*2+(dx>=0?0:1), fr=(Math.floor(t*9)+wk.fo)%8;
  const z=depth(y)*1.12, S=256*PED_SCALE*z;
  items.push({y,draw(){ctx.globalAlpha=1;
   let g=ctx.createRadialGradient(x,y-12*z,0,x,y-12*z,17*z);g.addColorStop(0,'rgba(255,225,180,0.07)');g.addColorStop(1,'rgba(255,225,180,0)');ctx.globalCompositeOperation='lighter';ctx.fillStyle=g;ctx.fillRect(x-17*z,y-29*z,34*z,34*z);ctx.globalCompositeOperation='source-over';
   ctx.save();ctx.translate(x+1,y);ctx.scale(1,0.38);g=ctx.createRadialGradient(0,0,0,0,0,9*z);g.addColorStop(0,'rgba(0,0,0,0.6)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(-10*z,-10*z,20*z,20*z);ctx.restore();
   ctx.drawImage(I.peds,fr*PC,row*PC,PC,PC,x-S/2,y-S*244/256,S,S)}});
 }
 items.push({y:705,draw(){ctx.globalAlpha=1;ctx.drawImage(I.mast,880,625)}});
 items.push({y:646,draw(){const o=0.5-0.5*Math.cos(TAU*3*t/LOOP);ctx.globalAlpha=1;ctx.drawImage(I.star_on,1232,546);ctx.globalAlpha=o*0.95;ctx.drawImage(I.star_off,1232,546);ctx.globalAlpha=1}});
 items.sort((a,b)=>a.y-b.y);
 ctx.save();ctx.beginPath();ctx.rect(0,0,W,H);HIDE.forEach(q=>{q.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath()});ctx.clip('evenodd');
 items.forEach(i=>i.draw());ctx.restore();ctx.globalAlpha=1;
}
function render(t){
 const k=cv.width/W;ctx.setTransform(k,0,0,k,0,0);
 ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
 ctx.drawImage(I.plate_on,0,0,W,H);
 const off=0.5-0.5*Math.cos(TAU*3*t/LOOP);
 ctx.globalAlpha=off*0.95;ctx.drawImage(I.plate_off,0,0,W,H);ctx.globalAlpha=1;
 drawWater(t);
 drawScreens(t);
 drawTowers(t);
 drawTickers(t);
 drawTrain(t);
 drawActors(t);
}
let ready=null;
const clock0=performance.now();
function mount(canvas){
 let live=true,last=-1e9;
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches, small=matchMedia('(max-width: 860px)').matches;
 const size=()=>{const w=Math.max(900,Math.min(W,Math.round(canvas.clientWidth*Math.min(devicePixelRatio||1,3))));if(canvas.width!==w){canvas.width=w;canvas.height=Math.round(w*H/W);return true}return false};
 (ready=ready||init()).then(()=>{
  if(!live)return;
  cv=canvas;ctx=canvas.getContext('2d');
  const draw=()=>{cv=canvas;render(still?0:((performance.now()-clock0)/1000)%LOOP)};
  size();draw();canvas.classList.add('on');
  if(still){addEventListener('resize',canvas._r=()=>{if(size())draw()});return}
  (function loop(ts){if(!live)return;requestAnimationFrame(loop);
   if(document.getElementById('phOv')||(ts||0)-last<(small?30:14))return;      // rest while the phone preview is open; about 30 fps on phones
   last=ts||0;size();draw()})(performance.now());
 }).catch(e=>{ready=null;console.warn(e)});      // the still picture stays in place
 return()=>{live=false;if(canvas._r)removeEventListener('resize',canvas._r)};
}
return{mount,LOOP};
})();
