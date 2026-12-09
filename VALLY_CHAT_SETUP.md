# Vally AI Chat Setup Guide

Vally now has a live chat drawer (`Chat with Vally 💬`) accessible both from Vally's intro/ending overlay and from a floating button on the card.

## 1. Add Your Deepest Feelings & Details
Open [`vally-config.js`](vally-config.js) and edit:
- `feelingsAboutSajeeka`: Write your genuine feelings, why she means so much to you, and what you wish for her.
- `sharedMemoriesAndDetails`: Add any inside jokes or memories you want Vally to remember.
- `pointsAboutNipuna`: Add qualities or thoughtful points you want Vally to bring up naturally when Sajeeka asks about you.

> **Privacy tip:** If your GitHub repository is public and you don't want your deepest feelings readable in `vally-config.js` on GitHub, you can keep `vally-config.js` light and put your most private feelings inside the `PRIVATE_FEELINGS` variable on Cloudflare Workers instead!

## 2. Connect the Free AI Brain (Cloudflare Workers + Gemini)
Never put a real API key inside `vally-config.js` before pushing to GitHub. Instead:

1. Get a free Gemini API key from Google AI Studio.
2. Log into [Cloudflare Workers](https://workers.cloudflare.com/) (free plan) and create a new Worker.
3. Paste the contents of [`cloudflare-worker.js`](cloudflare-worker.js) into the Worker editor and deploy.
4. In the Worker's **Settings → Variables and Secrets**, add:
   - Secret `GEMINI_API_KEY` = your Gemini API key
   - Optional Variable `ALLOWED_ORIGIN` = `https://nipunak98.github.io`
   - Optional Secret `PRIVATE_FEELINGS` = your private notes about Sajeeka
5. Copy your Worker URL (e.g. `https://vally-chat.yourname.workers.dev`) into `endpoint` in [`vally-config.js`](vally-config.js).

## 3. Reading Vally & Sajeeka's Chat as a `.txt` File
You have two ways to get a `.txt` transcript:

### A. Locally on Your PC (Right Now)
- Set `showChatDownloadButton: true` in [`vally-config.js`](vally-config.js) to show a `⬇️` button in Vally's chat header, **or**
- Open your browser DevTools Console while chatting and run:
  ```js
  downloadVallyChatTxt()
  ```
  It immediately downloads `vally-chat-YYYY-MM-DD.txt` with timestamps.

### B. Automatically When Live on GitHub Pages (Cloudflare KV)
1. In the Cloudflare dashboard, go to **Storage & Databases → KV** and create a namespace (e.g., `vally-chat-logs`).
2. Open your Worker → **Settings → Bindings → Add** → choose **KV Namespace**, name the variable `CHAT_LOGS`, and select your namespace.
3. Under **Settings → Variables and Secrets**, add a **Secret** named `EXPORT_SECRET` (any strong password you choose).
4. Whenever Sajeeka chats with Vally, you can download the full `.txt` transcript anytime by visiting:
   `https://your-worker.workers.dev/export.txt?key=YOUR_EXPORT_SECRET`

## 4. Quick Local Testing (Before Deploying the Worker)
If you want to test AI replies locally on your own computer first, you can temporarily paste your key into `localTest.apiKey` inside [`vally-config.js`](vally-config.js) — just remember to clear `localTest.apiKey` back to `""` before committing to GitHub!
