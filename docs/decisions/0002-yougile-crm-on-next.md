# ADR-002: YouGile CRM пишет Next, не Java и не браузер

## Status

Accepted.

## Date

2026-12-19

## Context

ViralThumblify двигает сделки из Nest: ключ YouGile на бэкенде, колонки = этапы продукта, только вперёд. В AI Music пользователь и генерация живут в Java, но YouGile там нет. Браузерный ключ утёк бы. GitHub Pages — static export, своих Route Handlers не держит. Снимок лида уже пишется в `localStorage` и в Java не уходит.

## Decision

Пока оплаты и CRM нет в Java, Next на Docker / `npm run dev` принимает `POST /api/crm/yougile` и fail-open пишет в доску «Воронка». Ключ только `YOUGILE_API_KEY` в серверном env. Страницы GitHub Pages маршрут вырезают на сборке. Это не второй бэкенд пользователей.

## Alternatives considered

- Писать из браузера в YouGile — ключ в бандле.
- Сразу Java, как support — правильный дом позже; этот репозиторий Java не меняет.
- Воркер, который читает `lp_lead` — без отправки снимка воркеру нечего читать.

## Consequences

Нужен `YOUGILE_API_KEY` на хосте приложения. На Pages воронка не обновляется. Когда CRM переедет в Java, маршрут Next удалить.
