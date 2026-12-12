import { describe, expect, it } from "vitest";
import { clientIpFrom } from "@/lib/public-form/client-ip";

describe("clientIpFrom", () => {
  it("trusts Cloudflare's header over a faked X-Forwarded-For", () => {
    const h = new Headers({ "cf-connecting-ip": "203.0.113.7", "x-forwarded-for": "1.2.3.4, 203.0.113.7" });
    expect(clientIpFrom(h)).toBe("203.0.113.7");
  });

  it("falls back to X-Forwarded-For, then X-Real-IP, then unknown", () => {
    expect(clientIpFrom(new Headers({ "x-forwarded-for": "198.51.100.1, 10.0.0.1", "x-real-ip": "10.0.0.2" }))).toBe("198.51.100.1");
    expect(clientIpFrom(new Headers({ "x-real-ip": "10.0.0.2" }))).toBe("10.0.0.2");
    expect(clientIpFrom(new Headers())).toBe("unknown");
  });
});
