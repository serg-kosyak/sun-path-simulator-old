"""Makes tests-data.js: reference positions of the Sun from PyEphem, for tests.html.
Run:  pip install ephem  &&  python make-test-data.py"""
import json, math, random
from datetime import datetime, timedelta, timezone
import ephem

deg = math.degrees
PLACES = [["London", 51.5, -0.1], ["Murmansk", 68.97, 33.08], ["Quito", -0.18, -78.47],
          ["Cape Town", -33.92, 18.42], ["Sydney", -33.87, 151.21], ["Longyearbyen", 78.22, 15.65],
          ["Singapore", 1.35, 103.82], ["McMurdo Station", -77.85, 166.67]]
DAYS = [(3, 20), (6, 21), (9, 23), (12, 21)]

def ms(t):
    return round(t.replace(tzinfo=timezone.utc).timestamp() * 1000)

def observer(lat, lon, t):
    o = ephem.Observer()
    o.lat, o.lon, o.elevation, o.pressure = str(lat), str(lon), 0, 0  # pressure 0: no refraction
    o.date = ephem.Date(t)
    return o

sky = []
for year in (1900, 1925, 1950, 1975, 2000, 2027, 2050, 2075, 2100):
    for month, day in DAYS:
        for i, (name, lat, lon) in enumerate(PLACES):
            for hour in (0, 12):  # local mean midnight and noon, plus a morning or an evening
                for shift in ((0, 7) if i % 2 else (0, 4)):
                    t = (datetime(year, month, day, hour) + timedelta(hours=shift - lon / 15)).replace(microsecond=0)
                    o = observer(lat, lon, t)
                    s = ephem.Sun(o)
                    g = observer(0, 0, t)
                    sub = (deg(s.g_ra) - deg(g.sidereal_time()) + 540) % 360 - 180
                    sky.append([i, ms(t), round(deg(s.alt), 4), round(deg(s.az), 4), round(deg(s.g_dec), 4),
                                round(sub, 4), round(2 * deg(s.radius), 5)])

rise, bare = [], []
for month, day in DAYS + [(1, 31), (5, 5), (8, 8), (11, 5)]:
    for i, (name, lat, lon) in enumerate(PLACES):
        t0 = datetime(2027, month, day)
        for kind, find in (("rise", "next_rising"), ("set", "next_setting")):
            o = observer(lat, lon, t0)
            o.horizon = "-0:49:58.8"  # -0.833 degrees, centre of the disc
            try:
                t = getattr(o, find)(ephem.Sun(), use_center=True).datetime()
                ok = t < t0 + timedelta(days=1)
            except (ephem.AlwaysUpError, ephem.NeverUpError):
                ok = False
            rise.append([i, ms(t0), kind, ms(t) if ok else None])
            # the same without air: only the radius of the disc, 0.267 degrees
            o = observer(lat, lon, t0)
            o.horizon = "-0:16:01.2"
            try:
                t = getattr(o, find)(ephem.Sun(), use_center=True).datetime()
                ok = t < t0 + timedelta(days=1)
            except (ephem.AlwaysUpError, ephem.NeverUpError):
                ok = False
            bare.append([i, ms(t0), kind, ms(t) if ok else None])

# random places and moments; the seed keeps the list the same on every run
rng, rand = random.Random(2027), []
start, span = datetime(1900, 1, 1), (datetime(2101, 1, 1) - datetime(1900, 1, 1)).total_seconds()
for _ in range(1000):
    lat, lon = round(deg(math.asin(rng.uniform(-1, 1))), 2), round(rng.uniform(-180, 180), 2)
    t = start + timedelta(seconds=rng.randrange(int(span)))
    o = observer(lat, lon, t)
    s = ephem.Sun(o)
    alt, az = deg(s.alt), deg(s.az)
    o.pressure, o.temp = 1010, 10  # the same moment through ordinary air
    rand.append([lat, lon, ms(t), round(alt, 4), round(az, 4), round(deg(ephem.Sun(o).alt), 4)])

with open("tests-data.js", "w") as f:
    f.write("// Made by make-test-data.py with PyEphem %s. Do not edit by hand.\n" % ephem.__version__)
    f.write("window.TEST_DATA={version:%s,places:%s,\n// place, time, altitude, azimuth, declination, longitude under the Sun, angular size\nsky:[\n%s],\n// place, start of the day, kind, time or null; with refraction\nrise:[\n%s],\n// the same without refraction\nbare:[\n%s],\n// latitude, longitude, time, altitude, azimuth, altitude through air\nrandom:[\n%s]};\n" % (
        json.dumps(ephem.__version__), json.dumps(PLACES), ",\n".join(map(json.dumps, sky)), ",\n".join(map(json.dumps, rise)), ",\n".join(map(json.dumps, bare)), ",\n".join(map(json.dumps, rand))))
print(len(sky), "positions,", len(rise) + len(bare), "sunrises and sunsets,", len(rand), "random moments")
