# Quick Start Guide - Ad Platform Integrations

Get your Facebook, TikTok, and LinkedIn lead integrations running in minutes.

## 🚀 5-Minute Setup (Local Testing)

### Step 1: Install Dependencies (if needed)

```bash
npm install
```

All required dependencies are already in your `package.json`. No new packages needed!

### Step 2: Set Up Environment Variables

Copy the example file:

```bash
cp .env.example .env
```

Edit `.env` and add these **minimum** variables for testing:

```bash
# For webhook verification (use any random string for testing)
META_VERIFY_TOKEN=test_verify_token_123
META_APP_SECRET=test_secret_123
TIKTOK_APP_SECRET=test_secret_123
LINKEDIN_CLIENT_SECRET=test_secret_123
```

### Step 3: Start Your Server

```bash
npm run dev
```

Your server is now running at `http://localhost:5000`

### Step 4: Check Integration Status

Open your browser and go to:

```
http://localhost:5000/admin
```

You should see the **Integration Manager** section showing the status of each platform.

### Step 5: Test Webhook Endpoints

Check that your webhook endpoints are accessible:

```bash
# Check webhook status
curl http://localhost:5000/api/webhooks/status
```

You should see:

```json
{
  "meta": {
    "configured": true,
    "verifyToken": "Set",
    "appSecret": "Set"
  },
  "tiktok": {
    "configured": true,
    "appSecret": "Set"
  },
  "linkedin": {
    "configured": true,
    "clientSecret": "Set"
  }
}
```

✅ **You're ready for local testing!**

---

## 🌐 Production Setup (3 Platforms)

### Option 1: Start with Facebook (Easiest)

Facebook Lead Ads are the easiest to set up and test.

