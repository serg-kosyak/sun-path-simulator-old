/* The mathematics of both models. index.html draws with these functions and tests.html checks them.
   Angles are in degrees, distances in kilometres, times in milliseconds UTC. */
window.SunModel=(()=>{
const D=Math.PI/180,{sin,cos}=Math,HD=36e5,DAY=864e5,KM=20015,BLUE_R=25.5;
const mod=(a,n)=>((a%n)+n)%n,n180=a=>mod(a+180,360)-180,clamp=(x,a,b)=>Math.min(b,Math.max(a,x));

// Position of the Sun: declination, longitude it stands above, distance (au) and angular diameter
function eph(ms){const d=(ms-Date.UTC(2000,0,1,12))/DAY,g=(357.529+.98560028*d)*D,q=280.459+.98564736*d,L=(q+1.915*sin(g)+.02*sin(2*g))*D,e=23.439*D;
 const ra=Math.atan2(cos(e)*sin(L),cos(L))/D,dec=Math.asin(sin(e)*sin(L))/D,ut=mod(ms,DAY)/HD;
 const lon=n180(-((ut-12)*15+n180(q-ra)));const au=1.00014-.01671*cos(g)-.00014*cos(2*g);return{dec,lon,ra,L,au,size:.53313/au,gst:ra-lon}}

// Globe: a distant body with declination dec above longitude slon, seen from lat, lon
function globeSky(lat,lon,dec,slon){const h=(slon-lon)*D,a=lat*D,b=dec*D,E=cos(b)*sin(h),N=cos(a)*sin(b)-sin(a)*cos(b)*cos(h),U=sin(a)*sin(b)+cos(a)*cos(b)*cos(h);
 return{alt:Math.asin(clamp(U,-1,1))/D,az:mod(Math.atan2(E,N)/D,360)}}

// Flat Earth: azimuthal equidistant map, straight-line distances, Sun at height o.H.
// vis is the light of the "spotlight" of radius o.R, from 0 to 1 (always 1 without the spotlight)
const flatXY=(lat,lon)=>{const r=(90-lat)/180;return[r*cos(lon*D),r*sin(lon*D)]};
function flatSky(lat,lon,dec,slon,o){const a=flatXY(lat,lon),b=flatXY(dec,slon),dx=b[0]-a[0],dy=b[1]-a[1],c=cos(lon*D),s=sin(lon*D),N=-(dx*c+dy*s),E=-dx*s+dy*c,g=Math.hypot(dx,dy)*KM,dist=Math.hypot(g,o.H);
 return{alt:Math.atan2(o.H,g)/D,az:mod(Math.atan2(E,N)/D,360),size:2*Math.atan(BLUE_R/dist)/D,g,dist,vis:o.spot?clamp((o.R*1.06-g)/(o.R*.12),0,1):1}}

// Both Suns at one moment: e ephemeris, f flat, g globe
function at(ms,lat,lon,o){const e=eph(ms),g=globeSky(lat,lon,e.dec,e.lon);g.size=e.size;return{e,g,f:flatSky(lat,lon,e.dec,e.lon,o)}}

// Angle between two directions in the sky
const vec=s=>[cos(s.alt*D)*sin(s.az*D),cos(s.alt*D)*cos(s.az*D),sin(s.alt*D)];
const apart=(a,b)=>{const p=vec(a),q=vec(b);return 2*Math.asin(Math.min(1,Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])/2))/D};

// Height at which the blue Sun would match the altitude of the yellow one; NaN when that one is not above the horizon
const needH=b=>b.g.alt>0?b.f.g*Math.tan(b.g.alt*D):NaN;

// Sunrises and sunsets in the UTC day that starts at t0: upper edge of the disc with standard refraction
function riseSet(lat,lon,t0,h0=-.833){const v=t=>{const e=eph(t);return globeSky(lat,lon,e.dec,e.lon).alt-h0},o={rise:[],set:[],up:false};let a=v(t0);o.up=a>0;
 for(let i=1;i<=288;i++){const t=t0+i*3e5,b=v(t);if(a*b<0||(b===0&&a!==0)){let p=t-3e5,q=t;for(let j=0;j<25;j++){const m=(p+q)/2;v(m)*a>0?p=m:q=m}o[a<0?'rise':'set'].push(q)}a=b}return o}

return{D,HD,DAY,KM,mod,n180,clamp,eph,globeSky,flatSky,at,apart,needH,riseSet}})();
