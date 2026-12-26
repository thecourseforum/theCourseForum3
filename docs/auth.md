# Auth Module

Native in-app authentication backed by AWS Cognito as the identity store. No hosted-UI redirect — all auth flows (login, signup, verify, forgot password) are handled server-side via the AWS SDK's `InitiateAuth`, `SignUp`, etc.

## Architecture

```
Client (forms) → SvelteKit routes → src/lib/server/auth/** → AWS Cognito (or cognito-local)
                                           ↕
                                     httpOnly cookies ← → browser
                                           ↕
                                     local `users` table (names, profile; matched by computing ID)
```

## Auth Flows

### Sign In

1. Client POSTs email + password to a login route.
2. Route calls `signIn(email, password)` → SDK `InitiateAuth` (USER_PASSWORD_AUTH).
3. On success, route calls `setSession(cookies, tokens)` to set httpOnly cookies.
4. The login route also creates the `users` row if there is none, using the name in Cognito for accounts that signed up before names moved to the database. Other requests never create one, and they reject a user who has never signed in, so an old token can't bring back a deleted account or skip email verification.
5. On challenge (e.g. NEW_PASSWORD_REQUIRED), route returns challenge info to client.

### Sign Up

1. Client POSTs email + password + name to a signup route.
2. Route calls `signUp(email, password)` → SDK `SignUp`. Names are not sent to Cognito.
3. Route creates the `users` row with the name. An existing user keeps their name, because the email isn't verified yet, unless they have no name or have never signed in.
4. User receives a verification code by email. They can't sign in until they enter it.

### Confirm Sign Up

1. Client POSTs email + code to a confirm route.
2. Route calls `confirmSignUp(email, code)` → SDK `ConfirmSignUp`.

### Forgot Password

1. Client POSTs email → route calls `forgotPassword(email)` → sends code.
2. Client POSTs email + code + newPassword → route calls `confirmForgotPassword(...)`.

### Sign Out

1. Route calls `globalSignOut(accessToken)` to invalidate tokens at Cognito.
2. Route calls `clearSession(cookies)` to delete cookies.

### Delete Account

1. `deleteUser(id, beforeCommit)` deletes the `users` row and everything that belongs to it in one transaction.
2. Before the transaction commits, `deleteLogin(accessToken)` deletes the Cognito user. If that fails, nothing is deleted and the user is asked to try again.
3. The route purges the cached pages that showed the user's reviews or votes.
4. Route calls `clearSession(cookies)` to delete cookies.

## Cookie / Session Model

| Cookie              | httpOnly | Secure (prod) | SameSite | Purpose                            |
| ------------------- | -------- | ------------- | -------- | ---------------------------------- |
| `tcf_id_token`      | Yes      | Yes           | Lax      | Cognito ID token (JWT)             |
| `tcf_access_token`  | Yes      | Yes           | Lax      | Cognito access token               |
| `tcf_refresh_token` | Yes      | Yes           | Lax      | Cognito refresh token (30d)        |
| `logged_in`         | **No**   | Yes           | Lax      | Hint for client JS ("1" if authed) |

### Donut-Hole Relationship

Public pages are cache-friendly (identical for all users). The `logged_in` hint cookie lets client-side code know whether to call `/api/me` to hydrate personalization (user info, votes, owned reviews). This is the "donut-hole" pattern:

- Server renders anonymous page HTML (cacheable).
- Client reads `logged_in` cookie — if "1", fetches `/api/me?reviewIds=...`.
- Client hydrates auth header, vote buttons, "your review" controls.

### Refresh Behavior

`getSessionUser(cookies)` (called in hooks) automatically refreshes expired tokens:

1. Verifies ID token → if valid, use claims directly.
2. If expired but refresh token present → call `refresh()` → re-set cookies.
3. If refresh also fails → clear cookies, return null (user logged out).

## Environment Configuration

### COGNITO_ENDPOINT — Dev vs Prod Switch

| Variable                | Local Dev (cognito-local)                   | Production (AWS)   |
| ----------------------- | ------------------------------------------- | ------------------ |
| `COGNITO_ENDPOINT`      | `http://localhost:9229`                     | _(unset/empty)_    |
| `COGNITO_USER_POOL_ID`  | From setup script (e.g. `us-east-1_abc123`) | Real pool ID       |
| `COGNITO_CLIENT_ID`     | From setup script                           | Real client ID     |
| `COGNITO_CLIENT_SECRET` | _(unset)_                                   | Real client secret |
| `COGNITO_REGION`        | `us-east-1`                                 | Actual region      |
| `SESSION_COOKIE_SECURE` | `false`                                     | `true`             |

When `COGNITO_ENDPOINT` is set:

- The SDK client connects to the local endpoint (with dummy credentials).
- The JWT verifier uses `JwtRsaVerifier` with a custom issuer (`http://localhost:9229/<poolId>`) and JWKS URI, since cognito-local signs tokens with a local issuer instead of the real AWS URL.

When `COGNITO_ENDPOINT` is unset:

- The SDK client uses standard AWS credentials/region resolution.
- The JWT verifier uses `CognitoJwtVerifier` which derives issuer/JWKS from the pool ID per AWS conventions.

## cognito-local Setup (Local Development)

### Docker Service Shape

```yaml
# docker-compose.yml (added by infra phase)
services:
    cognito-local:
        image: jagregory/cognito-local
        ports:
            - "9229:9229"
        volumes:
            - cognito-local-data:/app/.cognito
volumes:
    cognito-local-data:
```

### Provisioning a Pool + Client + Test User

Run the setup script after starting the container:

```bash
docker run -d --name tcf-cognito-local -p 9229:9229 jagregory/cognito-local

# Wait for it to be ready
sleep 2

# Create pool, client, and test user
./scripts/cognito-local-setup.sh
```

The script outputs the `COGNITO_USER_POOL_ID` and `COGNITO_CLIENT_ID` to add to your `.env`.

**Test credentials:** `mst3k@virginia.edu` / `Test1234!`

### Alternative: Seed JSON

cognito-local supports a `.cognito/db/` directory with JSON seeds. If you prefer declarative setup, place files in a mounted volume:

```
.cognito/db/clients.json  — app client definitions
.cognito/db/us-east-1_LOCAL.json — user pool with pre-confirmed users
```

See [cognito-local docs](https://github.com/jagregory/cognito-local#configuration) for the JSON format.

## Module Structure

```
src/lib/server/auth/
├── config.ts    — zod-validated env vars, lazy-loaded singleton
├── cognito.ts   — SDK wrapper: signIn, signUp, confirm, forgot, refresh, signOut
├── verify.ts    — JWT verification (CognitoJwtVerifier or JwtRsaVerifier for local)
├── session.ts   — cookie session: setSession, clearSession, getSessionUser, syncUserFromClaims
└── index.ts     — re-exports public API
```

## SECRET_HASH

When `COGNITO_CLIENT_SECRET` is configured (production), all SDK calls include a `SECRET_HASH` computed as `HMAC_SHA256(clientSecret, username + clientId)`. The username is the email, except when refreshing tokens, where Cognito needs the user's `sub`. cognito-local typically doesn't require this.
