# 보안 정책

## 지원 버전

| 버전 | 지원 여부 |
|---|---|
| `0.x` (현재) | :white_check_mark: |
| `0.y` (이전) | :x: |

## 취약점 신고

보안 취약점을 발견하신 경우, `BlueHeartsWorkShop/canvas-compositor` 저장소의 [GitHub Security Advisories](https://github.com/BlueHeartsWorkShop/canvas-compositor/security/advisories/new)를 통해 신고해 주시기 바랍니다.

책임 있는 공개(Responsible Disclosure)에 감사드리며, 신속하게 조치하도록 하겠습니다.

## 모범 사례

- Node.js `>=20` 및 `pnpm` 버전을 최신 상태로 유지하세요.
- 커밋 전 `pnpm typecheck`를 실행하여 타입 관련 회귀를 방지하세요.
- `pnpm test`를 실행하여 기존 테스트가 깨지지 않는지 확인하세요.
