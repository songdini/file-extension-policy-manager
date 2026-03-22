# 📁 파일 확장자 차단 정책 관리 시스템

파일 업로드 보안 정책을 관리하는 웹 애플리케이션입니다.  
고정 확장자의 체크 상태를 저장할 수 있고, 커스텀 확장자를 추가/삭제할 수 있습니다.

입력값 정규화, 중복 방지, 최대 개수 제한, DB 영속화 등 실제 운영 환경을 고려한 검증 로직을 함께 반영했습니다.

---

## 📸 화면 미리보기

> 아래 이미지는 README용 샘플 데이터 기준 UI 프리뷰입니다.

![파일 확장자 차단 화면](docs/app-preview.png)

---

## 🧾 프로젝트 소개

- 고정 확장자 `bat`, `cmd`, `com`, `cpl`, `exe`, `scr`, `js` 를 체크박스로 관리합니다.
- 체크/해제 상태는 DB에 저장되며, 새로고침 후에도 유지됩니다.
- 커스텀 확장자는 직접 추가/삭제할 수 있습니다.
- 프론트와 백엔드 모두 validation 을 적용해 잘못된 입력을 방지합니다.
- Nginx + Express + MySQL + Docker Compose 구성으로 실행 환경을 일관되게 맞췄습니다.

---

## 🛠 기술 스택

| 구분 | 기술 |
| --- | --- |
| Frontend | HTML, CSS, JavaScript, jQuery |
| Backend | Node.js, Express |
| Database | MySQL 8 |
| Infra | Nginx, Docker, Docker Compose |
| Deployment | AWS EC2 배포 고려 |

---

## ✅ 요구사항 구현 범위

### 구현 완료

- 고정 확장자 체크/해제
- 고정 확장자 상태 DB 저장 및 새로고침 유지
- 커스텀 확장자 추가/삭제
- 커스텀 확장자 최대 200개 제한
- 커스텀 확장자 최대 길이 20자 제한
- 고정/커스텀 확장자 중복 방지
- 입력값 정규화
- 전체 정책 조회 API
- 고정 확장자 상태 변경 API
- 커스텀 확장자 추가 API
- 커스텀 확장자 삭제 API
- Health Check API
- jQuery AJAX 기반 프론트 연동
- Docker Compose 기반 `app + db + nginx` 실행 구조

### 고정 확장자 목록

- `bat`
- `cmd`
- `com`
- `cpl`
- `exe`
- `scr`
- `js`

---

## ✨ 주요 기능

### 1. 고정 확장자 관리

- 기본값은 모두 `unchecked`
- 체크박스 변경 시 즉시 저장
- 새로고침 후에도 상태 유지

### 2. 커스텀 확장자 관리

- 입력 후 추가 버튼 클릭 시 DB 저장
- 등록 목록을 태그 형태로 표시
- `X` 버튼 클릭 시 삭제

### 3. 영속성 및 응답 처리

- 모든 정책 변경 사항을 DB에 반영
- 예외 응답은 JSON 형식으로 통일
- 성공/실패 메시지를 UI에 표시

---

## 🔍 Validation / 정책 처리 기준

커스텀 확장자 입력에는 아래 규칙을 적용했습니다.

- 최대 길이: `20자`
- 최대 개수: `200개`
- `trim()` 처리
- `lowercase` 처리
- 선행 `.` 제거
- 영문/숫자만 허용
- 고정 확장자와 중복 금지
- 커스텀 확장자 간 중복 금지

### 입력값 정규화 예시

| 입력값 | 저장/처리 결과 |
| --- | --- |
| ` .ZIP ` | `zip` |
| `Sh` | `sh` |
| `.exe` | 고정 확장자와 중복되어 등록 불가 |
| `pdf-file` | 특수문자 포함으로 등록 불가 |

---

## 🚀 실행 방법

### 1. 로컬 실행

#### 사전 준비

- Node.js 20 이상
- MySQL 8 이상

#### 실행 순서

1. `.env.example` 을 복사해 `.env` 파일을 생성합니다.
2. 로컬 MySQL 환경에 맞게 `.env` 값을 수정합니다.
3. 의존성을 설치합니다.
4. `init.sql` 을 실행해 DB와 테이블을 초기화합니다.
5. 서버를 실행합니다.

```bash
npm install
mysql -u root -p < init.sql
npm start
```

개발 모드:

```bash
npm run dev
```

접속 주소:

- App: `http://localhost:3000`
- Health: `http://localhost:3000/health`

### 2. Docker Compose 실행

