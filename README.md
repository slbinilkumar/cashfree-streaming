# StreamBox — Cashfree Payment Gateway Demo

A minimal streaming subscription site that integrates Cashfree Payment Gateway.  
User subscribes → pays via Cashfree → watches content.

---

## Project Structure

```
cashfree-streaming/
├── public/
│   ├── index.html        ← Subscribe page (email/phone + plan)
│   ├── verify.html       ← Payment verification page
│   └── view.html         ← Video page (shown after payment)
├── api/
│   ├── create-order.js   ← Vercel serverless: creates Cashfree order
│   └── verify-order.js   ← Vercel serverless: verifies payment status
├── package.json
├── vercel.json
└── README.md
```

---

## Setup Steps

### 1. Get Cashfree API Keys

1. Log in to **Cashfree Dashboard** → [https://merchant.cashfree.com](https://merchant.cashfree.com)
2. Go to **Developers → API Keys**
3. Copy your **App ID** and **Secret Key**
4. For testing, use **Sandbox** keys from [https://sandbox.cashfree.com](https://sandbox.cashfree.com)

### 2. Push to GitHub

```bash
cd cashfree-streaming
git init
git add .
git commit -m "initial commit"
git remote add origin https://github.com/YOUR_USERNAME/cashfree-streaming.git
git push -u origin main
```

### 3. Deploy to Vercel

1. Go to [https://vercel.com](https://vercel.com) and sign in with GitHub
2. Click **"Add New → Project"**
3. Import your `cashfree-streaming` repo
4. In **Environment Variables**, add these three:

   | Name                   | Value                     |
   |------------------------|---------------------------|
   | `CASHFREE_APP_ID`      | Your Cashfree App ID      |
   | `CASHFREE_SECRET_KEY`  | Your Cashfree Secret Key  |
   | `CASHFREE_MODE`        | `SANDBOX` (or `PRODUCTION` when live) |

5. Click **Deploy**

### 4. Connect Your Domain

1. In Vercel project → **Settings → Domains**
2. Add your domain (e.g. `yourdomain.com`)
3. Update DNS at your registrar:
   - **CNAME**: `www` → `cname.vercel-dns.com`
   - **A record**: `@` → `76.76.21.21`
4. Vercel issues a free SSL certificate automatically

### 5. Switch to Production

When Cashfree approves your live account:

1. Update Vercel env vars:
   - `CASHFREE_APP_ID` → production App ID
   - `CASHFREE_SECRET_KEY` → production Secret Key
   - `CASHFREE_MODE` → `PRODUCTION`

2. In `public/index.html`, change line:
   ```js
   const cashfree = Cashfree({ mode: "sandbox" });
   // Change to:
   const cashfree = Cashfree({ mode: "production" });
   ```

3. Redeploy on Vercel (push to GitHub or click Redeploy in dashboard)

---

## Test Payments (Sandbox)

Use these test details in Cashfree sandbox checkout:

- **UPI**: `testsuccess@gocash`
- **Card**: `4111 1111 1111 1111`, Expiry: any future date, CVV: `123`
- **Phone OTP**: `123456`

---

## Flow Summary

```
User visits index.html
  → Enters phone/email, clicks Subscribe
  → Frontend calls /api/create-order
  → Backend creates order via Cashfree API
  → Frontend opens Cashfree hosted checkout
  → User pays (UPI / Card / Netbanking)
  → Cashfree redirects to verify.html?order_id=xxx
  → Frontend calls /api/verify-order
  → Backend checks order status via Cashfree API
  → If PAID → redirect to view.html (sample video)
  → If FAILED → show retry option
```
