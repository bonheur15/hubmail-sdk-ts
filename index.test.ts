import { HubMail, HubMailError } from "./index.ts";
import { expect, test, describe, mock, beforeEach } from "bun:test";

describe("HubMail SDK", () => {
  const originalEnv = process.env.HUBMAIL_KEY;

  beforeEach(() => {
    process.env.HUBMAIL_KEY = originalEnv;
  });

  test("should throw error if API key is missing", () => {
    delete process.env.HUBMAIL_KEY;
    expect(() => new HubMail()).toThrow("HubMail API key is required");
  });

  test("should use API key from constructor", () => {
    const sdk = new HubMail({ apiKey: "test-key" });
    expect(sdk["apiKey"]).toBe("test-key");
  });

  test("should use default baseUrl if not provided", () => {
    const sdk = new HubMail({ apiKey: "test-key" });
    expect(sdk["baseUrl"]).toBe("https://hubmail.space");
  });

  test("should send email successfully", async () => {
    const mockFetch = mock(() =>
      Promise.resolve(
        new Response(
          JSON.stringify({
            success: true,
            id: "<test@hubmail.space>",
          }),
          { status: 200 }
        )
      )
    );

    globalThis.fetch = mockFetch;

    const sdk = new HubMail({ apiKey: "hk_test" });
    const result = await sdk.send({
      from: "sender@hubmail.space",
      to: "recipient@example.com",
      subject: "Test Subject",
      text: "Test body",
    });

    expect(result.success).toBe(true);
    expect(result.id).toBe("<test@hubmail.space>");
    expect(mockFetch).toHaveBeenCalled();
    
    const [url, init] = mockFetch.mock.calls[0];
    expect(url).toBe("https://hubmail.space/api/v1/send");
    expect(init.method).toBe("POST");
    expect(init.headers["Authorization"]).toBe("Bearer hk_test");
  });

  test("should handle API errors with HubMailError", async () => {
    const mockFetch = mock(() =>
      Promise.resolve(
        new Response(
          JSON.stringify({
            error: "Invalid API Key",
          }),
          { status: 401 }
        )
      )
    );

    globalThis.fetch = mockFetch;

    const sdk = new HubMail({ apiKey: "hk_invalid" });
    
    try {
      await sdk.send({
        from: "sender@hubmail.space",
        to: "recipient@example.com",
        subject: "Test Subject",
      });
      throw new Error("Should have thrown");
    } catch (e: any) {
      expect(e).toBeInstanceOf(HubMailError);
      expect(e.message).toBe("Invalid API Key");
      expect(e.status).toBe(401);
    }
  });

  test("should handle validation errors with details", async () => {
    const mockFetch = mock(() =>
      Promise.resolve(
        new Response(
          JSON.stringify({
            error: "Invalid request body",
            details: {
              to: { _errors: ["Invalid email"] }
            }
          }),
          { status: 400 }
        )
      )
    );

    globalThis.fetch = mockFetch;

    const sdk = new HubMail({ apiKey: "hk_test" });
    
    try {
      await sdk.send({
        from: "sender@hubmail.space",
        to: "invalid",
        subject: "Test Subject",
      });
      throw new Error("Should have thrown");
    } catch (e: any) {
      expect(e).toBeInstanceOf(HubMailError);
      expect(e.status).toBe(400);
      expect(e.details.to._errors).toContain("Invalid email");
    }
  });
});
