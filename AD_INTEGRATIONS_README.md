# 🎯 Ad Platform Integrations

Your SolarQualify app now captures leads directly from **Facebook Lead Ads**, **TikTok Lead Generation**, and **LinkedIn Lead Gen Forms**.

## 🚀 Quick Links

- **[Quick Start Guide](QUICK_START.md)** - Get running in 5 minutes
- **[Full Setup Guide](INTEGRATION_SETUP.md)** - Detailed platform configuration
- **[Implementation Summary](INTEGRATION_SUMMARY.md)** - Architecture and features
- **[Technical Docs](server/integrations/README.md)** - Code documentation

## ✨ What's New

### Real-Time Lead Capture
- Users fill forms in Facebook, TikTok, or LinkedIn
- Leads automatically flow into your system
- No manual data entry required

### Secure Webhooks
- HMAC-SHA256 signature verification
- Raw body preservation for security
- Platform-specific validation

### Automatic Deduplication
- Prevents duplicate leads by email/phone
- Updates existing records instead of creating duplicates
- Preserves original creation dates

### Admin Dashboard
- Visual status cards for each platform
- One-click account connections
- Manual LinkedIn sync button
- Real-time configuration checks

## 📊 Supported Platforms

| Platform | Method | Status | Setup Time |
|----------|--------|--------|------------|
| **Facebook/Meta** | Webhooks (real-time) | ✅ Ready | 15 min |
| **TikTok** | Webhooks (real-time) | ✅ Ready | 15 min |
| **LinkedIn** | API Polling (scheduled) | ✅ Ready | 30 min + approval |

## 🎯 How It Works

### Facebook/Meta Flow
```
User fills Lead Ad → Facebook webhook → Your server → Lead saved
```

### TikTok Flow
```
User fills instant form → TikTok webhook → Your server → Lead saved
```

### LinkedIn Flow
```
User fills Lead Gen Form → Stored in LinkedIn → Your server polls API → Lead saved
```

## 🔧 Setup Overview

### 1. Environment Variables
```bash
cp .env.example .env
# Edit .env with your credentials
```

