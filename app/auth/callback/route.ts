import { NextResponse } from "next/server";
import { createClient } from "../../../lib/supabase/server";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);

  const code = requestUrl.searchParams.get("code");
  const next = requestUrl.searchParams.get("next");

  const appOrigin =
    process.env.APP_ORIGIN ||
    "https://orderpilot-final.netlify.app";

  const destination =
    next === "/reset-password"
      ? "/reset-password"
      : "/onboarding";

  const redirect = (path: string) => {
    const response = NextResponse.redirect(
      new URL(path, appOrigin),
      303
    );

    response.headers.set(
      "Cache-Control",
      "private, no-store, max-age=0"
    );

    return response;
  };

  if (!code) {
    return redirect("/login?error=invalid_link");
  }

  try {
    const supabase = await createClient();

    const { error } =
      await supabase.auth.exchangeCodeForSession(code);

    if (error) {
      return redirect("/login?error=confirmation_failed");
    }

    return redirect(destination);
  } catch {
    return redirect("/login?error=auth_failed");
  }
}