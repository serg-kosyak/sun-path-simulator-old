/* The mathematics of both models. index.html draws with these functions and tests.html checks them.
   Angles are in degrees, distances in kilometres, times in milliseconds UTC. */
window.SunModel=(()=>{
'use strict';
const VERSION='1.5.0';
const D=Math.PI/180,{sin,cos}=Math,HD=36e5,DAY=864e5,KM=20015,BLUE_R=25.5;
const mod=(a,n)=>((a%n)+n)%n,n180=a=>mod(a+180,360)-180,clamp=(x,a,b)=>Math.min(b,Math.max(a,x));

// Position of the Sun: declination, longitude it stands above, distance (au) and angular diameter
function eph(ms){const d=(ms-Date.UTC(2000,0,1,12))/DAY,g=(357.529+.98560028*d)*D,q=280.459+.98564736*d,L=(q+1.915*sin(g)+.02*sin(2*g))*D,e=23.439*D;
 const ra=Math.atan2(cos(e)*sin(L),cos(L))/D,dec=Math.asin(sin(e)*sin(L))/D,ut=mod(ms,DAY)/HD;
 const lon=n180(-((ut-12)*15+n180(q-ra)));const au=1.00014-.01671*cos(g)-.00014*cos(2*g);return{dec,lon,ra,L,au,size:.53313/au,gst:ra-lon}}

// Globe: a distant body with declination dec above longitude slon, seen from lat, lon
function globeSky(lat,lon,dec,slon){const h=(slon-lon)*D,a=lat*D,b=dec*D,E=cos(b)*sin(h),N=cos(a)*sin(b)-sin(a)*cos(b)*cos(h),U=sin(a)*sin(b)+cos(a)*cos(b)*cos(h);
 return{alt:Math.asin(clamp(U,-1,1))/D,az:mod(Math.atan2(E,N)/D,360)}}

// Refraction: how much air lifts a body at true altitude h (Saemundsson's formula, scaled to the
// usual 34' at the horizon; below -1 degree it is only faded out, nothing is visible there)
function refract(h){const f=x=>.9882*1.02/60/Math.tan((x+10.3/(x+5.11))*D);return h>=-1?Math.max(0,f(h)):Math.max(0,f(-1)*(h+5)/4)}

// It is day while the upper edge of the disc can be seen: true altitude of the centre above this value
// (with refraction: 0.267 for the radius of the disc and 0.566 for the lift of its upper edge, which then stands at exactly 0)
const horizon=air=>air?-.833:-.267;

// Light of a spotlight of radius R at distance g from its centre: 1 inside, 0 outside, even fade between. The drawing uses the same rule
const light=(g,R)=>clamp((R*1.06-g)/(R*.12),0,1);

// Flat Earth: azimuthal equidistant map, straight-line distances, Sun at height o.H.
// vis is the light of the "spotlight" of radius o.R, from 0 to 1 (always 1 without the spotlight)
const flatXY=(lat,lon)=>{const r=(90-lat)/180;return[r*cos(lon*D),r*sin(lon*D)]};
function flatSky(lat,lon,dec,slon,o){const a=flatXY(lat,lon),b=flatXY(dec,slon),dx=b[0]-a[0],dy=b[1]-a[1],c=cos(lon*D),s=sin(lon*D),N=-(dx*c+dy*s),E=-dx*s+dy*c,g=Math.hypot(dx,dy)*KM,dist=Math.hypot(g,o.H);
 return{alt:Math.atan2(o.H,g)/D,az:mod(Math.atan2(E,N)/D,360),size:2*Math.atan(BLUE_R/dist)/D,g,dist,vis:o.spot?light(g,o.R):1}}

// Both Suns at one moment: e ephemeris, f flat, g globe. geo is the true altitude; alt includes refraction when o.air is on.
// Air lifts both Suns by the same rule
function at(ms,lat,lon,o){const e=eph(ms),g=globeSky(lat,lon,e.dec,e.lon),f=flatSky(lat,lon,e.dec,e.lon,o);g.size=e.size;for(const s of[g,f]){s.geo=s.alt;if(o.air)s.alt+=refract(s.alt)}return{e,g,f,day:g.geo>horizon(o.air)}}

// Angle between two directions in the sky
const vec=s=>[cos(s.alt*D)*sin(s.az*D),cos(s.alt*D)*cos(s.az*D),sin(s.alt*D)];
const apart=(a,b)=>{const p=vec(a),q=vec(b);return 2*Math.asin(Math.min(1,Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])/2))/D};

// Height at which the blue Sun would match the altitude of the yellow one; NaN when no height does
const needH=b=>b.g.geo>0?b.f.g*Math.tan(b.g.geo*D):NaN;

