# file-extension-policy-manager

파일 확장자 차단 정책을 관리하는 웹 애플리케이션입니다.  
고정 확장자의 체크 상태를 저장할 수 있고, 커스텀 확장자를 추가/삭제할 수 있습니다.  
입력값 정규화, 중복 방지, 최대 개수 제한 등 실제 운영 환경을 고려한 검증 로직을 반영했습니다.

---

## 1. 프로젝트 소개

파일 업로드 보안 정책을 보다 쉽게 관리할 수 있도록 만든 관리형 웹 애플리케이션입니다.

- 고정 확장자(`bat`, `cmd`, `com`, `cpl`, `exe`, `scr`, `js`)의 차단 여부를 체크박스로 관리할 수 있습니다.
- 커스텀 확장자를 직접 추가/삭제할 수 있습니다.
- 모든 변경 사항은 DB에 저장되며, 새로고침 이후에도 상태가 유지됩니다.
- 서버/클라이언트 양쪽에서 동일한 validation 규칙을 적용해 입력 품질을 보장하도록 구성했습니다.

---

## 2. 기술 스택

### Backend
- Node.js
- Express

### Frontend
- HTML
- CSS
- JavaScript
- jQuery

### Database
- MySQL 8

### Infra / Deployment
- Nginx
- Docker / Docker Compose
- AWS EC2 배포 고려

---

## 3. 실행 방법

### 3-1. 로컬 실행

사전 준비:

- Node.js 20 이상
- MySQL 8 이상

실행 순서:

1. `.env.example` 파일을 복사해 `.env` 파일을 생성합니다.
2. 로컬에서 직접 실행할 경우 `.env` 의 DB 접속 정보를 로컬 MySQL 기준으로 수정합니다.

```dotenv
DB_HOST=127.0.0.1
DB_USER=root
DB_PASSWORD=로컬_MYSQL_비밀번호
```

3. 의존성을 설치합니다.

```bash
npm install
```

4. DB 초기 스키마를 반영합니다.

```bash
mysql -u root -p < init.sql
```

5. 서버를 실행합니다.

```bash
npm start
```

개발 중 자동 재시작이 필요하면 아래 명령을 사용할 수 있습니다.

```bash
npm run dev
```

접속 주소:

- App: `http://localhost:3000`
- Health Check: `http://localhost:3000/health`

### 3-2. Docker Compose 실행

1. `.env.example` 파일을 복사해 `.env` 파일을 생성합니다.
2. 아래 명령으로 전체 스택을 실행합니다.

```bash
docker compose up -d --build
```

기본 접속 주소:

- App: `http://localhost`
- Health Check: `http://localhost/health`

자주 사용하는 명령:

```bash
docker compose logs -f
docker compose ps
docker compose down
```

DB 초기화까지 다시 하고 싶다면:

```bash
docker compose down -v
docker compose up -d --build
```

참고:

- `init.sql` 은 MySQL 데이터 볼륨이 비어 있을 때만 자동 실행됩니다.
- Nginx는 80 포트로 요청을 받고 Express 앱 컨테이너로 프록시합니다.

### 3-3. 배포 주소

- 배포 주소: 미배포

### 3-4. Git 주소

- Git 주소: 제출 시 입력 예정

---

## 4. 요구사항 구현 범위

### 구현 완료

- 고정 확장자 체크/해제
- 커스텀 확장자 추가/삭제
- DB 영속화
- 새로고침 후 상태 유지
- 전체 정책 조회 API
- 고정 확장자 상태 변경 API
- 커스텀 확장자 추가 API
- 커스텀 확장자 삭제 API
- Health Check API
- jQuery AJAX 기반 프론트엔드 연동
- Docker Compose 기반 `app + db + nginx` 구성

### 고정 확장자 목록

- `bat`
- `cmd`
- `com`
- `cpl`
- `exe`
- `scr`
- `js`

---

## 5. 주요 기능

- 고정 확장자 차단 여부를 체크박스로 즉시 저장
- 커스텀 확장자 추가/삭제
- 정책 데이터 DB 저장 및 유지
- 페이지 재접속/새로고침 후 상태 복원
- 성공/실패 메시지 UI 표시

---

## 6. Validation / 정책 처리 기준

커스텀 확장자 입력에 대해 아래 규칙을 적용했습니다.

- 최대 20자
- 최대 200개
- 앞뒤 공백 제거
- 대소문자 구분 없이 소문자로 정규화
- 선행 점(`.`) 제거
- 영문/숫자만 허용
- 고정 확장자와 중복 방지
- 커스텀 확장자 간 중복 방지