### 2. Create Developer Apps
- Facebook: [developers.facebook.com](https://developers.facebook.com/)
- TikTok: [developers.tiktok.com](https://developers.tiktok.com/)
- LinkedIn: [linkedin.com/developers](https://www.linkedin.com/developers/)

### 3. Connect Accounts
```
Visit /admin → Click "Connect" buttons
```

### 4. Create Lead Forms
Use these field names in your ad forms:
- `full_name`, `email`, `phone_number`
- `address`, `city`, `zip_code`
- `monthly_bill`, `credit_score`
- `roof_type`, `shading` (optional)

### 5. Start Capturing Leads!
Leads automatically appear in your admin dashboard.

## 📁 File Structure

```
SolarQualify/
├── server/
│   ├── integrations/
│   │   ├── webhook-routes.ts      # Webhook endpoints
│   │   ├── oauth-routes.ts        # OAuth flows
│   │   ├── lead-mapper.ts         # Field mapping
│   │   ├── webhook-verification.ts # Security
│   │   └── README.md              # Technical docs
│   ├── routes.ts                  # Route registration
│   ├── index.ts                   # Server setup
│   └── storage.ts                 # Deduplication logic
├── client/
│   └── src/
│       └── components/
│           ├── IntegrationManager.tsx  # Admin UI
│           └── AdminDashboard.tsx      # Updated dashboard
├── QUICK_START.md                 # 5-minute setup
├── INTEGRATION_SETUP.md           # Full setup guide
├── INTEGRATION_SUMMARY.md         # Architecture docs
└── .env.example                   # Environment template
```

## 🔐 Security Features

- ✅ Webhook signature verification (HMAC-SHA256)
- ✅ Raw body preservation for security
- ✅ OAuth state parameter for CSRF protection
- ✅ Token expiration checking
- ✅ Secure credential storage

## 🎨 Admin UI Features

Visit `/admin` to see:

- **Status Cards**: Visual indicators for each platform
- **Connection Buttons**: One-click OAuth flows
- **LinkedIn Sync**: Manual sync button with loading state
- **Configuration Warnings**: Alerts for missing setup
- **Setup Links**: Direct access to documentation

## 📈 Lead Management

### Automatic Features
- **Deduplication**: By email and phone number
- **Qualification**: Automatic based on credit score and bill amount
- **Source Tracking**: `entryMethod` field shows origin (facebook/tiktok/linkedin)
- **Timestamps**: Creation date preserved

### Manual Actions
- **Export CSV**: Download all leads
- **LinkedIn Sync**: Fetch latest leads on demand
- **View Details**: Full lead information in dashboard

## 🧪 Testing

### Local Testing (ngrok)
```bash
# Terminal 1: Start server
npm run dev

# Terminal 2: Start ngrok
ngrok http 5000

# Use ngrok URL for webhook callbacks
```

### Test Endpoints
```bash
# Check webhook status
curl http://localhost:5000/api/webhooks/status

# Create test lead
curl -X POST http://localhost:5000/api/leads \
  -H "Content-Type: application/json" \
  -d '{"fullName":"Test","email":"test@example.com",...}'

# Manual LinkedIn sync
curl -X POST http://localhost:5000/api/linkedin/sync
```

## 📚 Documentation

### For Developers
- **[Technical Docs](server/integrations/README.md)** - Code architecture
- **[Implementation Summary](INTEGRATION_SUMMARY.md)** - Features and design

### For Setup
- **[Quick Start](QUICK_START.md)** - Get running fast
- **[Full Setup Guide](INTEGRATION_SETUP.md)** - Complete instructions
- **[.env.example](.env.example)** - Environment variables

### For Troubleshooting
Each guide includes a troubleshooting section:
- Common issues and solutions
- Platform-specific problems
- Debugging tips

## 🚀 Getting Started

**Choose your path:**

### Fast Track (5 minutes)
```bash
1. Copy .env.example to .env
2. Add test credentials
3. npm run dev
4. Visit http://localhost:5000/admin
```
→ See [QUICK_START.md](QUICK_START.md)

### Production Setup (30-60 minutes)
```bash
1. Create developer apps
2. Configure webhooks
3. Connect accounts
4. Create lead forms
5. Test end-to-end
```
→ See [INTEGRATION_SETUP.md](INTEGRATION_SETUP.md)

## 🎯 Next Steps

1. **Read Quick Start**: [QUICK_START.md](QUICK_START.md)
2. **Set Up Facebook**: Easiest platform to start with
3. **Test with Real Leads**: Submit through ad preview
4. **Add TikTok**: Similar to Facebook setup
5. **Request LinkedIn Access**: Takes 1-2 weeks for approval
6. **Set Up Monitoring**: Add error tracking and alerts
7. **Go Live**: Launch your ad campaigns!

## 💡 Pro Tips

- Start with **Facebook** - easiest to set up and test
- Use **ngrok** for local webhook testing
- Set up **LinkedIn cron job** for automatic syncing (every 15 min)
- Monitor **server logs** for webhook events
- Use **platform testing tools** before real ads
- Check **deduplication** by submitting same lead twice

## 🆘 Need Help?

### Check These First
1. Server logs for errors
2. Webhook status endpoint: `/api/webhooks/status`
3. Platform developer consoles for subscription status
4. Environment variables are loaded (restart server after changes)

### Documentation
- Troubleshooting sections in each guide
- Platform-specific setup instructions
- Code comments in integration files

### Platform Support
- [Meta for Developers Support](https://developers.facebook.com/support/)
- [TikTok Developer Support](https://developers.tiktok.com/support)
- [LinkedIn Developer Support](https://www.linkedin.com/help/linkedin/answer/a1343728)

## ✅ Pre-Launch Checklist

- [ ] Environment variables configured
- [ ] Developer apps created for each platform
- [ ] Webhooks configured and verified
- [ ] OAuth connections established
- [ ] Test leads submitted and received
- [ ] Deduplication tested
- [ ] LinkedIn sync cron job set up (if using LinkedIn)
- [ ] HTTPS enabled (required for production webhooks)
- [ ] Error monitoring configured
- [ ] Team trained on admin dashboard

## 🎉 You're All Set!

Your SolarQualify app is now ready to capture leads from the world's largest ad platforms. Start creating campaigns and watch the leads flow in!

**Happy lead capturing! 🚀**

---

**Questions?** Check the detailed guides:
- [QUICK_START.md](QUICK_START.md) - Fast setup
- [INTEGRATION_SETUP.md](INTEGRATION_SETUP.md) - Detailed instructions
- [INTEGRATION_SUMMARY.md](INTEGRATION_SUMMARY.md) - Architecture overview
