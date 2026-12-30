# Maintaining Jemil's profile

The renderer, animation timing, movie cards, map, pixel flags and WebP media are adapted from [KenanGain/KenanGain](https://github.com/KenanGain/KenanGain). The reference gallery credits the original demos separately from Jemil's projects. The Mumbai to Toronto flight illustrates the template animation. It makes no statement about Jemil's location or availability. Achievement tiles use custom labels, with no claim to be official credential badges.

Use Node 24 from this directory. Edit config.json and contact.json, then run the following commands.

```sh
npm ci --ignore-scripts
npm run render
npm run check
```

Run `npm run fetch` before rendering to update GitHub data with GITHUB_TOKEN or a signed-in GitHub CLI. The daily profile-cards workflow does this automatically once published. It needs permission to commit to the default branch. The existing snake and skyline workflows run independently.

The initial snapshot uses public GitHub REST responses, contribution calendars and GitHub Stats Extended. Public commit search and the rolling contribution count cover different sets of commits. The first authenticated refresh replaces the snapshot with the reference renderer's GitHub GraphQL data. Before then, the public commit count can be lower than the rolling count. The generated cards use public non-fork repositories. Keep the checked-in movie, education, exploring and analytics fold SVGs when regenerating. The old Python script writes to legacy-cards to prevent accidental overwrites.

## Image and data services

| Source | Purpose |
| --- | --- |
| GitHub raw content and GitHub GraphQL | Original GIFs, contribution snake, activity, streak, rank, languages, repository history, stars and trophies |
| Komarev | Profile views |
| daily.dev and roadmap.sh | Set dailyDev to a devcard ID and roadmap to a roadmap.sh profile ID to show either card at 24% |
| GIPHY | Original [coming-soon GIF](https://media.giphy.com/media/um2kBnfo55iW4ZH1Fa/giphy.gif), already included as the reference WebP |
| YouTube and GitHub raw content | Source thumbnails, movie frames and project demos embedded in checked-in assets |
| LobeHub, Simple Icons and techstack-generator | Embedded logos and animated technology icons. See assets/icons for source notices |
| Readme Typing SVG by Demolab | Added introduction. The current reference uses its own animated pixel header |
| Shields.io, GitHub Stats Extended, Demolab Streak Stats, GitHub Readme Activity Graph | Additional widgets carried over from jp4812 |
| Platane/snk and github-profile-3d-contrib | Existing contribution workflows |

## Optional accounts

In config.json replace a null socials entry with an object containing the profile url, an optional note and the fields below. The renderer keeps cached public numbers if a service is temporarily unavailable.

| Account | Additional fields and provider |
| --- | --- |
| Instagram | posts and followers, entered manually |
| Discord | invite for the Discord invite API |
| YouTube | channel ID in channel for youtube-stats-card.vercel.app |
| LeetCode | user for LeetCode GraphQL |
| Steam | numeric profile id for Steam Community |
| DEV | user for dev.to |
| Stack Overflow | numeric id for the Stack Exchange API |
| Stardev | Profile link only |

For Spotify use an object with playlist url, an array of short text lines in text and a public user ID in user. The artist card uses card.elwan.ch. For support QR cards supply an array of objects with id, name, icon and url. The template links to Buy Me a Coffee, PayPal, Stripe and Ko-fi. Contact cards can also include WhatsApp links. Additional social destinations in the reference include Facebook, Reddit, Twitch and X. Its certification links point to Credly, Microsoft Learn and Oracle. No third-party account, payment address or credential has been attributed to Jemil.
