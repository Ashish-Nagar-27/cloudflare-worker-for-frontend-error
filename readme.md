# Cloudflare Worker – Frontend Error to Slack Reporter

This project is a **Cloudflare Worker** that receives error reports from frontend applications and forwards them to **Slack** using an Incoming Webhook.

It is designed to work **without relying on an existing backend**, so frontend errors can still be reported even if your main backend is down.

---

## 🚀 Why this exists

Frontend applications often fail silently in production:
- JavaScript runtime errors
- Network failures
- Unexpected edge cases

Sending these errors directly to Slack helps you:
- Detect issues immediately
- Debug faster
- Avoid backend dependency
- Keep secrets secure

This Worker acts as a **secure, serverless bridge** between frontend apps and Slack.

---

## 🧠 How it works

Frontend App → Cloudflare Worker → Slack Webhook

- Frontend sends clean error data (JSON)
- Worker formats Slack message
- Slack webhook remains hidden and secure

---

## ✨ Features

- Serverless (no servers to manage)
- Secure Slack webhook handling
- CORS restricted to allowed domains
- Works even if backend is down
- Free-tier friendly
- Global edge execution

---

## 🛠 Tech Stack

- Cloudflare Workers
- Wrangler CLI
- Slack Incoming Webhooks
- JavaScript (ES Modules)

---

## 📁 Project Structure

```
slack-error-worker/
├── src/
│   └── index.js
├── wrangler.json
├── package.json
└── README.md
```

---

## 🔐 Secrets & Environment Variables

Sensitive values are stored using Wrangler secrets.

### Required Secret

| Name | Description |
|-----|-------------|
| SLACK_WEBHOOK_URL | Slack Incoming Webhook URL |

Add the secret:

```bash
npx wrangler secret put SLACK_WEBHOOK_URL
```

---

## 🌍 CORS Configuration

Allowed origins:
- http://localhost:5173
- http://localhost:5174
- http://localhost:5175
- https://app.trackocity.io
- https://stagging.trackocity.io

Requests from other origins are blocked by the browser.

---

## 🧪 Local Development

Install dependencies:

```bash
npm install
```

Run locally with secrets:

```bash
npx wrangler dev --remote
```

Worker runs at:

```
http://localhost:8787
```

---

## 🧾 Test with curl

```bash
curl -X POST http://localhost:8787 \
  -H "Content-Type: application/json" \
  -d '{
    "workspaceId": "frontend-app",
    "type": "Frontend",
    "endpoint": "/checkout",
    "message": "Test error",
    "stack": "stack trace"
  }'
```

---

## 🚀 Deployment

Deploy globally:

```bash
npx wrangler deploy
```

You will get a URL like:

```
https://slack-error-worker.<account>.workers.dev
```

---

## 🌐 Frontend Usage

```js
fetch("https://slack-error-worker.<account>.workers.dev", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    workspaceId: "frontend-app",
    type: "Frontend",
    endpoint: window.location.pathname,
    message: error.message,
    stack: error.stack,
    time: new Date().toISOString(),
  }),
});
```

---

## 🔄 Updating the Worker

1. Update src/index.js
2. Test locally:
   ```bash
   npx wrangler dev --remote
   ```
3. Deploy:
   ```bash
   npx wrangler deploy
   ```

---

## 📜 About Wrangler

Wrangler is Cloudflare’s CLI for Workers.

Common commands:

```bash
npx wrangler dev --remote
npx wrangler deploy
npx wrangler secret put NAME
npx wrangler tail
```

---

## 🧯 Free Tier

Cloudflare Workers Free Plan includes:
- 100,000 requests/day
- No credit card required

Perfect for error reporting.

---

## 📌 Best Practices

- Never hardcode secrets
- Keep Slack formatting inside Worker
- Restrict CORS
- Commit code, not secrets

---

## 📄 License

MIT