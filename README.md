# 보드로그

보드게임 모임의 날짜별 플레이 기록을 남기고, 여러 판의 승자와 사진을 함께 살펴보는 반응형 웹 앱입니다.

## 1. 주요 기능

- 날짜별 모임 기록을 최신순으로 묶어 표시
- 게임별 분류, 진행 시간, 참여자, 메모 기록
- 한 모임에서 진행한 여러 판과 공동 승자 기록
- 참여자 추가 및 이름이 같은 사람의 개별 구분
- 플레이 사진과 룰북 이미지 여러 장 업로드
- 게임 이름 검색, 참여자별 누적 승리 수 확인
- 기록 생성·상세 조회·수정·삭제
- 모바일 상단 햄버거 메뉴와 로딩·오류·빈 상태 화면

## 2. 화면 경로

GitHub Pages의 새로고침에서도 경로가 유지되도록 `HashRouter`를 사용합니다.

| 경로 | 화면 |
|---|---|
| `/` | 최근 모임 기록과 참여자별 승리 수 |
| `/records` | 기록 목록과 게임 이름 검색 |
| `/records/new` | 모임 기록 작성 |
| `/records/:id` | 기록 상세와 삭제 |
| `/records/:id/edit` | 기록 수정 |
| `/about` | 앱과 데이터 구성 안내 |
| 그 외 경로 | Not Found |

## 3. 기록 입력 규칙

- 모임 날짜는 오늘 또는 과거 날짜로 입력
- 게임 이름은 필수, 최대 80자
- 분류는 제공 목록에서 하나 이상 선택
- 전체 진행 시간은 분 단위로 입력
- 참여자는 한 명 이상 선택하고, 새 이름을 추가 가능
- 기본 참여자는 주연·선미·지영·지혜
- 한 기록에 여러 판을 추가하고 각 판의 승자와 공동 승자를 선택
- 사진과 룰북 이미지는 선택 항목이며 각각 최대 10장
- 이미지는 업로드 전에 긴 변 1,600px 이하의 WebP로 압축

## 4. 기술 구성과 데이터 흐름

- `src/pages/`: 경로별 화면 구성
- `src/components/`: 폼, 날짜별 목록, 참여자 선택, 판별 승자, 이미지 갤러리 등 재사용 UI
- `src/hooks/`: 목록·상세·참여자 요청 및 폼 상태 관리
- `src/lib/`: 검증, 이미지 압축, 날짜 그룹·승리 집계와 저장소 구현
- `src/context/`: 저장소와 알림 상태를 앱 화면에 공유
- `supabase/schema.sql`: Supabase 테이블, Storage 버킷, 과제용 공개 정책

재사용 컴포넌트는 8개 이상입니다. 예를 들어 `AsyncView`는 공통 요청 상태, `SessionForm`은 기록 입력, `ParticipantsPicker`는 참여자 선택, `RoundsEditor`는 판별 승자 입력, `ImageUploadField`와 `ImageGallery`는 이미지 입력과 표시를 맡습니다.

화면의 이벤트가 hook의 state를 바꾸면 React가 다시 렌더링합니다. 저장 요청은 `repository` 인터페이스를 거쳐 Supabase 또는 브라우저 메모리 저장소에 전달됩니다.

## 5. 실행 방법

Node.js 22.12 이상이 필요합니다.

```bash
npm ci
npm run dev:memory
```

메모리 모드는 브라우저 `localStorage`에 기록을 저장합니다. 실제 배포처럼 Supabase를 연결하려면 프로젝트 루트에 `.env.local`을 만들고 다음 값을 설정합니다.

```dotenv
VITE_DATA_BACKEND=supabase
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<publishable-or-anon-key>
```

Supabase SQL Editor에서 [`supabase/schema.sql`](supabase/schema.sql)을 실행한 뒤 `npm run dev`를 실행합니다. 이 스키마는 기존 `games` 테이블을 삭제하지 않고 `boardlog_sessions`, `boardlog_members`와 `boardlog-images`를 추가합니다.

## 6. 배포

