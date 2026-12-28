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
- Video export, 6 to 30 seconds, horizontal or vertical
- English and Russian; add `#en` or `#ru` to the address to choose

## Run

Open `index.html` in a modern browser with WebGL 2. There is nothing to install or build.
Video export uses WebCodecs, which needs `https://` or `localhost` in most browsers.

## Assumptions

- The Sun's declination and the equation of time are calculated for the chosen date; refraction is ignored.
- Sizes and distances of the Suns in the two square panels are not to scale, except the height of the blue Sun above the map.
- In the sky both discs are enlarged equally, so their ratio is correct.
- The blue Sun is taken to be 51 km across, 5,000 km above the plane by default.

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

Можно выбрать место, дату, скорость и высоту голубого Солнца, а также сохранить короткое видео.
Для запуска откройте `index.html` в современном браузере, устанавливать ничего не нужно.
