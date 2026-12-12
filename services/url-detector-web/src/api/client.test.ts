import { afterEach, describe, expect, it, vi } from "vitest";
import { analyzeUrl } from "./client";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("analyzeUrl offline behavior", () => {
  it("uses local structure checks when the configured API cannot be reached", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "/api");
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));

    const result = await analyzeUrl("http://192.0.2.10/login?redirect=account");

    expect(result.analysisMode).toBe("on-device");
    expect(result.features.host_based.is_ip_address).toBe(true);
    expect(result.features.content_based.has_redirect_parameter).toBe(true);
    expect(result.findings.map(({ title }) => title)).toContain("IP-address destination");
    expect(result.mlPrediction.label).toBe("not_run");
  });

  it("uses local checks when the analysis API is unavailable", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "/api");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 503 }));

    const result = await analyzeUrl("https://example.com/verify");

    expect(result.analysisMode).toBe("on-device");
    expect(result.features.content_based.suspicious_terms).toContain("verify");
  });

  it("uses a Render service hostname as the HTTPS API base", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "shieldcheck-api.onrender.com");
    const fetchMock = vi.fn().mockResolvedValue({ ok: false, status: 503 });
    vi.stubGlobal("fetch", fetchMock);

    await analyzeUrl("https://example.com");

    expect(fetchMock).toHaveBeenCalledWith(
      "https://shieldcheck-api.onrender.com/api/analyze",
      expect.objectContaining({ method: "POST" }),
    );
  });

  it("reports invalid local input instead of returning a safe-looking fallback", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "");

    await expect(analyzeUrl("not a URL")).rejects.toThrow("Enter a complete web address");
  });
});
