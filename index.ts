export interface SendEmailOptions {
  /** Sender email address (e.g., "sender@hubmail.space") */
  from: string;
  /** Primary recipient(s) */
  to: string | string[];
  /** Carbon copy recipient(s) */
  cc?: string | string[];
  /** Blind carbon copy recipient(s) */
  bcc?: string | string[];
  /** Reply-to email address */
  replyTo?: string;
  /** Email subject line */
  subject: string;
  /** Plain text version of the email */
  text?: string;
  /** HTML version of the email */
  html?: string;
}

export interface SendEmailResponse {
  success: true;
  id: string;
}

export interface HubMailErrorResponse {
  error: string;
  details?: Record<string, { _errors: string[] }>;
}

export interface HubMailConfig {
  /** HubMail API Key. Defaults to process.env.HUBMAIL_KEY */
  apiKey?: string;
  /** Base URL for the HubMail API. Defaults to 'https://hubmail.space' */
  baseUrl?: string;
}

export class HubMailError extends Error {
  public readonly status: number;
  public readonly details?: Record<string, { _errors: string[] }>;

  constructor(message: string, status: number, details?: Record<string, { _errors: string[] }>) {
    super(message);
    this.name = "HubMailError";
    this.status = status;
    this.details = details;
  }
}

export class HubMail {
  private readonly apiKey: string;
  private readonly baseUrl: string;

  constructor(config: HubMailConfig = {}) {
    const apiKey = config.apiKey ?? process.env.HUBMAIL_KEY;
    if (!apiKey) {
      throw new Error(
        "HubMail API key is required. Provide it in the constructor or set the HUBMAIL_KEY environment variable."
      );
    }
    this.apiKey = apiKey;
    this.baseUrl = (config.baseUrl ?? "https://hubmail.space").replace(/\/$/, "");
  }

  /**
   * Sends an email via the HubMail API.
   * @param options Email sending options including recipients, subject, and body.
   * @returns A promise that resolves to the API success response.
   * @throws HubMailError if the API returns an error or if the request fails.
   */
  async send(options: SendEmailOptions): Promise<SendEmailResponse> {
    const response = await fetch(`${this.baseUrl}/api/v1/send`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(options),
    });

    const data = await response.json();

    if (!response.ok) {
      const errorData = data as HubMailErrorResponse;
      throw new HubMailError(
        errorData.error || "Failed to send email",
        response.status,
        errorData.details
      );
    }

    return data as SendEmailResponse;
  }
}

export default HubMail;
