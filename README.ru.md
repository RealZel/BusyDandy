# BusyDandy

[English](README.md) · **Русский**

Шесть оригинальных 8-битных мини-анимаций для BUSY Bar. Поверни колёсико, чтобы выбрать сцену, и нажми **Start**, чтобы запустить её. **OK** включает и выключает циклический показ.

![Sky Courier на переднем экране BUSY Bar](screenshots/cover.png)

| Сцена | Кадр из эмулятора |
| --- | :---: |
| **Sky Courier** · Робот-курьер перепрыгивает с крыши на крышу на закате. | ![Sky Courier](screenshots/sky.png) |
| **Steel Convoy** · Два танка встречаются на дороге в пустыне. | ![Steel Convoy](screenshots/steel.png) |
| **Comet Patrol** · Корабль лавирует среди метеоров и уходит на форсаже. | ![Comet Patrol](screenshots/space.png) |
| **Neon Drift** · Машина мчится по ночному городу. | ![Neon Drift](screenshots/neon.png) |
| **Reef Run** · Подлодка идёт на сигнал со дна. | ![Reef Run](screenshots/reef.png) |
| **Signal Maze** · Искра пробегает по дорожке и зажигает три узла. | ![Signal Maze](screenshots/signal.png) |

На заднем экране видны название сцены и ход показа. **Start** повторяет сцену, **OK** запускает или останавливает цикл, **Back** закрывает приложение. Поворот колёсика переключает сцену и останавливает показ. BusyDandy работает офлайн.

![Название сцены и ход показа на заднем экране](screenshots/dashboard.png)

## Сборка и запуск

Установи Node.js 22.12 или новее и запусти [официальный эмулятор BUSY Bar](https://github.com/busy-app/busybar-emulator).

```sh
npm ci
npm test
npm run build
npm run app:install -- --addr 127.0.0.1:8640
npm run app:run -- --addr 127.0.0.1:8640
```

Пакет `dist/io.github.realzel.busydandy.tgz` можно установить через вкладку Apps в веб-интерфейсе BUSY Bar.