**1. Create Facebook App** (5 minutes)
- Go to [developers.facebook.com](https://developers.facebook.com/)
- Create a new Business app
- Add "Webhooks" product
- Note your App ID and App Secret

**2. Update .env**
```bash
META_APP_ID=your_real_app_id
META_APP_SECRET=your_real_app_secret
META_VERIFY_TOKEN=your_random_string
META_REDIRECT_URI=https://yourdomain.com/api/oauth/meta/callback
```

**3. Expose Your Local Server** (for testing)
```bash
# Install ngrok
brew install ngrok  # or download from ngrok.com

# Start ngrok
ngrok http 5000
```

Copy the ngrok URL (e.g., `https://abc123.ngrok.io`)

**4. Configure Facebook Webhook**
- In Facebook App Dashboard → Webhooks
- Callback URL: `https://abc123.ngrok.io/api/webhooks/meta`
- Verify Token: (same as `META_VERIFY_TOKEN` in .env)
- Subscribe to: `leadgen`

**5. Connect Your Page**
- Visit: `https://abc123.ngrok.io/api/oauth/meta/start`
- Log in and authorize
- Select your Facebook Page

**6. Create a Test Lead Ad**
- Go to [Facebook Ads Manager](https://business.facebook.com/adsmanager)
- Create Lead Generation campaign
- Use field names from the mapping guide
- Submit a test lead

**7. Check Your Leads**
- Visit: `http://localhost:5000/admin`
- Your test lead should appear!

---

### Option 2: LinkedIn (Requires Approval)

LinkedIn requires API approval which can take 1-2 weeks.

**Quick Setup:**
1. Create LinkedIn app at [linkedin.com/developers](https://www.linkedin.com/developers/)
2. Request "Advertising API" and "Lead Gen Forms" access
3. Wait for approval
4. Update `.env` with credentials
5. Visit `/api/oauth/linkedin/start` to connect
6. Use `/api/linkedin/sync` to fetch leads

**Recommended**: Set up a cron job to sync every 15 minutes:
```bash
*/15 * * * * curl -X POST https://yourdomain.com/api/linkedin/sync
```

---

### Option 3: TikTok

TikTok setup is similar to Facebook.

**Quick Setup:**
1. Create app at [developers.tiktok.com](https://developers.tiktok.com/)
2. Enable "Lead Generation" product
3. Update `.env` with credentials
4. Configure webhook URL in TikTok dashboard
5. Create Lead Generation ad
6. Test with instant form

---

## 🧪 Testing Without Real Ads

You can test the integration without creating real ads:

### Test Meta Webhook

```bash
curl -X POST http://localhost:5000/api/webhooks/meta \
  -H "Content-Type: application/json" \
  -H "X-Hub-Signature-256: sha256=test" \
  -d '{
    "entry": [{
      "changes": [{
        "field": "leadgen",
        "value": {
          "leadgen_id": "test123",
          "page_id": "test_page",
          "form_id": "test_form",
          "field_data": [
            {"name": "full_name", "values": ["John Doe"]},
            {"name": "email", "values": ["john@example.com"]},
            {"name": "phone_number", "values": ["555-1234"]},
            {"name": "address", "values": ["123 Main St"]},
            {"name": "city", "values": ["Austin"]},
            {"name": "zip_code", "values": ["78701"]},
            {"name": "monthly_bill", "values": ["200"]},
            {"name": "credit_score", "values": ["720"]}
          ]
        }
      }]
    }]
  }'
```

**Note**: This will fail signature verification in production, but shows the data structure.

### Test Lead Creation Directly

```bash
curl -X POST http://localhost:5000/api/leads \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Test User",
    "email": "test@example.com",
    "phone": "555-1234",
    "address": "123 Main St",
    "city": "Austin",
    "zipCode": "78701",
    "monthlyBill": 200,
    "creditScore": 720,
    "qualifies": "yes",
    "entryMethod": "facebook"
  }'
```

Check the admin dashboard - your test lead should appear!

---

## 📋 Pre-Launch Checklist

Before going live with real ads:

### Environment
- [ ] All environment variables set in production
- [ ] HTTPS enabled (required for webhooks)
- [ ] Server publicly accessible
- [ ] Database configured (if using Postgres instead of memory storage)

### Platform Setup
- [ ] Facebook app created and webhook configured
- [ ] TikTok app created and webhook configured
- [ ] LinkedIn app approved and OAuth configured
- [ ] All developer apps in production mode (not sandbox)

### Testing
- [ ] Submitted test lead through each platform
- [ ] Verified leads appear in admin dashboard
- [ ] Tested deduplication (submit same lead twice)
- [ ] Checked server logs for errors
- [ ] Verified webhook signatures are validating

### Monitoring
- [ ] Error logging configured
- [ ] Webhook failure alerts set up
- [ ] LinkedIn sync cron job running
- [ ] Lead volume tracking in place

### Documentation
- [ ] Team trained on admin dashboard
- [ ] Custom field mappings documented
- [ ] Troubleshooting guide accessible
- [ ] Support contacts saved

---

## 🎯 Recommended Launch Order

1. **Week 1**: Facebook Lead Ads
   - Easiest to set up
   - Best testing tools
   - Fastest approval

2. **Week 2**: TikTok Lead Generation
   - Similar to Facebook
   - Growing platform
   - Good for younger demographics

3. **Week 3+**: LinkedIn Lead Gen Forms
   - Requires API approval (1-2 weeks)
   - Best for B2B/professional audience
   - Requires polling setup

---

## 💡 Pro Tips

### Use ngrok for Local Testing
```bash
ngrok http 5000
# Use the HTTPS URL for webhook callbacks
```

### Monitor Webhook Events
```bash
# Watch server logs in real-time
npm run dev | grep "webhook"
```

### Test Deduplication
Submit the same lead twice - the second submission should update the first, not create a duplicate.

### Check Integration Status Anytime
```bash
curl http://localhost:5000/api/webhooks/status
```

### Manual LinkedIn Sync
```bash
curl -X POST http://localhost:5000/api/linkedin/sync
```

### Export Leads for Analysis
Use the "Export CSV" button in the admin dashboard.

---

## 🆘 Common Issues & Quick Fixes

### "Webhook verification failed"
- Check `META_VERIFY_TOKEN` matches Facebook settings
- Ensure server is publicly accessible
- Verify ngrok is running (for local testing)

### "Signature verification failed"
- Check `APP_SECRET` matches developer console
- Ensure environment variables are loaded
- Restart server after changing .env

### "No leads appearing"
- Check server logs for errors
- Verify webhook subscription is active
- Test with platform testing tools
- Check field names match mapping guide

### "LinkedIn sync returns 0 leads"
- Verify OAuth token hasn't expired
- Check Lead Gen Forms have submissions
- Ensure API access is approved
- Review server logs for API errors

### "Duplicate leads being created"
- This shouldn't happen! Check logs
- Verify email/phone fields are populated
- May need to update deduplication logic

---

## 📚 Next Steps

1. **Read the Full Setup Guide**: `INTEGRATION_SETUP.md`
2. **Review Technical Docs**: `server/integrations/README.md`
3. **Understand the Architecture**: `INTEGRATION_SUMMARY.md`
4. **Create Your First Ad**: Follow platform-specific guides

---

## 🎉 You're Ready!

Your SolarQualify app now has enterprise-grade ad platform integrations. Start capturing leads from Facebook, TikTok, and LinkedIn today!

**Questions?** Check the troubleshooting sections in:
- `INTEGRATION_SETUP.md` - Detailed platform setup
- `INTEGRATION_SUMMARY.md` - Architecture overview
- `server/integrations/README.md` - Technical details

**Happy lead capturing! 🚀**
