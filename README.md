# Bopiko

Меню и гардероб на Three.js. Все пять карточек открывают одну игру Throw Treats. Счётчики онлайна демонстрационные. Ник, настройка звука и избранное сохраняются в localStorage. Для 3D нужен WebGL 2.

Интерфейс работает как SPA с маршрутами `#favorites`, `#wardrobe`, `#play`. Возврат в меню ставит игру на паузу. После обновления страницы игровой прогресс сбрасывается. Первый жест запрашивает полноэкранный режим. Если браузер не поддерживает блокировку ориентации, приложение поворачивает интерфейс и координаты жестов.

Новый персонаж в `src/chibi.js` использует общий скелет для игры и танца. В меню хореография автоматически повторяется через 32 доли.

Основа игры взята из [ThrowTreats-template.zip](https://github.com/itspanicap/ThrowTreats/blob/main/docs/downloads/ThrowTreats-template.zip). Управление мышью, касанием, WASD или стрелками. Собирайте подарки и относите их в пунктирный круг. Домик возвращает в меню.

Для разработки используйте Node.js 24, затем `npm ci`, `npm run dev`. Тесты запускаются через `npm test`. Для GitHub Pages выполните `npm run pages` и сохраните пересобранную папку docs в main. Сайт публикуется из корня ветки gh-pages. Для обновления после коммита используйте:

```sh
git fetch origin refs/heads/gh-pages &&
  release=$(git commit-tree HEAD:docs -p FETCH_HEAD -m "Publish $(git rev-parse --short HEAD)") &&
  git push origin "${release:?}:refs/heads/gh-pages"
```
