# Ad Platform Integration Setup Guide

This guide walks you through setting up Facebook/Meta Lead Ads, TikTok Lead Generation, and LinkedIn Lead Gen Forms to automatically capture leads in your SolarQualify app.

## Overview

Your app now supports three lead capture methods:
1. **Meta/Facebook Lead Ads** - Webhook-based (real-time)
2. **TikTok Lead Generation** - Webhook-based (real-time)
3. **LinkedIn Lead Gen Forms** - API polling (scheduled sync)

## Prerequisites

- Your app must be publicly accessible (use ngrok for local testing)
- You need admin access to Facebook Pages, TikTok Business accounts, or LinkedIn ad accounts

---

## 1. Meta/Facebook Lead Ads Setup

### Step 1: Create a Facebook App

1. Go to [Facebook Developers](https://developers.facebook.com/)
2. Click **"My Apps"** → **"Create App"**
3. Choose **"Business"** as the app type
4. Fill in app details and create the app

### Step 2: Configure the App

1. In your app dashboard, go to **"Add Products"**
2. Add **"Webhooks"** and **"Facebook Login"**
3. Under **Settings → Basic**:
   - Note your **App ID** and **App Secret**
   - Add your domain to **App Domains**

### Step 3: Set Up Webhooks

1. Go to **Webhooks** in the left sidebar
2. Click **"Edit Subscription"** for **"Page"**
3. Enter your callback URL: `https://yourdomain.com/api/webhooks/meta`
4. Enter a **Verify Token** (create a random string, e.g., `solar_verify_2024`)
5. Subscribe to **"leadgen"** field
6. Click **"Verify and Save"**

### Step 4: Configure Environment Variables

Add these to your `.env` file:

```bash
META_APP_ID=your_app_id_here
META_APP_SECRET=your_app_secret_here
META_VERIFY_TOKEN=solar_verify_2024
META_REDIRECT_URI=https://yourdomain.com/api/oauth/meta/callback
```

### Step 5: Connect Your Facebook Page

1. Visit: `https://yourdomain.com/api/oauth/meta/start`
2. Log in with Facebook and grant permissions
3. Select the Page(s) you want to connect
4. Your pages are now subscribed to webhook events!

### Step 6: Create a Lead Ad Form

1. Go to [Facebook Ads Manager](https://business.facebook.com/adsmanager)
2. Create a new campaign with **"Lead generation"** objective
3. Create your ad and lead form
4. **Important**: Use these exact field names in your form for automatic mapping:
   - `full_name` or `first_name` + `last_name`
   - `email`
   - `phone_number`
   - `street_address` or `address`
   - `city`
   - `zip_code`
   - Custom questions:
     - `monthly_bill` or `monthly_electricity_bill`
     - `credit_score`
     - `roof_type` (optional)
     - `shading` or `roof_shading` (optional)

### Testing

- Use Facebook's [Lead Ads Testing Tool](https://developers.facebook.com/tools/lead-ads-testing)
- Submit a test lead and check your app's `/api/leads` endpoint

---

## 2. TikTok Lead Generation Setup

### Step 1: Create a TikTok Developer App

1. Go to [TikTok for Developers](https://developers.tiktok.com/)
2. Click **"Manage Apps"** → **"Create App"**
3. Fill in app details and create the app

### Step 2: Enable Lead Generation

1. In your app dashboard, go to **"Add Products"**
2. Add **"Lead Generation"**
3. Under **Settings**:
   - Note your **App ID** and **App Secret**
   - Add your redirect URL

### Step 3: Set Up Webhooks

1. Go to **"Webhooks"** in your app settings
2. Enter your webhook URL: `https://yourdomain.com/api/webhooks/tiktok`
3. Subscribe to **"lead.create"** event
4. Save and verify

### Step 4: Configure Environment Variables

Add these to your `.env` file:

```bash
TIKTOK_APP_ID=your_app_id_here
TIKTOK_APP_SECRET=your_app_secret_here
TIKTOK_WEBHOOK_URL=https://yourdomain.com/api/webhooks/tiktok
```

### Step 5: Create Lead Generation Ads

1. Go to [TikTok Ads Manager](https://ads.tiktok.com/)
2. Create a campaign with **"Lead Generation"** objective
3. Create your instant form
4. **Important**: Use these field names for automatic mapping:
   - `full_name` or `first_name` + `last_name`
   - `email`
   - `phone_number` or `phone`
   - `address` or `street_address`
   - `city`
   - `zip_code` or `postal_code`
   - Custom questions:
     - `monthly_bill` or `monthly_electricity_bill`
     - `credit_score`
     - `roof_type` (optional)
     - `shading` or `roof_shading` (optional)

### Testing

- Submit a test lead through TikTok's preview
- Check your server logs for incoming webhook events
- Verify leads appear in `/api/leads`

---

## 3. LinkedIn Lead Gen Forms Setup

LinkedIn uses OAuth + API polling instead of webhooks.

### Step 1: Create a LinkedIn App

1. Go to [LinkedIn Developers](https://www.linkedin.com/developers/)
2. Click **"Create App"**
3. Fill in app details (company page required)
4. Submit for review

### Step 2: Request API Access

1. In your app settings, go to **"Products"**
2. Request access to:
   - **"Advertising API"**
   - **"Lead Gen Forms"**
3. Wait for approval (can take 1-2 weeks)

### Step 3: Configure OAuth

1. In your app settings, go to **"Auth"**
2. Add redirect URL: `https://yourdomain.com/api/oauth/linkedin/callback`
3. Note your **Client ID** and **Client Secret**

### Step 4: Configure Environment Variables

Add these to your `.env` file:

```bash
LINKEDIN_CLIENT_ID=your_client_id_here
LINKEDIN_CLIENT_SECRET=your_client_secret_here
LINKEDIN_REDIRECT_URI=https://yourdomain.com/api/oauth/linkedin/callback
```

### Step 5: Connect Your LinkedIn Account

1. Visit: `https://yourdomain.com/api/oauth/linkedin/start`
2. Log in with LinkedIn and grant permissions
3. Your account is now connected!

### Step 6: Sync Leads

LinkedIn requires manual or scheduled syncing:

**Manual sync:**
```bash
curl -X POST https://yourdomain.com/api/linkedin/sync
```

**Automated sync (recommended):**
Set up a cron job or scheduled task to call the sync endpoint every 15-30 minutes:

```bash
# Example cron job (every 15 minutes)
*/15 * * * * curl -X POST https://yourdomain.com/api/linkedin/sync
```

### Step 7: Create Lead Gen Forms

1. Go to [LinkedIn Campaign Manager](https://www.linkedin.com/campaignmanager/)
2. Create a campaign with **"Lead generation"** objective
3. Create your lead form
4. **Note**: LinkedIn's API provides limited custom question mapping
   - Standard fields (name, email, phone) map automatically
   - Custom questions require mapping by question ID in `lead-mapper.ts`

### Testing

- Submit a test lead through LinkedIn's form preview
- Run a manual sync: `POST /api/linkedin/sync`
- Check `/api/leads` for the new lead

---

## Field Mapping Reference

Your lead form questions should match these field names for automatic mapping:

| Your Schema Field | Meta/Facebook | TikTok | LinkedIn |
|-------------------|---------------|--------|----------|
| `fullName` | `full_name` or `first_name` + `last_name` | `full_name` or `first_name` + `last_name` | Auto-mapped |
| `email` | `email` | `email` | Auto-mapped |
| `phone` | `phone_number` or `phone` | `phone_number` or `phone` | Auto-mapped |
| `address` | `street_address` or `address` | `address` or `street_address` | Custom question |
| `city` | `city` | `city` | Custom question |
| `zipCode` | `zip_code` or `postal_code` | `zip_code` or `postal_code` | Custom question |
| `monthlyBill` | `monthly_bill` or `monthly_electricity_bill` | `monthly_bill` or `monthly_electricity_bill` | Custom question |
| `creditScore` | `credit_score` | `credit_score` | Custom question |
| `roofType` | `roof_type` | `roof_type` | Custom question |
| `shading` | `shading` or `roof_shading` | `shading` or `roof_shading` | Custom question |

---

## API Endpoints Reference

### Webhooks
- `GET /api/webhooks/meta` - Meta webhook verification
- `POST /api/webhooks/meta` - Receive Meta leads
- `POST /api/webhooks/tiktok` - Receive TikTok leads
- `POST /api/webhooks/linkedin` - Receive LinkedIn leads (if enabled)

### OAuth & Connection
- `GET /api/oauth/meta/start` - Start Meta OAuth flow
- `GET /api/oauth/meta/callback` - Meta OAuth callback
- `GET /api/oauth/meta/pages` - List connected pages
- `POST /api/oauth/meta/disconnect` - Disconnect Meta

- `GET /api/oauth/linkedin/start` - Start LinkedIn OAuth flow
- `GET /api/oauth/linkedin/callback` - LinkedIn OAuth callback
- `GET /api/oauth/linkedin/status` - Check connection status
- `POST /api/oauth/linkedin/disconnect` - Disconnect LinkedIn

### Lead Management
- `POST /api/linkedin/sync` - Manually sync LinkedIn leads
- `GET /api/leads` - View all leads
- `GET /api/webhooks/status` - Check webhook configuration

---

## Troubleshooting

### Meta/Facebook

**Webhook verification fails:**
- Ensure `META_VERIFY_TOKEN` matches what you entered in Facebook
- Check that your server is publicly accessible
- Verify the callback URL is correct

**No leads coming through:**
- Check webhook subscriptions in Facebook App Dashboard
- Verify the Page is subscribed: `GET /api/oauth/meta/pages`
- Test with Facebook's Lead Ads Testing Tool
- Check server logs for errors

### TikTok

**Signature verification fails:**
- Ensure `TIKTOK_APP_SECRET` is correct
- Check that raw body parsing is working (should be automatic)

**Missing lead data:**
- Verify field names in your TikTok form match the mapping table
- Check server logs for validation errors

### LinkedIn

**OAuth fails:**
- Ensure your app has been approved for Advertising API access
- Verify redirect URI matches exactly
- Check that `LINKEDIN_CLIENT_ID` and `LINKEDIN_CLIENT_SECRET` are correct

**Sync returns no leads:**
- Verify you have active Lead Gen Forms
- Check that forms have received submissions
- Ensure OAuth token hasn't expired (check `/api/oauth/linkedin/status`)

### General

**Leads missing required fields:**
- Check server logs for validation errors
- Verify your form questions use the correct field names
- Update `lead-mapper.ts` if you need custom field mappings

**Duplicate leads:**
- The app automatically deduplicates by email and phone
- Duplicates update existing records instead of creating new ones

---

## Local Development with ngrok

For testing webhooks locally:

1. Install [ngrok](https://ngrok.com/)
2. Start your app: `npm run dev`
3. Start ngrok: `ngrok http 5000`
4. Use the ngrok URL (e.g., `https://abc123.ngrok.io`) as your webhook URL
5. Update environment variables with the ngrok URL
6. Restart your app

**Note**: ngrok URLs change each time you restart, so you'll need to update webhook URLs in each platform's developer console.

---

## Production Checklist

- [ ] Set all environment variables in production
- [ ] Use HTTPS for all webhook URLs
- [ ] Set up monitoring/alerts for webhook failures
- [ ] Configure LinkedIn sync cron job (every 15-30 minutes)
- [ ] Test each platform with real lead submissions
- [ ] Set up error logging and notifications
- [ ] Document your custom field mappings if different from defaults
- [ ] Consider adding webhook retry logic for failed lead processing
- [ ] Set up database backups (when you migrate from MemStorage)

---

## Next Steps

1. **Migrate to Database**: The current implementation uses in-memory storage. For production, update `server/storage.ts` to use your Postgres database with Drizzle ORM.

2. **Add Admin UI**: Create a dashboard page to:
   - View connected accounts
   - Trigger manual syncs
   - View webhook status
   - Manage lead mappings

3. **Enhance Lead Fetching**: For Meta, implement the Graph API call to fetch full lead data:
   ```typescript
   const response = await fetch(
     `https://graph.facebook.com/v18.0/${leadgenId}?access_token=${pageAccessToken}`
   );
   ```

4. **Add Retry Logic**: Implement exponential backoff for failed lead processing.

5. **Custom Field Mapping UI**: Allow admins to map custom form questions to your schema fields without code changes.

---

## Support

For platform-specific issues:
- [Meta for Developers Support](https://developers.facebook.com/support/)
- [TikTok for Developers Support](https://developers.tiktok.com/support)
- [LinkedIn Developer Support](https://www.linkedin.com/help/linkedin/answer/a1343728)

For integration code issues, check the server logs and the following files:
- `server/integrations/webhook-routes.ts` - Webhook handlers
- `server/integrations/oauth-routes.ts` - OAuth flows
- `server/integrations/lead-mapper.ts` - Field mapping logic
- `server/integrations/webhook-verification.ts` - Signature verification
