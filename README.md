# Sun Path Simulator

Compare the Sun's path on a flat Earth and on a globe, as seen from any point on Earth.

**[Open the simulator](https://serg-kosyak.github.io/sun-path-simulator/#en)**

![Flat Earth, globe and the observer's sky](screenshot.png)

[Русская версия ниже](#по-русски)

## What it shows

- **Flat Earth:** a blue Sun circles above a real map in azimuthal equidistant projection.
- **Globe:** the Earth spins on its tilted axis while the yellow Sun stays still.
- **Observer's sky:** both Suns and their 24-hour paths, as a 360° panorama or in first person.

## Features

- Any latitude and longitude: type it, pick a city, or click the map or the globe
- Any date from 1900 to 2100, time of day and speed
- Blue Sun as pure geometry or as a "spotlight", with adjustable height
- Table with altitude, azimuth, angular size and distance for both models
- Charts of angular size and altitude over the day
- Many observers at one moment, from the list or with your own coordinates: the height the blue Sun would need for each of them, and the best single height for all
- Mean, RMS and largest direction error, so a good average cannot hide a bad place; the height can be fitted by any of the three
- North and south side by side: the same latitude in opposite seasons, where the globe gives mirrored paths of the Sun and the flat map does not
- The whole Earth at once: a map of the direction error for any moment, and the best the flat model can do over a year
- Refraction on or off, the same for both Suns
- Spotlight check: where it is day but the light does not reach, and where it is night but it does
- Sunrise and sunset times
- CSV export of the experiment, for one moment or for a whole day
- A short guide to the results in plain words
- Ready-made examples, such as polar night in Murmansk or December sunrise in Sydney
- Video export, 6 to 30 seconds, horizontal or vertical
- English and Russian; add `#en` or `#ru` to the address to choose

## Run

Open `index.html` in a modern browser with WebGL 2. There is nothing to install or build.
Video export uses WebCodecs, which needs `https://` or `localhost` in most browsers.

## Assumptions

**Shared input.** Both models get the same position of the Sun: its declination and the point it stands above at the chosen moment. The flat model does not have to explain the seasons by itself. This is an assumption in its favour.

**Flat Earth geometry.** The plane is an azimuthal equidistant map centred on the North Pole, 20,015 km in radius. Distances on it are measured in straight lines. Only distances from the pole match the real ones: the equator on this map is 1.57 times longer than on the globe, and the stretching grows further south.

**What is tested.** The simulator shows the geometric consequences of this particular flat model, not of every possible one. The height of the blue Sun and the radius of the "spotlight" are free parameters that you can adjust.

**Blue Sun.** 51 km across, 5,000 km above the plane by default.

**Drawing.** The Suns are drawn as circles many times larger than life. The real Sun looks slightly flattened at the horizon, because air lifts its lower edge more than the upper one; this is not drawn. Sizes and distances of the Suns in the two square panels are not to scale, except the height of the blue Sun above the map. In the sky both discs are enlarged equally. Sky colour follows the yellow Sun and is only illustrative.

**Day and refraction.** It is day as long as the upper edge of the Sun can be seen. With refraction on, this means that the centre of the disc is above -0.833°, the same rule that calendars use; with refraction off, above -0.267°. Refraction is average, about 0.57° at the horizon, and lifts both Suns by the same rule.

## The whole Earth

The section "The whole Earth at once" gives the flat model every chance and shows what remains. For 2027, with refraction, on the day side only:

| What the flat model may choose | Mean direction error |
|---|---|
| Height of 5,000 km | 23.9° |
| Best constant height, 5,600 km | 23.7° |
| Any place and height of the Sun on each date | 21.1° |

The best spotlight radius, 12,250 km, gives the right day or night in 86% of cases; a random guess would give about 50%.

The calculation uses 800 places spread evenly over the area of the Earth and 24 dates. Every daytime place counts equally; giving every date the same weight changes the numbers by less than 0.01°.

The best constant height is searched in steps of 100 km and the radius in steps of 250 km. A finer search gives 5,570 km and 12,170 km, with the error smaller by less than 0.001° and the share of right cases larger by 0.03 percentage points.

In the last row the Sun may stand above any point of the map, at any height from 100 to 100,000 km. This is a numerical search, not a mathematical proof of the minimum. For all 24 dates it was compared with a separate search from a grid over the whole map and the whole range of heights, and the results agree to 0.0001°. To repeat it: `node check-fit.js`.

## Accuracy

**[Run the tests](https://serg-kosyak.github.io/sun-path-simulator/tests.html#en)** in your browser. They use the same `model.js` as the simulator and compare it with reference values from the independent [PyEphem](https://rhodesmill.org/pyephem/) library:

- 1,152 positions of the Sun: 8 places from 78° S to 78° N, 1900 to 2100, equinoxes and solstices, different times of day
- 1,000 random places and moments, with and without refraction
- 256 sunrises and sunsets, with and without refraction, including polar day and polar night
- days and nights near the polar limit, some shorter than two minutes
- cases of flat Earth and spotlight geometry with an answer known in advance

To rebuild the reference values yourself: `pip install ephem`, then `python make-test-data.py`.

The whole range from 1900 to 2100 was also checked in steps of 5 hours, 352,387 moments:

| Years | Largest error in the direction to the Sun |
|---|---|
| 1900 to 1949 | 0.016° |
| 1950 to 1999 | 0.011° |
| 2000 to 2049 | 0.011° |
| 2050 to 2100 | 0.015° |

The direction is taken from the centre of the Earth, so this holds for every place at once; the difference between the centre and the surface adds at most 0.0025°. To repeat it: `python check-all-dates.py` (needs PyEphem and Node.js).

The angular size of the yellow Sun follows the changing distance between the Earth and the Sun. Real refraction depends on the weather, so an actual sunrise can differ by a minute or two, and by more near the poles.

## Files

| File | Contents |
|---|---|
| `index.html` | The program: plain JavaScript, WebGL 2 and Canvas 2D |
| `model.js` | The mathematics of both models |
| `tests.html`, `tests-data.js` | Accuracy tests and their reference values |
| `make-test-data.py` | Script that makes the reference values |
| `check-all-dates.py` | Accuracy check over the whole of 1900 to 2100 |
| `check-fit.js` | Check of the yearly search for the best place and height of the Sun |
| `earth.js` | Earth texture |
| `mp4-muxer.js` | Library that writes MP4 files |

## Credits

- Earth image: NASA Blue Marble, taken from [three-globe](https://github.com/vasturiano/three-globe) (`LICENSE-three-globe.txt`)
- [mp4-muxer](https://github.com/Vanilagy/mp4-muxer) (`LICENSE-mp4-muxer.txt`)

## По-русски

Сравнение видимого пути Солнца на плоской Земле и на земном шаре для наблюдателя в любой точке.

- **Плоская Земля:** голубое Солнце кружит над настоящей картой в азимутальной проекции.
- **Земной шар:** Земля вращается вокруг наклонной оси, жёлтое Солнце неподвижно.
- **Небо наблюдателя:** оба Солнца и их суточные пути, панорама 360° или вид от первого лица.

Можно выбрать место, дату, скорость и высоту голубого Солнца, а также сравнить несколько городов в один момент, посмотреть графики и сохранить короткое видео.

Обе модели получают одно и то же положение Солнца. Плоская Земля взята как азимутальная эквидистантная карта, поэтому результаты относятся именно к ней, а не ко всем возможным вариантам.
Для запуска откройте `index.html` в современном браузере, устанавливать ничего не нужно.
