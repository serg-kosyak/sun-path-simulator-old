"""Compares the direction to the Sun in model.js with PyEphem over the whole of 1900 to 2100.
The time step is 5 hours, so every time of day is covered. The direction is taken from the centre
of the Earth, so the result holds for every latitude and longitude at once; the difference between
the centre and the surface adds at most 0.0025 degrees.
Run:  pip install ephem  &&  python check-all-dates.py      (Node.js is needed to run model.js)"""
import array, math, subprocess, sys
from datetime import datetime, timedelta
import ephem

STEP, LIMIT = 5, 0.0175  # hours, degrees (0.02 minus the difference between centre and surface)
JS = """global.window={};require('./model.js');const e=window.SunModel.eph,a=Date.UTC(1900,0,1),n=Math.floor((Date.UTC(2101,0,1)-a)/(%d*36e5)),
o=new Float64Array(2*n);for(let i=0;i<n;i++){const s=e(a+i*%d*36e5);o[2*i]=s.dec;o[2*i+1]=s.lon}
const b=Buffer.from(o.buffer);let p=0;while(p<b.length)p+=require('fs').writeSync(1,b,p);""" % (STEP, STEP)
data = array.array("d")
data.frombytes(subprocess.run(["node", "-e", JS], stdout=subprocess.PIPE, check=True).stdout)

def vector(dec, lon):
    a, b = math.radians(dec), math.radians(lon)
    return math.cos(a) * math.cos(b), math.cos(a) * math.sin(b), math.sin(a)

place, sun = ephem.Observer(), ephem.Sun()
place.lat = place.lon = "0"
start = datetime(1900, 1, 1)
worst = {}
for i in range(len(data) // 2):
    t = start + timedelta(hours=i * STEP)
    place.date = t
    sun.compute(place)
    real = vector(math.degrees(sun.g_dec), math.degrees(sun.g_ra - place.sidereal_time()))
    error = math.degrees(2 * math.asin(math.dist(vector(data[2 * i], data[2 * i + 1]), real) / 2))
    period = min(t.year // 50 * 50, 2050)
    if error > worst.get(period, (0, 0))[0]:
        worst[period] = error, t
print(len(data) // 2, "moments")
for period, (error, t) in worst.items():
    print("%d to %d: largest error %.4f degrees, %s UTC" % (period, 2100 if period == 2050 else period + 49, error, t))
ok = max(e for e, _ in worst.values()) <= LIMIT
print("Passed" if ok else "FAILED")
sys.exit(not ok)