```bash
docker compose up -d --build
```

접속 주소:

- App: `http://localhost`
- Health: `http://localhost/health`

자주 사용하는 명령:

```bash
docker compose logs -f
docker compose ps
docker compose down
```

DB 초기화까지 다시 진행할 때:

```bash
docker compose down -v
docker compose up -d --build
```

### 3. AWS EC2 배포 개요

1. EC2 인스턴스 생성
2. Docker / Docker Compose 설치
3. 프로젝트 소스 업로드 또는 Git clone
4. `.env` 운영값 설정
5. `docker compose up -d --build` 실행
6. Nginx 80 포트 오픈 및 보안 그룹 설정

---

## 📡 API 명세

| Method | Endpoint | 설명 |
| --- | --- | --- |
| `GET` | `/api/extensions` | 고정/커스텀 확장자 전체 조회 |
| `PATCH` | `/api/extensions/fixed/:extension` | 고정 확장자 차단 상태 변경 |
| `POST` | `/api/extensions/custom` | 커스텀 확장자 추가 |
| `DELETE` | `/api/extensions/custom/:id` | 커스텀 확장자 삭제 |
| `GET` | `/health` | 서버/DB 상태 확인 |

### 예시 응답

```json
{
  "success": true,
  "message": "확장자 정책 조회에 성공했습니다.",
  "data": {
    "fixedExtensions": [
      {
        "extension": "bat",
        "blocked": false,
        "updatedAt": "2026-03-22T00:00:00.000Z"
      }
    ],
    "customExtensions": [
      {
        "id": 1,
        "extension": "zip",
        "createdAt": "2026-03-22T00:00:00.000Z"
      }
    ],
    "customExtensionCount": 1,
    "maxCustomExtensionCount": 200,
    "maxExtensionLength": 20
  }
}
```

### 예외 응답 형식

```json
{
  "success": false,
  "message": "이미 등록된 확장자입니다.",
  "error": {
    "code": "DUPLICATE_EXTENSION"
  }
}
```

---

## 🗄 DB 구조

### `fixed_extensions`

| 컬럼명 | 타입 | 설명 |
| --- | --- | --- |
| `extension` | `VARCHAR(20)` PK | 고정 확장자 |
| `blocked` | `BOOLEAN` | 차단 여부 |
| `updated_at` | `DATETIME` | 마지막 수정 시각 |

### `custom_extensions`

| 컬럼명 | 타입 | 설명 |
| --- | --- | --- |
| `id` | `BIGINT` PK AUTO_INCREMENT | 식별자 |
| `extension` | `VARCHAR(20)` UNIQUE | 커스텀 확장자 |
| `created_at` | `DATETIME` | 생성 시각 |

---

## 🧱 인프라 구조

```text
User Browser
    ↓
Nginx (Reverse Proxy)
    ↓
Express App (API + Static Frontend)
    ↓
MySQL
```

---

## 💭 추가 고려사항

- 입력값에 포함될 수 있는 공백, 대문자, 선행 `.` 을 제거/정규화하여 동일 확장자의 중복 등록을 방지했습니다.
- 고정 확장자와 커스텀 확장자 간 중복 등록이 되지 않도록 처리했습니다.
- 커스텀 확장자 최대 길이 `20자`, 최대 개수 `200개` 를 서버 단에서도 검증했습니다.
- DB `UNIQUE` 제약을 적용해 중복 등록 경쟁 상황도 방지했습니다.
- 새로고침 후에도 상태가 유지되도록 모든 변경 사항을 DB에 저장하도록 구성했습니다.
- 프론트/백엔드 validation 규칙을 유사하게 맞춰 사용자 경험과 데이터 무결성을 함께 고려했습니다.
- Nginx reverse proxy 를 적용해 운영 환경과 비슷한 구조로 구성했습니다.
- Docker Compose 로 실행 환경을 통일해 로컬과 배포 환경 차이를 줄였습니다.
- 백엔드는 `routes / controllers / services / repositories / utils / middlewares` 구조로 분리해 유지보수성을 높였습니다.

---

## 🌐 배포 주소

- 배포 URL: [http://3.26.228.13/]

## 🔗 Git 주소

- Repository: [https://github.com/songdini/file-extension-policy-manager]

---

## 📌 프로젝트 한 줄 정리

고정 확장자와 커스텀 확장자 정책을 안전하게 관리하기 위해,  
정규화 + 중복 방지 + 서버 검증 + DB 영속화까지 고려해 구현한 파일 확장자 차단 정책 관리 시스템입니다.
