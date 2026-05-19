# Acton Poll

This project follows the Acton tutorial for building a TON poll dApp with Tolk
contracts and a React frontend.

### [See full tutorial →](https://ton-blockchain.github.io/acton/docs/tutorial/overview)

## What Is Included

- `contracts/Poll.tolk` counts votes, rejects invalid options, handles bounced
  duplicate votes, and lets the owner close the poll.
- `contracts/Voter.tolk` stores per-wallet voting state so each wallet can vote
  only once.
- `contracts/types.tolk` defines storage, messages, and error codes.
- `wrappers/*.gen.tolk` are generated Tolk wrappers used by tests and scripts.
- `app/wrappers-ts/Poll.gen.ts` is the generated TypeScript wrapper used by the
  frontend.
- `tests/poll.test.tolk` covers voting, duplicate-vote rollback, direct Voter
  rejection, fuzzed option boundaries, and close behavior.
- `scripts/deploy.tolk` deploys the poll.
- `scripts/vote.tolk` sends a vote to a deployed poll.
- `app/` contains the Vite React dApp.

## Contracts

```bash
acton build
acton fmt --check
acton check
acton test
```

Regenerate wrappers after changing messages, storage, or getters:

```bash
acton wrapper Poll
acton wrapper Voter
acton wrapper Poll --ts
```

## Gas Snapshot

```bash
acton test --snapshot baseline.json
acton test --baseline-snapshot baseline.json --fail-on-diff
```

## Deployment

```bash
acton run deploy-emulation
acton run deploy-testnet
```

After deploying to testnet, put the deployed address in `app/.env`:

```bash
VITE_POLL_ADDRESS=<POLL_ADDRESS>
TONCENTER_TESTNET_API_KEY=<TONCENTER_API_KEY>
```

## Frontend

```bash
cd app
npm ci
npm run typecheck
npm run lint
npm run fmt:check
npm run build
npm run dev
```

Open `http://localhost:5173/?testnet=true` when running against testnet.
