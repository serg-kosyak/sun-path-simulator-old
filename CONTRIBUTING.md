# Contributing

Thank you for looking at the Sun Path Simulator. Questions, doubts and corrections are welcome, whatever shape you think the Earth is. You can write in English or in Russian.

## Found an error?

[Open an issue](https://github.com/serg-kosyak/sun-path-simulator/issues/new/choose) and give enough to repeat it:

- the place, date and UTC time
- the settings: height of the blue Sun, spotlight, refraction
- what the simulator shows and what you expect
- how you know: a calculation, another program or an observation
- the version number from the bottom of the page

The CSV export saves most of this for you.

## Want to change the code?

There is nothing to install or build: the project is plain JavaScript. Open `index.html` in a browser.

1. The formulas of both models are in `model.js`, the interface is in `index.html`.
2. After any change open `tests.html`. All checks must pass.
3. If you change the position of the Sun, also run `python check-all-dates.py`. If you change the yearly search, run `node check-fit.js`.
4. If you change a text on the page, change it in both languages. The translations are in the `EN` list in `index.html`.
5. Describe in the pull request what changed and why.

For a large change, please open an issue first.

## What the project is and is not

The simulator compares two exact models: the globe and one flat map, the azimuthal equidistant one. Its results apply to these models. A proposal for another flat map is welcome if it says how to get distances and directions between any two places.

Please discuss the calculations, not the people.

---

## По-русски

Вопросы, сомнения и исправления приветствуются. Нашли ошибку: [создайте Issue](https://github.com/serg-kosyak/sun-path-simulator/issues/new/choose) и укажите место, дату, время UTC, настройки, что показывает программа, что вы ожидали и почему. Перед изменением кода откройте `tests.html`: после правки все проверки должны проходить. Обсуждаем расчёты, а не людей.
