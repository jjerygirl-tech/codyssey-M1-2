# PLAYLOG — 보드게임 기록장

보드게임의 소장 상태와 플레이 경험을 기록하는 React SPA입니다. 게임별 인원, 플레이 시간, 별점과 메모를 관리합니다.

## 1. 주요 기능

- **대시보드**: 상태별 기록 수와 최근 플레이 표시
- **기록 CRUD**: 게임 기록 등록·조회·수정·삭제
- **검색·필터**: 이름·장르 검색, 상태별 필터와 결과 건수 표시
- **입력 검증**: 필수 항목, 글자 수, 플레이 시간, 장르·상태·별점 검증
- **입력 미리보기**: 작성 중인 정보를 카드로 표시
- **상태 안내**: 로딩·오류·빈 목록·검색 결과 없음·저장 실패 안내
- **저장소 선택**: Supabase 원격 DB 또는 브라우저 localStorage 메모리 모드
- **SPA 탐색**: HashRouter 기반 화면 전환과 잘못된 주소의 404 화면

## 2. 화면 경로

| 경로 | 화면 |
|---|---|
| `/` | 대시보드 |
| `/items` | 기록 목록·검색·필터 |
| `/items/new` | 새 기록 작성 |
| `/items/:id` | 상세 조회·삭제 |
| `/items/:id/edit` | 기록 수정 |
| `/about` | 프로젝트 소개 |
| 그 외 경로 | 404 Not Found |

경로 정의는 [`src/App.jsx`](src/App.jsx)에 있습니다. GitHub Pages는 서버에서 임의의 SPA 경로를 처리하지 않으므로 HashRouter를 사용합니다. 실제 URL은 `/#/items`처럼 `#` 뒤에서 React Router가 해석합니다.

## 3. 실행

Node.js 22.12 이상이 필요합니다.

```bash
npm install
npm run dev:memory
```

메모리 모드는 예시 데이터를 표시하고, 변경 내용은 현재 브라우저의 localStorage에 저장합니다. 별도 Supabase 설정 없이 화면을 확인할 때 사용합니다.

## 4. Supabase 연결과 배포

### 로컬 연결

1. Supabase 프로젝트의 SQL Editor에서 [`supabase/schema.sql`](supabase/schema.sql)을 실행합니다.
2. `.env.example`을 `.env.local`로 복사하고 Project URL과 anon public key를 입력합니다.
3. `VITE_DATA_BACKEND=supabase`를 설정하고 `npm run dev`를 실행합니다.

환경변수는 `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_DATA_BACKEND`입니다. anon key는 브라우저 번들에 포함되는 공개 키입니다. 이 과제의 RLS 정책은 익명 CRUD를 허용하므로 민감한 정보를 저장하지 않습니다. 실제 서비스에는 인증과 사용자별 접근 정책이 필요합니다.

### 배포

