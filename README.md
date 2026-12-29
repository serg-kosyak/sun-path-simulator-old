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
- Many observers at one moment: the height the blue Sun would need for each city, and the best single height for all of them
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

**Drawing.** Sizes and distances of the Suns in the two square panels are not to scale, except the height of the blue Sun above the map. In the sky both discs are enlarged equally. Sky colour follows the yellow Sun and is only illustrative.

## Accuracy

The position of the yellow Sun was compared with the [PyEphem](https://rhodesmill.org/pyephem/) library at 12,000 random moments in five cities, without refraction:

| Years | Largest error in the sky |
|---|---|
| 1900 to 1949 | 0.017° |
| 1950 to 2049 | 0.012° |
| 2050 to 2100 | 0.018° |

The angular size of the yellow Sun follows the changing distance between the Earth and the Sun. Refraction is ignored; near the horizon it lifts the Sun by about 0.5°.

## Files

| File | Contents |
|---|---|
| `index.html` | The whole program: plain JavaScript, WebGL 2 and Canvas 2D |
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
