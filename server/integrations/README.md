# Ad Platform Integrations

This directory contains the integration code for Facebook/Meta Lead Ads, TikTok Lead Generation, and LinkedIn Lead Gen Forms.

## File Structure

### `webhook-routes.ts`
Handles incoming webhook events from ad platforms:
- **Meta/Facebook**: Real-time lead notifications via webhooks
- **TikTok**: Real-time lead notifications via webhooks  
- **LinkedIn**: Webhook endpoint (optional, most use polling instead)

Key routes:
- `GET /api/webhooks/meta` - Webhook verification
- `POST /api/webhooks/meta` - Receive Meta leads
- `POST /api/webhooks/tiktok` - Receive TikTok leads
- `GET /api/webhooks/status` - Configuration status

### `oauth-routes.ts`
Handles OAuth flows and account connections:
- **Meta/Facebook**: OAuth to connect Pages and subscribe to webhooks
- **LinkedIn**: OAuth + polling to fetch leads from API

Key routes:
- `GET /api/oauth/meta/start` - Start Meta OAuth
- `GET /api/oauth/meta/callback` - Meta OAuth callback
- `GET /api/oauth/linkedin/start` - Start LinkedIn OAuth
- `POST /api/linkedin/sync` - Manually sync LinkedIn leads

### `webhook-verification.ts`
Security utilities for verifying webhook signatures:
- `verifyMetaSignature()` - Validates X-Hub-Signature-256 header
- `verifyTikTokSignature()` - Validates X-Tt-Signature header
- `verifyLinkedInSignature()` - Validates LinkedIn webhook signatures

All use HMAC-SHA256 with platform-specific secrets.

### `lead-mapper.ts`
Transforms platform-specific lead data into your `InsertLead` schema:
- `mapMetaLeadToSchema()` - Maps Facebook Lead Ad fields
- `mapTikTokLeadToSchema()` - Maps TikTok Lead Gen fields
- `mapLinkedInLeadToSchema()` - Maps LinkedIn Lead Gen Form fields
- `validateMappedLead()` - Checks for required fields

## How It Works

### Meta/Facebook Flow
1. User fills out Lead Ad form on Facebook
2. Facebook sends webhook POST to `/api/webhooks/meta`
3. Signature is verified using `META_APP_SECRET`
4. Lead data is mapped to your schema
5. Lead is saved (or updated if duplicate)

### TikTok Flow
1. User fills out instant form on TikTok
2. TikTok sends webhook POST to `/api/webhooks/tiktok`
3. Signature is verified using `TIKTOK_APP_SECRET`
4. Lead data is mapped to your schema
5. Lead is saved (or updated if duplicate)

### LinkedIn Flow
1. User fills out Lead Gen Form on LinkedIn
2. Your server calls `POST /api/linkedin/sync` (manually or via cron)
3. OAuth token is used to fetch leads from LinkedIn API
4. Lead data is mapped to your schema
5. Leads are saved (or updated if duplicate)

## Security

- All webhooks verify signatures before processing
- Raw request body is preserved for signature verification
- OAuth tokens are stored in memory (migrate to database for production)
- Webhook routes are registered before JSON middleware to preserve raw body

## Deduplication

Leads are automatically deduplicated by:
1. Email address (case-insensitive)
2. Phone number (normalized, digits only)

Duplicate leads update existing records instead of creating new ones.

## Field Mapping

The mappers look for standard field names from each platform. If your form uses different names, update the mapping functions in `lead-mapper.ts`.

Standard mappings:
- `full_name` or `first_name` + `last_name` → `fullName`
- `email` → `email`
- `phone_number` or `phone` → `phone`
- `street_address` or `address` → `address`
- `city` → `city`
- `zip_code` or `postal_code` → `zipCode`
- `monthly_bill` or `monthly_electricity_bill` → `monthlyBill`
- `credit_score` → `creditScore`
- `roof_type` → `roofType`
- `shading` or `roof_shading` → `shading`

## Environment Variables

Required for each platform:

**Meta/Facebook:**
- `META_APP_ID`
- `META_APP_SECRET`
- `META_VERIFY_TOKEN`
- `META_REDIRECT_URI`

**TikTok:**
- `TIKTOK_APP_ID`
- `TIKTOK_APP_SECRET`
- `TIKTOK_WEBHOOK_URL`

**LinkedIn:**
- `LINKEDIN_CLIENT_ID`
- `LINKEDIN_CLIENT_SECRET`
- `LINKEDIN_REDIRECT_URI`

See `.env.example` in the project root for a template.

## Testing

1. **Local testing**: Use ngrok to expose your local server
2. **Webhook verification**: Check `/api/webhooks/status` endpoint
3. **Test leads**: Use platform testing tools or submit real test leads
4. **Check logs**: Server logs show incoming webhooks and processing status

## Production Considerations

1. **Database**: Migrate OAuth token storage from memory to database
2. **Retry logic**: Add exponential backoff for failed lead processing
3. **Monitoring**: Set up alerts for webhook failures
4. **Rate limiting**: Add rate limits to webhook endpoints
5. **LinkedIn sync**: Set up cron job to call `/api/linkedin/sync` every 15-30 minutes
6. **Error handling**: Implement dead letter queue for failed leads

## Troubleshooting

Check server logs for:
- Signature verification failures
- Field mapping errors
- Missing required fields
- Duplicate lead updates

Common issues:
- **Webhook not receiving events**: Verify subscription in platform developer console
- **Signature verification fails**: Check that app secret matches
- **Missing fields**: Update form field names or mapper functions
- **LinkedIn sync fails**: Check OAuth token expiration

For detailed setup instructions, see `INTEGRATION_SETUP.md` in the project root.
