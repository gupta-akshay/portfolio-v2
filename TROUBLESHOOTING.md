# Troubleshooting

## Start here

```bash
pnpm typecheck
pnpm lint
pnpm test
rm -rf .next && pnpm build
```

Runtime errors are logged through `src/app/utils/logger.ts`. Vercel deployments report them to Sentry; local builds print them to the console.

## Music does not play

- **CORS error in the console:** the page's origin must be allowed by the S3 bucket (and CloudFront, if used). Locally, only port 3000 is expected to work.

  ```json
  [
    {
      "AllowedOrigins": ["https://akshaygupta.live", "http://localhost:3000"],
      "AllowedMethods": ["GET", "HEAD"],
      "AllowedHeaders": ["*"],
      "ExposeHeaders": ["ETag"],
      "MaxAgeSeconds": 3600
    }
  ]
  ```

- **`/api/music/url` returns 500:** check that `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` and `AWS_BUCKET_NAME` are set. CloudFront signing also needs `CLOUDFRONT_DOMAIN`, `CLOUDFRONT_KEY_PAIR_ID` and `CLOUDFRONT_PRIVATE_KEY`; without all three, the app uses S3 links.
- **Flat waveform:** the track is missing from `src/app/data/track-peaks.json`. Run `pnpm peaks:generate`.

## Contact form fails

- **429:** the limit is 5 requests per hour per IP, kept in memory by each server instance. Restart the dev server to reset it locally.
- **500:** Resend rejected the message. The reason is in the server log and Sentry. Check `RESEND_API_KEY`, the Resend quota and the verified sending domain.
- **Message arrived but the visitor got no auto-reply:** look for `Error in sending contact auto-reply` in the log.

## Reactions fail

- Check that `DATABASE_URL` is set and the Neon project is active.
- Deploying does not run migrations. Run `pnpm db:migrate`, which uses `DATABASE_URL` from `.env.local`, so check that it points to the database you mean to change.
- Add columns before deploying the code that uses them. Drop columns only after the code that no longer uses them is live.

## Works locally but not on Vercel

- Compare the variables in Vercel (Settings → Environment Variables) with `.env.example`, then redeploy. Changes do not affect existing deployments.
- `NEXT_PUBLIC_*` values are public and fixed at build time. Never use that prefix for keys or credentials.

## Script, image or request blocked by Content Security Policy

Add the origin to the matching directive in `headers()` in `next.config.mjs`.