// Sunrises and sunsets in the UTC day that starts at t0, when the centre passes true altitude h0
function riseSet(lat,lon,t0,h0=-.833){const st=3e5,N=288,o={rise:[],set:[],up:false},f=t=>{const e=eph(t);return globeSky(lat,lon,e.dec,e.lon).alt-h0},v=[];
 for(let i=0;i<=N;i++)v.push(f(t0+i*st));o.up=v[0]>0;
 const cross=(a,b)=>{const up=f(a)<=0;for(let j=0;j<30;j++){const m=(a+b)/2;(f(m)>0)===up?b=m:a=m}o[up?'rise':'set'].push(b)};
 for(let i=1;i<=N;i++)if((v[i-1]>0)!==(v[i]>0))cross(t0+(i-1)*st,t0+i*st);
 // a day or a night shorter than one step hides between two samples: look at every top below and every bottom above the horizon
 for(let i=0;i<=N;i++){const g=v[i]>0?-1:1,a=i?v[i-1]:v[i],b=i<N?v[i+1]:v[i];if((a>0)!==(v[i]>0)||(b>0)!==(v[i]>0)||g*v[i]<g*a||g*v[i]<g*b||Math.abs(v[i])>.05)continue;
  const A=t0+Math.max(0,i-1)*st,B=t0+Math.min(N,i+1)*st;let lo=A,hi=B;for(let j=0;j<40;j++){const p=lo+(hi-lo)/3,q=hi-(hi-lo)/3;g*f(p)>g*f(q)?hi=q:lo=p}
  const m=(lo+hi)/2;if((f(m)>0)!==(v[i]>0)){if((f(A)>0)!==(f(m)>0))cross(A,m);if((f(B)>0)!==(f(m)>0))cross(m,B)}}
 o.rise.sort((a,b)=>a-b);o.set.sort((a,b)=>a-b);return o}

/* ---------- the whole Earth at once ---------- */
// n places spread evenly over the area of the globe
const spread=n=>Array.from({length:n},(_,i)=>[Math.asin(1-2*(i+.5)/n)/D,n180(i*137.50776)]);
// 24 moments of a year. The time of day does not matter: both models look the same when turned round the pole
const moments=y=>Array.from({length:24},(_,i)=>Date.UTC(y,i>>1,i%2?21:6,12));
// Everything about each place and moment that does not depend on the height of the blue Sun
function survey(year,air,n=800){const day=[],all=[];for(const t of moments(year)){const e=eph(t),l=[];for(const[la,lo]of spread(n)){const g=globeSky(la,lo,e.dec,e.lon),f=flatSky(la,lo,e.dec,e.lon,{H:1}),d=g.alt>horizon(air);all.push([f.g,d]);if(d){if(air)g.alt+=refract(g.alt);l.push({la,lo,v:vec(g),g:f.g,x:sin(f.az*D),y:cos(f.az*D)})}}day.push({e,l})}return{day,all,air}}
function stats(a){let m=0,q=0,x=0;for(const e of a){m+=e;q+=e*e;if(e>x)x=e}return{mean:m/a.length,rms:Math.sqrt(q/a.length),max:x}}
const miss=(p,H,air)=>{let h=Math.atan2(H,p.g)/D;if(air)h+=refract(h);const c=cos(h*D);return 2*Math.asin(Math.min(1,Math.hypot(p.v[0]-c*p.x,p.v[1]-c*p.y,p.v[2]-sin(h*D))/2))/D};
// direction errors over the year with one height
const atHeight=(s,H)=>stats(s.day.flatMap(d=>d.l.map(p=>miss(p,H,s.air))));
// share of places and moments where the spotlight gives the right day or night
const rightLight=(s,R)=>s.all.reduce((a,[g,d])=>a+((g<=R)===d),0)/s.all.length;
// the best place and height of the blue Sun for one moment, chosen freely (Nelder-Mead, several starts); returns the errors left
function freeSun(d,air){const L=d.l,errs=x=>L.map(p=>{const q=flatSky(p.la,p.lo,90-x[0],d.e.lon+x[1],{H:x[2]*1000});if(air)q.alt+=refract(q.alt);const w=vec(q);return 2*Math.asin(Math.min(1,Math.hypot(p.v[0]-w[0],p.v[1]-w[1],p.v[2]-w[2])/2))/D}),
 F=x=>x[0]<0||x[0]>180||x[2]<.1||x[2]>100?1e3:stats(errs(x)).mean;let best=null;
 for(const s0 of[[90-d.e.dec,0,5],[45,0,9],[120,0,9]]){let S=[s0,[s0[0]+12,s0[1],s0[2]],[s0[0],s0[1]+12,s0[2]],[s0[0],s0[1],s0[2]+3]].map(x=>[x,F(x)]);
  for(let i=0;i<90;i++){S.sort((a,b)=>a[1]-b[1]);if(S[3][1]-S[0][1]<1e-4)break;const w=S[3],c=[0,1,2].map(j=>(S[0][0][j]+S[1][0][j]+S[2][0][j])/3),P=k=>{const x=c.map((v,j)=>v+k*(v-w[0][j]));return[x,F(x)]},r=P(1);
   if(r[1]<S[0][1]){const e=P(2);S[3]=e[1]<r[1]?e:r}else if(r[1]<S[2][1])S[3]=r;else{const q=P(-.5);if(q[1]<w[1])S[3]=q;else S=S.map((s,i)=>{if(!i)return s;const x=s[0].map((v,j)=>(v+S[0][0][j])/2);return[x,F(x)]})}}
  S.sort((a,b)=>a[1]-b[1]);if(!best||S[0][1]<best[1])best=S[0]}
 return{errs:errs(best[0]),lat:90-best[0][0],turn:best[0][1],H:best[0][2]*1000}}

return{D,HD,DAY,KM,mod,n180,clamp,eph,globeSky,flatSky,at,apart,needH,riseSet,VERSION,refract,horizon,light,moments,survey,stats,atHeight,rightLight,freeSun}})();
