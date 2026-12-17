# PLAYLOG — 보드게임 기록장

보드게임의 소장 상태와 플레이 경험을 기록하는 React SPA입니다. 게임별 인원, 플레이 시간, 별점과 메모를 관리합니다.

## 주요 기능

- **대시보드**: 상태별 기록 수와 최근 플레이 표시
- **기록 CRUD**: 게임 기록 등록·조회·수정·삭제
- **검색·필터**: 이름과 장르 검색, 상태별 필터 및 건수 표시
- **입력 검증**: 필수 항목, 글자 수, 플레이 시간, 장르·상태·별점 검증
- **입력 미리보기**: 작성 중인 내용을 카드로 표시
- **상태 안내**: 로딩·오류·빈 목록·검색 결과 없음·저장 실패 상태 제공
- **저장소 선택**: Supabase 원격 DB 또는 브라우저 localStorage 메모리 모드
- **SPA 탐색**: HashRouter 기반 화면 전환

## 화면 경로

| 경로 | 화면 |
|---|---|
| `/` | 대시보드 |
| `/items` | 기록 목록·검색·필터 |
| `/items/new` | 새 기록 작성 |
| `/items/:id` | 상세 조회·삭제 |
| `/items/:id/edit` | 기록 수정 |
| `/about` | 프로젝트 소개 |

## 실행

Node.js 22.12 이상이 필요합니다.

```bash
npm install
npm run dev:memory
```

메모리 모드는 별도 환경변수 파일 없이 예시 데이터를 표시하며, 변경 내용은 이 브라우저의 localStorage에 저장합니다. `npm run dev:memory`로 실행하면 자동으로 메모리 저장소를 사용합니다.

## Supabase 연결

1. Supabase 프로젝트를 만들고 SQL Editor에서 [`supabase/schema.sql`](supabase/schema.sql)을 실행합니다.
2. `.env.example`을 `.env.local`로 복사하고 Project URL과 anon public key를 입력합니다.
3. `VITE_DATA_BACKEND=supabase`를 설정하고 `npm run dev`를 실행합니다.

환경변수는 `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_DATA_BACKEND`입니다. anon key는 브라우저 번들에 포함되는 공개 키입니다. SQL의 과제용 RLS 정책은 익명 CRUD를 허용하므로 민감한 데이터를 저장하지 마세요. 실제 서비스에는 인증과 사용자별 정책이 필요합니다.

## 데이터 구조

| 필드 | 설명 |
|---|---|
| `title` | 게임 이름, 필수, 최대 80자 |
| `category` | 전략·파티·협력·추리·추상·카드·기타 |
| `player_count` | 플레이 인원 범위 |
| `play_minutes` | 플레이 시간, 1~999분 |
| `status` | `owned`, `wishlist`, `played` |
| `rating` | 별점 0~5 |
| `memo` | 플레이 소감, 최대 1,000자 |
| `created_at`, `updated_at` | 생성·수정 시각 |

화면과 저장소는 camelCase 모델을 공유하고, Supabase 어댑터가 DB의 snake_case 필드로 변환합니다. 저장소에서도 입력을 다시 검증합니다.

## 구현 구조

- `src/pages/`: 라우트별 화면 조립
- `src/components/`: 카드, 폼, 상태 표시, 필터, 입력 요소 재사용
- `src/hooks/`: 데이터 요청, 상세 조회, 폼과 비동기 상태 관리
- `src/lib/validateGame.js`: 입력 검증 규칙
- `src/lib/repository/`: memory·Supabase 저장소 어댑터
- `src/styles.css`: 반응형 레이아웃과 공통 디자인 변수

폼 입력은 controlled input으로 관리합니다. 입력 이벤트가 state를 바꾸고, 검증 결과와 미리보기가 다시 렌더링됩니다. 목록 결과는 `useMemo`로 계산하며 비동기 요청 오류에는 재시도와 안내를 제공합니다.

## 빌드와 배포

```bash
npm run build:memory # 메모리 모드 빌드 확인
npm run build        # Supabase 환경변수 기반 빌드
npm run preview      # 빌드 결과 미리보기
```

GitHub Pages는 저장소 Settings에서 Pages를 GitHub Actions로 설정합니다. Supabase 환경변수는 배포 환경에 등록하고, 아직 연결하지 않았다면 `VITE_DATA_BACKEND=memory`로 데모 배포를 할 수 있습니다.

## 과제 요구사항 대응

| 요구사항 | 구현 |
|---|---|
| React SPA와 여러 화면 | 대시보드·목록·작성·상세·수정·소개 라우트 |
| 재사용 컴포넌트 | 배지, 별점, 입력 필드, 카드, 알림, 확인 버튼 등 |
| 폼 상태·검증 | controlled input, 필드별 오류, 길이 제한, 제출 상태 |
| 데이터 CRUD | 공통 repository 인터페이스와 Supabase/localStorage 구현 |
| 다양한 화면 상태 | 로딩·오류·빈 상태·성공 알림·삭제 확인 |
| 반응형 화면 | 모바일 기본 레이아웃과 넓은 화면 카드 그리드 |
