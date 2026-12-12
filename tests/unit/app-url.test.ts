import { afterEach, describe, expect, it, vi } from "vitest";
import { appUrl } from "@/lib/app-url";
import { publicEnv } from "@/lib/env";

afterEach(() => vi.unstubAllEnvs());

describe("appUrl", () => {
  it("uses the public app address in production, whatever host the request has", () => {
    vi.stubEnv("NODE_ENV", "production");
    const url = appUrl("/dashboard?x=1", { url: "https://localhost:3000/auth/callback?code=abc" });
    expect(url.href).toBe(new URL("/dashboard?x=1", publicEnv.NEXT_PUBLIC_APP_URL).href);
  });

  it("keeps the request's own address in development", () => {
    vi.stubEnv("NODE_ENV", "development");
    expect(appUrl("/login", { url: "http://localhost:3001/auth/signout" }).href).toBe("http://localhost:3001/login");
  });
});