입력값 예시:

- ` .ZIP ` -> `zip`
- `Exe` -> 고정 확장자와 중복이므로 등록 불가
- `pdf-file` -> 특수문자 포함으로 등록 불가

---

## 7. API 명세

### 7-1. 전체 정책 조회

- `GET /api/extensions`

응답 예시:

```json
{
  "success": true,
  "message": "확장자 정책 조회에 성공했습니다.",
  "data": {
    "fixedExtensions": [
      { "extension": "bat", "blocked": false, "updatedAt": "2026-03-22T00:00:00.000Z" }
    ],
    "customExtensions": [
      { "id": 1, "extension": "zip", "createdAt": "2026-03-22T00:00:00.000Z" }
    ],
    "customExtensionCount": 1,
    "maxCustomExtensionCount": 200,
    "maxExtensionLength": 20
  }
}
```

### 7-2. 고정 확장자 상태 변경

- `PATCH /api/extensions/fixed/:extension`

요청 예시:

```json
{
  "blocked": true
}
```

### 7-3. 커스텀 확장자 추가

- `POST /api/extensions/custom`

요청 예시:

```json
{
  "extension": "zip"
}
```

### 7-4. 커스텀 확장자 삭제

- `DELETE /api/extensions/custom/:id`

### 7-5. 헬스 체크

- `GET /health`

---

## 8. 예외 응답 형식

에러 응답은 아래와 같은 JSON 형식으로 통일했습니다.

```json
{
  "success": false,
  "message": "이미 등록된 확장자입니다.",
  "error": {
    "code": "DUPLICATE_EXTENSION"
  }
}
```

validation 에러처럼 상세 정보가 필요한 경우 `error.details` 를 추가로 내려주도록 구성했습니다.

---

## 9. DB 구조

### 9-1. fixed_extensions

| 컬럼명 | 타입 | 설명 |
| --- | --- | --- |
| extension | VARCHAR(20) PK | 고정 확장자 |
| blocked | BOOLEAN | 차단 여부 |
| updated_at | DATETIME | 마지막 변경 시각 |

### 9-2. custom_extensions

| 컬럼명 | 타입 | 설명 |
| --- | --- | --- |
| id | BIGINT PK AUTO_INCREMENT | 식별자 |
| extension | VARCHAR(20) UNIQUE | 커스텀 확장자 |
| created_at | DATETIME | 생성 시각 |

---

## 10. 추가 고려사항

추가적으로 다음 사항을 고려했습니다.

- 입력값에 포함될 수 있는 공백, 대문자, 선행 `.` 을 제거/정규화하여 동일 확장자의 중복 등록을 방지했습니다.
- 고정 확장자와 커스텀 확장자 간 중복 등록이 되지 않도록 처리했습니다.
- 커스텀 확장자 최대 길이(20자), 최대 개수(200개)를 서버 단에서도 검증했습니다.
- 중복 등록 경쟁 상황을 방지하기 위해 DB `UNIQUE` 제약을 적용했습니다.
- 새로고침 후에도 상태가 유지되도록 모든 변경 사항을 DB에 반영하도록 구성했습니다.
- 프론트/백엔드 validation 규칙을 유사하게 맞춰 사용자 경험과 데이터 무결성을 함께 고려했습니다.
- Nginx reverse proxy 를 적용해 운영 구조와 유사한 실행 환경을 구성했습니다.
- Docker Compose 기반으로 실행 환경을 통일해 로컬/배포 환경 간 차이를 줄였습니다.
- REST API, Controller, Service, Repository 구조로 역할을 분리해 유지보수성을 높였습니다.

운영 관점 메모:

- 현재 프로젝트는 Docker 재시작 정책과 헬스 체크 기반으로 운영되도록 구성했습니다.
- PM2는 현재 적용하지 않았으며, 단독 Node 프로세스 운영 시 선택적으로 추가할 수 있습니다.

---

## 11. 인프라 구조도

```text
User Browser
   ↓
 Nginx
   ↓
 Express App (API + Static Frontend)
   ↓
 MySQL
```

---

## 12. 프로젝트 포인트 정리

이 프로젝트는 단순 CRUD를 넘어서, 아래와 같은 운영 관점의 요소를 함께 반영한 점이 핵심입니다.

- 정책 데이터의 DB 영속화
- 새로고침 이후 상태 유지
- 입력값 정규화
- 고정/커스텀 확장자 간 중복 방지
- 서버 단 validation
- DB unique 제약 반영
- reverse proxy 구성
- Docker 기반 실행 환경 통일