- GitHub Actions가 `main` 브랜치 push 후 빌드와 배포를 진행합니다.
- 저장소 Actions secrets에 `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`를 등록합니다.
- 앱 주소: <https://jjerygirl-tech.github.io/codyssey-M1-2/>
- anon 키는 브라우저에 포함되는 공개 키입니다. 테이블과 Storage는 과제 앱에서 누구나 조회·추가·수정·삭제할 수 있도록 공개 RLS 정책을 사용합니다.
- 기록과 이미지에 개인 식별 정보나 공개를 원치 않는 사진을 입력하지 마세요.

## 7. 평가 기준 설명

### 커스텀 hook과 폴더 분리

`useSessions`, `useSessionDetail`, `useMembers`, `useSessionForm`이 데이터 요청과 폼 상태를 화면 컴포넌트에서 분리합니다. 페이지, 공통 UI, hook, 데이터 검증·저장소를 역할별 폴더에 나눴습니다.

### 공통 컴포넌트와 비동기 상태

여러 화면에서 반복되는 카드, 버튼, 알림, 폼 필드와 이미지 입력을 컴포넌트로 분리했습니다. `AsyncView`는 요청 상태에 따라 Loading, Error, Empty 또는 정상 콘텐츠를 표시하고, 오류 화면에서 다시 요청할 수 있습니다.

### props와 state

props는 부모가 자식에게 전달하는 값과 동작입니다. state는 컴포넌트가 관리하는 변경 가능한 화면 데이터입니다. 예를 들어 `SessionForm`은 참여자와 저장 함수를 props로 받고, 입력값·선택 분류·판별 승자는 hook의 state로 관리합니다.

### `useEffect` 의존성 배열

목록 hook인 `useSessions`는 `[repository, reloadKey]`, 상세 hook인 `useSessionDetail`은 `[repository, id, reloadKey]`를 의존성으로 둡니다. 저장소나 ID가 바뀌면 새 요청을 하고, `reloadKey`가 바뀌면 다시 불러옵니다. effect 정리 함수의 `ignore` 플래그가 이전 요청의 늦은 응답을 막아 현재 화면의 state를 덮어쓰지 않게 합니다.

### 비동기 요청의 상태

요청 전에는 `loading`, 성공하면 `success`와 데이터를, 실패하면 `error`와 메시지를 state에 저장합니다. 상세 조회 결과가 없으면 Not Found, 목록이 비면 Empty 상태를 표시합니다. 저장·삭제 중에는 버튼을 비활성화해 중복 제출을 막습니다.

### 상태 변경에 따른 렌더링 예시

1. `MechanismPicker`에서 분류를 누르면 `useSessionForm.toggleMechanism`이 `mechanisms` state를 바꾸고 체크 표시와 검증 메시지가 갱신됩니다.
2. `ParticipantsPicker`에서 참여자를 바꾸면 `setParticipants`가 참여자와 판별 승자 state를 함께 갱신합니다. 참여 해제된 사람은 모든 판의 승자 선택에서 제거됩니다.
3. 저장 버튼을 누르면 `useAsyncAction`의 pending state가 켜져 버튼이 비활성화됩니다. 저장 성공 뒤에는 상세 경로로 이동하고, 실패하면 오류 메시지가 표시됩니다.

### 라우팅부터 화면 갱신까지

주소가 `AppRoutes`의 페이지 컴포넌트로 연결됩니다. 페이지는 데이터를 hook으로 읽고 자식 컴포넌트에 props를 전달합니다. 사용자의 이벤트가 hook state를 변경하거나 저장소 요청을 시작하고, 완료된 state를 기준으로 React가 화면을 다시 렌더링합니다.

### Supabase를 선택한 이유와 연결 시 어려움

Supabase는 PostgreSQL 데이터베이스와 이미지 Storage를 함께 제공해 GitHub Pages 같은 정적 사이트에서도 기록을 공유할 수 있습니다. 연결 시 테이블 컬럼과 앱 모델 이름을 맞추고, Storage 경로 저장과 파일 업로드·삭제를 함께 처리해야 합니다. 공개 CRUD는 RLS와 Storage 정책을 명시해야 동작합니다.

## 8. 빌드 확인

```bash
npm test            # 화면 경로, 검증, 저장소 CRUD 회귀 확인
npm run build:memory
npm run build
npm run preview
```
