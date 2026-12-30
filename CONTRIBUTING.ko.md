# canvas-compositor 기여 가이드

## 지원 환경

- **Node.js**: `>=20`
- **패키지 매니저**: `pnpm` (v10+)
- **플랫폼**: 크로스 플랫폼 (Linux, macOS, Windows WSL)

## 시작하기

```bash
# 1. 의존성 설치 (고정 잠금 파일)
pnpm install --frozen-lockfile

# 2. 타입 검사
pnpm typecheck

# 3. 테스트 실행
pnpm test

# 4. 패키지 빌드
pnpm build
```

## 작업 명령어

| 명령어 | 설명 |
|---|---|
| `pnpm install --frozen-lockfile` | 고정된 의존성 버전 설치 |
| `pnpm typecheck` | `tsc --noEmit` 실행 |
| `pnpm test` | `vitest run` 실행 |
| `pnpm build` | `tsup`으로 dist/ 생성 |
| `pnpm check:pack` | `publint` 및 `attw`로 패키징 검사 |

## 풀 리퀘스트 체크리스트

- [ ] 기존 스타일 준수 (`src/index.ts` 컨벤션 참고)
- [ ] 새로운 타입/인터페이스는 `src/index.ts`에서 내보내기
- [ ] `pnpm typecheck` 통과
- [ ] `pnpm test` 통과, 신규 실패 없음
- [ ] `pnpm build` 성공
- [ ] 표면/API 변경 시 README 및 docs/ 문서 업데이트
- [ ] 커밋 메시지는 Conventional Commits 형식 권장 (선택)

## CI 참조

이 프로젝트는 GitHub Actions를 사용합니다. 전체 CI 워크플로우는 `.github/workflows/ci.yml`에 위치합니다.