- [배포된 PLAYLOG](https://jjerygirl-tech.github.io/codyssey-M1-2/)
- GitHub Actions의 `pages.yml`이 `main` 브랜치 push 때 테스트·빌드·배포를 진행합니다.
- `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`는 GitHub 저장소의 Actions secrets로 전달해 빌드 시점에 주입합니다.
- 배포용 빌드는 Supabase 설정이 빠졌거나 memory 모드이면 중단됩니다. 로컬 데모에는 `npm run build:memory`를 사용합니다.

확인한 배포 동작: 목록에서 Supabase 예시 기록 4개를 조회했고, 임시 기록의 **생성·수정·삭제**를 완료한 뒤 임시 기록을 지웠습니다. 존재하지 않는 주소에서는 404 화면을 확인했습니다.

## 5. 데이터 구조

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

화면과 저장소는 camelCase 모델을 공유합니다. Supabase 어댑터가 `playerCount`와 `player_count`처럼 화면 모델과 DB 필드명을 서로 변환합니다. 저장소에서도 입력값을 재검증합니다.

## 6. 코드 구조와 컴포넌트

| 폴더 | 역할과 분리 이유 |
|---|---|
| `src/pages/` | 라우트별 화면 조립. 화면 흐름을 기능 단위로 찾기 쉬움 |
| `src/components/` | 여러 화면에서 반복되는 UI와 입력 요소 재사용 |
| `src/hooks/` | 데이터 요청, 폼 입력, 비동기 진행 상태를 화면에서 분리 |
| `src/context/` | 저장소와 알림처럼 여러 화면에서 공유하는 값 제공 |
| `src/lib/` | 입력 검증, 설정, 데이터 변환과 저장소 구현 |

재사용 컴포넌트는 18개입니다. 예를 들면 `GameCard`·`GameList`는 기록 목록, `TextField`·`SelectField`·`RatingStars`는 폼 입력, `AsyncView`·`Loading`·`ErrorState`·`EmptyState`는 요청 상태 UI를 맡습니다. **화면 구조나 동작이 달라도 같은 UI 규칙을 유지해야 하는 단위**를 컴포넌트로 나눴습니다.

`AsyncView`는 로딩·요청 오류·빈 상태를 공통 처리합니다. 대시보드·목록·상세·수정 화면이 이 컴포넌트를 사용하므로 상태 UI가 페이지마다 중복되지 않습니다. 폼 저장 오류는 `GameForm`의 `Alert`로 표시합니다.

## 7. 평가기준 대응표

| 평가 기준 | 구현 근거와 확인 내용 |
|---|---|
| 최소 5개 경로와 잘못된 주소 안내 | `src/App.jsx`의 홈·목록·작성·상세·수정·소개 경로와 `*` 경로. 배포본의 존재하지 않는 주소에서 404 확인 |
| 목록·상세·등록·수정·삭제 | `src/lib/repository/`의 공통 저장소 API. 배포본에서 Supabase CRUD 확인 |
| 로딩·오류·빈 상태 | `src/components/AsyncView.jsx`, `Loading.jsx`, `ErrorState.jsx`, `EmptyState.jsx`를 데이터 화면에서 공유 |
| 폼 검증과 제출 중 표시 | `src/hooks/useGameForm.js`, `src/components/GameForm.jsx`, `src/hooks/useAsyncAction.js` |
| 배포본 동작 | GitHub Pages와 Supabase 연결 확인. 임시 데이터 CRUD 후 정리 |
| 커스텀 훅과 폴더 분리 | `useItems`, `useItemDetail`, `useGameForm`, `useAsyncAction`으로 데이터·폼 흐름 분리 |
| 재사용 컴포넌트 8개 이상 | `src/components/`에 18개. 화면·입력·상태 표시처럼 반복되는 역할로 분리 |

## 8. 평가 질문에 답하기

### 커스텀 훅과 폴더를 왜 분리했나요?

> 데이터 요청과 상태 처리를 페이지 JSX 안에 두면 화면마다 같은 로딩·오류 처리 코드가 반복됩니다. `useItems`와 `useItemDetail`에 요청·재시도·상태를 모아 화면은 결과에 따라 무엇을 보여 줄지만 결정하게 했습니다. 폴더도 페이지, 재사용 UI, 상태 로직, 저장소 규칙을 분리해 기능을 찾고 바꾸기 쉽게 구성했습니다.

### 재사용 컴포넌트는 어떤 기준으로 나눴나요? 로딩·오류·빈 화면은 어떻게 통일했나요?

> 여러 화면에서 같은 모양과 동작을 쓰는 단위를 재사용 컴포넌트로 만들었습니다. 예를 들어 `GameCard`는 게임 정보 카드, `TextField`는 검증 메시지가 포함된 입력칸, `ConfirmButton`은 삭제 확인 UI를 담당합니다. `AsyncView`가 `status`를 보고 공통 `Loading`, `ErrorState`, `EmptyState` 중 하나를 보여 주므로 페이지마다 상태 화면을 따로 만들지 않습니다.

### props와 state는 어떻게 다른가요?

> props는 부모가 자식 컴포넌트에 전달하는 읽기 전용 값이나 함수이고, state는 컴포넌트 안에서 바뀌며 화면을 다시 그리게 하는 값입니다. `GameForm`은 `initialValues`, `onSubmit`, `submitting`을 props로 받고, 입력값·터치 여부·제출 여부는 `useGameForm`의 state로 관리합니다. 저장소는 `RepositoryContext`로 앱 여러 화면에 공유합니다.

### `useEffect`는 언제 실행되고 의존성 배열은 무슨 역할을 하나요?

> `useEffect`는 렌더가 화면에 반영된 뒤 실행됩니다. 의존성 배열은 어떤 값이 바뀌었을 때 효과를 다시 실행할지 정합니다. `useItems`는 처음 표시되거나 `repository` 또는 `reloadKey`가 바뀔 때 목록을 요청합니다. `useItemDetail`은 저장소·id·재시도 키가 바뀔 때 해당 기록을 다시 요청합니다. 정리 함수의 `ignore`는 화면이 사라진 뒤 도착한 오래된 응답이 state를 바꾸지 않도록 막습니다.

### 비동기 요청의 로딩·성공·실패·빈 상태는 어떻게 처리하나요?

> `useItems`와 `useItemDetail`이 `status`와 데이터를 state로 관리합니다. 처음에는 `loading`, 요청 성공 시 `success`, 실패 시 `error`가 됩니다. 상세 조회에서 결과가 없으면 `notfound`입니다. 목록이 성공했지만 비어 있으면 `AsyncView`가 빈 상태 UI를 보여 주고, 오류이면 재시도 버튼이 있는 `ErrorState`를 보여 줍니다. 저장·삭제는 `useAsyncAction`의 `pending`과 `error`로 진행 상태와 실패를 표시합니다.

### 상태 변경이 화면 변화로 이어지는 예를 세 가지 말해 보세요.

> 첫째, 입력 이벤트가 `useGameForm.setField`를 호출해 `values`와 `touched`를 바꾸면 검증 결과와 미리보기 카드가 다시 렌더링됩니다. 둘째, `useItems.reload`가 `reloadKey`를 바꾸면 `useEffect`가 목록을 다시 요청하고 `status`가 바뀌어 로딩 화면 또는 목록이 표시됩니다. 셋째, 저장을 시작하면 `useAsyncAction`이 `pending`을 켜서 버튼을 비활성화하고, 완료되면 알림과 상세 화면으로 이동합니다.

### 한 기능의 라우팅부터 렌더링까지 흐름을 설명해 보세요.

> `/items/new` 주소가 `AppRoutes`에서 `GameCreatePage`로 연결됩니다. 페이지는 `GameForm`에 제출 함수를 props로 전달하고, `GameForm`의 입력 이벤트는 `useGameForm` state를 갱신합니다. 제출하면 검증을 통과한 값을 `useAsyncAction`이 `repository.create`에 전달합니다. 성공하면 알림을 띄우고 상세 경로로 이동합니다. 새 상세 페이지에서 `useItemDetail`이 기록을 불러오고 `AsyncView`가 로딩 또는 상세 카드로 렌더링합니다.

### Supabase를 선택한 이유와 연결 과정에서의 어려움은 무엇인가요?

> 별도 서버를 직접 만들지 않고도 PostgreSQL 테이블에 데이터를 저장하고, 배포 사이트와 로컬에서 같은 기록을 볼 수 있어 Supabase를 선택했습니다. 저장소 인터페이스를 분리해 개발 중에는 localStorage로도 실행할 수 있습니다. 연결 중에는 GitHub Pages가 정적 파일만 제공하므로 Supabase URL과 공개 anon key를 빌드 시점에 주입해야 했고, SQL Editor에서 `schema.sql`을 실행하지 않아 `games` 테이블 오류가 났습니다. 테이블과 RLS 정책을 적용해 해결했습니다. 현재 과제 정책은 익명 CRUD이므로 실제 서비스라면 인증과 사용자별 RLS가 필요합니다.

## 9. 빌드

```bash
npm run build:memory # 메모리 모드 빌드 확인
npm run build        # Supabase 설정 기반 빌드
npm run preview      # 빌드 결과 미리보기
```
