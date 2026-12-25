# GALFINC ChatGPT Assistant

MCP server scaffold for the GALFINC custom apparel assistant. Built with the official Model Context Protocol TypeScript SDK and Streamable HTTP transport.

## Included tools

- `get_galfinc_profile` — company profile, contacts, location, customer segments, MOQ.
- `search_galfinc_products` — discover product categories and custom services.
- `get_galfinc_order_guide` — ordering flow, sample guidance, and customer brief checklist.
- `prepare_galfinc_quote` — prepares a WhatsApp quote-request message. It does not send messages or calculate a final price.

## Requirements

- Node.js 22.6+
- A public HTTPS hosting endpoint for directory submission.

## Run locally

```bash
npm install
npm start
```

The MCP endpoint is `http://localhost:8787/mcp` (or the configured `PORT`). Health endpoint: `/health`.

Test with MCP Inspector:

```bash
npx @modelcontextprotocol/inspector
```

Choose Streamable HTTP and enter the local MCP URL.

## Deploy

Deploy this folder as a Node.js application on a host that supports persistent Node.js processes and Streamable HTTP. Configure the app root as `chatgpt-app`, install command `npm install`, and startup command `npm start`. Use the host-provided port via `process.env.PORT`.

After deployment, verify:
- `https://YOUR-HOST/`
- `https://YOUR-HOST/health`
- `https://YOUR-HOST/mcp` through MCP Inspector

## Connect to ChatGPT for private testing

In ChatGPT, add a custom MCP app/server and enter the public HTTPS endpoint ending in `/mcp`. Test each tool and review the permissions.

## Public submission checklist

- Deploy a stable public HTTPS endpoint.
- Verify domain ownership in the OpenAI submission flow.
- Prepare app name, description, icon, screenshots, support contact, and a public privacy policy.
- Complete automated scans and resolve all findings.
- Submit for review. Public listing is subject to OpenAI approval.

## Important business-data notes

- No fixed product prices are exposed by this first version.
- MOQ is represented as 24 pcs based on current GALFINC business information; confirm before publishing if policy changes.
- Sample terms and contact information should be reviewed by GALFINC before public release.
- Quote requests are opened in WhatsApp for the customer to send manually; no customer data is stored by this server.
