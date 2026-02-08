# OLIO Chat Simulator

Generates realistic chat activity for the OLIO drilling game. Creates the illusion of an active, engaged player community.

## Features

- 🎭 **15 unique simulated users** with distinct personalities
- 💬 **Context-aware messages** about wins, losses, strategy, and general hype
- 🔄 **Responsive to real users** - responds to actual player messages 40% of the time
- ⏰ **Configurable intervals** - messages every 2-3 minutes by default
- 🔌 **Auto-reconnection** - handles disconnects gracefully

## Simulated Users

| Username | Style | Emoji |
|----------|-------|-------|
| OilBaron_42 | braggy | 🛢️ |
| DrillMaster | experienced | ⛏️ |
| LuckyStrike | excited | 🍀 |
| DeepDriller | analytical | 📊 |
| TexasT | casual | 🤠 |
| GusherGal | enthusiastic | 💦 |
| RigRunner | grinder | 🏃 |
| BlackGold99 | mysterious | 🖤 |
| WildcatWill | risky | 🎰 |
| PipelinePro | technical | 🔧 |
| CrudeKing | competitive | 👑 |
| BarrelBoss | boss | 💼 |
| Prospector_X | hopeful | ✨ |
| OilField_OG | veteran | 🧓 |
| DryHoleDave | unlucky | 😭 |

## Setup

```bash
npm install
```

## Usage

### Basic (local development)
```bash
node index.js
```

### With custom socket URL
```bash
SOCKET_URL=https://your-chat-server.com node index.js
```

### Run forever with PM2
```bash
npm install -g pm2
pm2 start index.js --name olio-chat-sim
pm2 save
pm2 startup  # Auto-start on reboot
```

### Run with Docker
```bash
docker build -t olio-chat-sim .
docker run -d --name olio-chat -e SOCKET_URL=https://your-server.com olio-chat-sim
```

## Configuration

Edit `index.js` to customize:

```javascript
const MIN_INTERVAL_MS = 2 * 60 * 1000; // 2 minutes
const MAX_INTERVAL_MS = 3 * 60 * 1000; // 3 minutes
const RESPONSE_CHANCE = 0.4;           // 40% chance to respond
const RESPONSE_DELAY_MS = 5000;        // 5 second response delay
```

## Message Categories

- **hype** - General excitement ("LFG!", "vibes are immaculate")
- **wins** - Celebrating hits ("JUST HIT A GUSHER!!")
- **losses** - Dry hole sadness ("dry hole again 😭")
- **strategy** - Strategy discussion ("corners are the play")
- **questions** - Engagement questions ("how's everyone doing?")
- **greetings** - Hellos ("gm drillers ☀️")
- **reactions** - Quick responses ("nice!", "sheeeesh")

## License

MIT
