# Инструкция по разработке и деплою Meowbo (Bopiko)

## Главное правило публикации
- **После каждых правок:** прогнать тесты → отправить изменения в **Git (`origin main`)**.
- **Деплой (в `dev` и `stable`) пользователь выполняет самостоятельно** через инструмент деплоя на рабочем столе (`Meowbo Deploy` / `scripts/deploy-menu.ps1`). Агент **НЕ деплоит** на VPS или Cloudflare Pages, если пользователь явно об этом не попросит.

---

## Окружения и адреса
| Окружение | Сайт | Cloudflare Pages проект | Сервер (`deploy-server.mjs`) | API / WS URL |
| --- | --- | --- | --- | --- |
| **dev** | `https://dev.meowbo.fun` | `meowbo-dev` | `test` | `https://server.meowbo.fun/bopiko-test` |
| **stable** | `https://meowbo.fun` | `bopiko` | `prod` | `https://server.meowbo.fun/bopiko` |

> База данных PostgreSQL на VPS общая, но данные и аватарки разделены по `env` (`test` / `prod`).

---

## Версионирование (`BUILD_ID`) — критически важно!
Уведомление об обновлении в игре и отсутствие «вечного баннера обновления» работают **только** когда `BUILD_ID` на сервере и `VITE_BUILD_ID` в клиенте совпадают и меняются при новом релизе:

```powershell
$sha = (git rev-parse --short HEAD).Trim()
$buildId = "$sha-" + (Get-Date -Format "yyyyMMddHHmmss")
```

- **Всегда** передавай один и тот же `$buildId` и в `deploy-server.mjs`, и в `VITE_BUILD_ID` при сборке клиента.
- Даже если менялся только клиент, **нужно активировать новый `$buildId` на сервере** (или поднимать версию и там, и там), иначе старые игроки не получат уведомление об обновлении, а если `VITE_BUILD_ID` не совпадёт с `activeBuild` сервера — у игроков будет постоянно висеть плашка «вышло обновление».

---

## Пошаговый пайплайн деплоя

### 1. Тесты
```powershell
node --test (Get-ChildItem tests/*.test.js).FullName
```
Все тесты должны проходить без падений.

### 2. Git
```powershell
git add -A
git commit -m "<краткое описание>"
git push origin main
```

### 3. Подготовка сервера (stage на VPS, БЕЗ активации!)
Сначала загрузи новый релиз на VPS, но **не активируй** его до завершения деплоя Cloudflare Pages — иначе игроки в онлайне сразу получат плашку «Вышло обновление», нажмут её и попадут на старый клиент:
- Только `dev`:
  ```powershell
  node scripts/deploy-server.mjs test $buildId stage
  ```
- `dev` + `stable` (когда запрошен `stable`):
  ```powershell
  node scripts/deploy-server.mjs both $buildId stage
  ```

### 4. Сборка клиента
- `dev` (`dist-test/`):
  ```powershell
  $env:VITE_BUILD_ID = $buildId
  npm run build:test
  ```
- `stable` (`dist/`, только по запросу):
  ```powershell
  $env:VITE_BUILD_ID = $buildId
  npm run build:prod
  ```

### 5. Деплой клиента на Cloudflare Pages (через `cloudflare_cloudflare` MCP)
1. Получить `upload-token` через `cloudflare_cloudflare` (`execute`):
   - `GET /accounts/${accountId}/pages/projects/meowbo-dev/upload-token` (и `bopiko`, если деплоится `stable`).
2. Загрузить недостающие файлы и получить manifest (`sha256(base64 + ext).slice(0, 32)` → `check-missing` → `upload` батчами → `upsert-hashes`):
   - Для `meowbo-dev` из `dist-test/`
   - Для `bopiko` из `dist/`
3. Создать деплой через `cloudflare_cloudflare` (`execute`):
   - `POST /accounts/${accountId}/pages/projects/<project>/deployments` с `FormData` (`manifest: JSON.stringify(manifest)`, `branch: "main"`).
4. Через ~3 секунды проверить `GET /accounts/${accountId}/pages/projects/<project>/deployments/<id>` и убедиться, что `latest_stage.status === "success"`.

### 6. Активация релиза на VPS (ТОЛЬКО ПОСЛЕ `status === "success"` на Cloudflare Pages!)
Когда новый клиент гарантированно уже на Cloudflare Pages, активируем сервер — и только в этот момент игроки получают уведомление об обновлении:
- Только `dev`:
  ```powershell
  node scripts/deploy-server.mjs test $buildId activate
  ```
- `dev` + `stable` (когда запрошен `stable`):
  ```powershell
  node scripts/deploy-server.mjs both $buildId activate
  ```
