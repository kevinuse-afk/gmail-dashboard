import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: {
        params: {
          // 로그인 스코프 + 시트 읽기 스코프를 한 번에 요청
          scope: [
            "openid",
            "email",
            "profile",
            "https://www.googleapis.com/auth/spreadsheets.readonly",
          ].join(" "),
          access_type: "offline", // refresh_token 발급
          prompt: "consent",      // 매번 consent → refresh_token 확실히 수령
        },
      },
    }),
  ],

  callbacks: {
    // 도메인 제한
    signIn({ profile }) {
      const allowed = (process.env.ALLOWED_HOSTED_DOMAINS ?? "")
        .split(",")
        .map((d) => d.trim())
        .filter(Boolean);
      if (allowed.length === 0) return true;
      const email = profile?.email ?? "";
      return allowed.some((domain) => email.endsWith("@" + domain));
    },

    // JWT에 access_token + refresh_token 저장
    async jwt({ token, account }) {
      // 최초 로그인 시 account가 존재
      if (account) {
        token.accessToken = account.access_token;
        token.refreshToken = account.refresh_token;
        token.expiresAt = (account.expires_at ?? 0) * 1000; // → ms
        return token;
      }

      // 토큰이 아직 유효한 경우 그대로 반환
      if (Date.now() < (token.expiresAt as number)) {
        return token;
      }

      // 만료 → refresh_token으로 갱신
      try {
        const res = await fetch("https://oauth2.googleapis.com/token", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            client_id: process.env.GOOGLE_CLIENT_ID!,
            client_secret: process.env.GOOGLE_CLIENT_SECRET!,
            grant_type: "refresh_token",
            refresh_token: token.refreshToken as string,
          }),
        });

        if (!res.ok) throw new Error(`Token refresh failed: ${res.status}`);

        const refreshed = await res.json();
        return {
          ...token,
          accessToken: refreshed.access_token,
          expiresAt: Date.now() + refreshed.expires_in * 1000,
          // refresh_token은 구글이 새로 발급하지 않으면 기존 값 유지
          refreshToken: refreshed.refresh_token ?? token.refreshToken,
        };
      } catch {
        return { ...token, error: "RefreshTokenError" };
      }
    },

    // 세션에 access_token 노출 (서버 컴포넌트·API Route에서 사용)
    session({ session, token }) {
      session.accessToken = token.accessToken as string | undefined;
      session.error = token.error as string | undefined;
      return session;
    },
  },

  pages: { signIn: "/login" },
});
