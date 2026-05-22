import { signIn } from "@/auth";

export default function LoginPage() {
  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    }}>
      <div style={{
        background: "linear-gradient(180deg, var(--surface) 0%, var(--bg-2) 100%)",
        border: "1px solid var(--border)",
        borderRadius: 16,
        padding: "48px 40px",
        maxWidth: 400,
        width: "100%",
        boxShadow: "inset 0 1px 0 color-mix(in oklch, white 6%, transparent), 0 24px 48px color-mix(in oklch, black 40%, transparent)",
        textAlign: "center",
      }}>
        <div style={{ marginBottom: 8, fontSize: 32 }}>📊</div>
        <h1 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>Gmail 대시보드</h1>
        <p style={{ color: "var(--text-dim)", fontSize: 13, marginBottom: 32, lineHeight: 1.6 }}>
          허용된 Google 계정으로 로그인하세요
        </p>
        <form action={async () => { "use server"; await signIn("google", { redirectTo: "/dashboard" }); }}>
          <button type="submit" style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            width: "100%",
            padding: "12px 20px",
            background: "var(--accent)",
            color: "oklch(10% 0 0)",
            border: "none",
            borderRadius: 8,
            fontSize: 14,
            fontWeight: 600,
            cursor: "pointer",
            fontFamily: "inherit",
          }}>
            <svg width="18" height="18" viewBox="0 0 18 18">
              <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"/>
              <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.258c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"/>
              <path fill="#FBBC05" d="M3.964 10.707A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.707V4.961H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.039l3.007-2.332z"/>
              <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.961L3.964 7.293C4.672 5.163 6.656 3.58 9 3.58z"/>
            </svg>
            Google로 로그인
          </button>
        </form>
      </div>
    </div>
  );
}
