# Deployment

sv-tcf3 deploys to AWS with SST. For the development stack and synthetic seed, see
[local development](development.md).

## SST AWS deployment

The root `sst.config.ts` is the production AWS deployment path. It provisions a
two-AZ VPC with one SST-managed `t4g.nano` NAT instance per AZ, a private
single-AZ `db.t4g.micro` RDS PostgreSQL instance, Cognito, and the SvelteKit
Lambda app served through an SST `Router` (CloudFront) with cache-tag
invalidation enabled (see [caching.md](./caching.md#cloudfront--production)).

### Upgrading an existing stage from SST v3

SST v4 moves to the Pulumi AWS v7 provider, which needs a one-way state
migration per stage before the next deploy
([guide](https://sst.dev/docs/migrate-from-v3/)):

```sh
pnpm sst install
pnpm sst diff --stage <stage>
pnpm sst refresh --stage <stage>
pnpm sst deploy --stage <stage>
```

Do not use `--target` during the refresh. Moving the domain from the SvelteKit
component to the `Router` creates a new CloudFront distribution, so review
`sst diff` before deploying a stage that already serves traffic.

Create a disposable stage and deploy it with:

```sh
pnpm sst:deploy --stage review
```

Use the stage database URL (from the database endpoint and credentials) to run
migrations. Validate the stage, auth flows, and migrations before deploying the
protected production stage:

```sh
pnpm sst:deploy --stage production
# Run migrations against the production RDS before serving traffic.
NODE_ENV=production DATABASE_URL='postgres://...' pnpm db:migrate
```

The deployed app uses the SST-linked database unless `DATABASE_URL` is provided.
Deployed stages use `CACHE_PURGE_BACKEND=cloudfront`, which invalidates the
Router's CloudFront distribution by cache tag.

## Initial import from TCF2

Importing a TCF2 dump is a one-time operation for an empty target database, not
part of a normal deploy. If you're authorized to access the dump, follow the
[bootstrap procedure](../drizzle/README.md#bootstrap-procedure) instead of running
`pnpm db:migrate` first. Subsequent deployments apply pending migrations normally.
Never run the synthetic seed against production or a restored database you want to keep.
