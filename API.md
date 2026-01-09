# HubMail Sending API Documentation

## Base URL
`POST /api/v1/send`

## Authentication
Bearer Token authentication is required using an API key generated in the Developer dashboard.
`Authorization: Bearer hk_your_raw_api_key_here`

---

## Example Request (All Features)

This `curl` command demonstrates multi-recipient support (To, CC, BCC), Reply-To, and HTML/Text body content.

```bash
curl -X POST https://hubmail.space/api/v1/send \
  -H "Authorization: Bearer hk_abc123..." \
  -H "Content-Type: application/json" \
  -d 
    "{
    "from": "sender@hubmail.space",
    "to": ["recipient1@example.com", "recipient2@example.com"],
    "cc": "manager@example.com",
    "bcc": ["audit@example.com"],
    "replyTo": "sender@hubmail.space",
    "subject": "Testing HubMail Multi-recipient API",
    "text": "Hello, this is a test email sent via HubMail API.",
    "html": "<h1>Hello</h1><p>This is a <b>test</b> email sent via HubMail API.</p>"
  }"
```

---

## Response Structures

### 1. Success (200 OK)
Returned when the email is successfully accepted by the SMTP server and logged.

```json
{
  "success": true,
  "id": "<550e8400-e29b-41d4-a716-446655440000@hubmail.space>"
}
```

### 2. Unauthorized (401 Unauthorized)
Returned for missing/invalid keys or incorrect Bearer format.

```json
{
  "error": "Invalid API Key"
}
```

### 3. Forbidden (403 Forbidden)
Returned if the key is revoked, expired, missing the `email:send` scope, or if the `from` address is not authorized for that specific key.

```json
{
  "error": "Unauthorized sender address. Key is bound to specific-mailbox@hubmail.space"
}
```

### 4. Validation Error (400 Bad Request)
Returned when the JSON body is malformed or fails schema validation (e.g., invalid email format, missing subject).

```json
{
  "error": "Invalid request body",
  "details": {
    "to": {
      "_errors": ["Invalid email"]
    },
    "subject": {
      "_errors": ["Required"]
    }
  }
}
```

### 5. Not Found (404 Not Found)
Returned when a global key is used but the `from` address does not correspond to any mailbox owned by the user.

```json
{
  "error": "Sender mailbox not found or unauthorized"
}
```

### 6. Server Error (500 Internal Server Error)
Returned for SMTP connection failures or database issues.

```json
{
  "error": "Internal Server Error"
}
```
