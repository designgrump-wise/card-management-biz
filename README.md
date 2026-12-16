# Business card management

A standalone Web prototype for the Shell Corp business account. The landing page opens Cards. Use the Cards workspace to explore team cards, card details and controls, card ordering, subscription cards, budgets, policies, and card request review.

## Run locally

```sh
npm install
npm run dev
```

Open http://localhost:3002/cards. Run `npm test` for the request review logic and `npm run build` for a production bundle.

## Base Surfaces

This prototype adapts the Web stack, Neptune component version, stylesheet entry points, and empty-state component from [Base Surfaces Web at 6f69bf6](https://github.com/transferwise/base-surfaces/tree/6f69bf639d825713b8ada90d6599bd70b8ff4a22/base-surfaces-web/web). The supplied prototype provides the card-management layouts, artwork, translations and interactions.

Card requests and team identities use the supplied fictional records. Request review is simulated in browser memory and resets on full reload. No CMS setup is required.
