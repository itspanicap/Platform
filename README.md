# Playdeck

Меню и гардероб на Three.js. Все пять карточек открывают одну игру Throw Treats. Счётчики онлайна демонстрационные. Ник, настройки звука, танцев и избранное сохраняются в localStorage. Для 3D нужен WebGL 2.

Основа игры и рига взята из [ThrowTreats-template.zip](https://github.com/itspanicap/ThrowTreats/blob/main/docs/downloads/ThrowTreats-template.zip). Управление мышью, касанием, WASD или стрелками. Собирайте подарки и относите их в пунктирный круг. Домик возвращает в меню.

Для разработки используйте Node.js 24, затем `npm ci`, `npm run dev`. Тесты запускаются через `npm test`. Для GitHub Pages выполните `npm run pages` и сохраните пересобранную папку docs в main. Сайт публикуется из корня ветки gh-pages. Для обновления после коммита используйте:

```sh
git fetch origin gh-pages
git push origin "$(git commit-tree HEAD:docs -p origin/gh-pages -m "Publish $(git rev-parse --short HEAD)")":refs/heads/gh-pages
```
