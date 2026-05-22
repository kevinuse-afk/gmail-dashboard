# Gmail 대시보드

Gmail 받은편지함 Google Sheets를 읽어 시각화하는 읽기 전용 대시보드 웹앱.

## STEP 0 — 컬럼 스키마 매핑 결과

| 컬럼명 | 추론 타입 | 시각화 |
|--------|-----------|--------|
| 수신일시 | `datetime` | 스파크라인 + 히트맵 |
| 발신자 | `email` | Top 발신자/도메인 랭킹 |
| 제목 | `freetext` | 테이블 |
| 내용 요약 | `longtext` | 검토 카드 뷰 |
| 유형 | `category` | 도넛 차트 |
| 긴급도 | `category` | 도넛 차트 |
| 감정 | `category` | 도넛 차트 |
| 중요도 | `numeric` | KPI + 조건부 굵게 |
| 미회신 여부 | `boolean` | KPI + 조건부 색상 |
| Gmail 링크 | `url` | 클릭 가능 링크 |

---

## 환경 설정

### 1. Node.js 설치
https://nodejs.org (LTS 권장)

### 2. .env.local 작성

```env
GOOGLE_SERVICE_ACCOUNT_JSON={"type":"service_account","project_id":"..."}  ← JSON을 한 줄로
GOOGLE_SHEETS_ID=1yxuLxs9be2SYu9tkMGDIhYgfxYA8ZW79nCvxJhMMzYo
GOOGLE_SHEET_TAB=받은편지함 정리
GOOGLE_CLIENT_ID=xxxxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-xxxxx
ALLOWED_HOSTED_DOMAINS=gmail.com
NEXTAUTH_SECRET=openssl rand -base64 32 으로 생성
NEXTAUTH_URL=http://localhost:3000
```

### 3. 서비스 계정 만들기
1. Google Cloud Console → IAM 및 관리자 → 서비스 계정
2. 새 서비스 계정 생성 → 키 추가 → JSON 다운로드
3. Google Sheets에 서비스 계정 이메일(xxxx@project.iam.gserviceaccount.com)을 **뷰어**로 공유
4. JSON 파일 내용을 한 줄로 압축해 `GOOGLE_SERVICE_ACCOUNT_JSON`에 입력

### 4. Google OAuth (웹 애플리케이션 유형)
1. Google Cloud Console → API 및 서비스 → 사용자 인증 정보
2. OAuth 클라이언트 ID → **웹 애플리케이션** 선택
3. 승인된 리다이렉션 URI:
   - `http://localhost:3000/api/auth/callback/google` (개발)
   - `https://your-domain.vercel.app/api/auth/callback/google` (배포)
4. 클라이언트 ID/Secret → .env.local에 입력

---

## 실행

```bash
npm install
npm run dev       # http://localhost:3000
npx tsc --noEmit  # 타입 검사
```

## Vercel 배포

```bash
vercel --prod
# 환경변수는 Vercel Dashboard → Settings → Environment Variables에 추가
```
