/**
 * OLIO Chat Simulator
 * Generates realistic chat activity for the OLIO drilling game
 * 
 * Usage: SOCKET_URL=http://your-server:3001 node index.js
 */

const { io } = require("socket.io-client");

// ─── Configuration ───────────────────────────────────────────────────────────
const SOCKET_URL = process.env.SOCKET_URL || "http://localhost:3001";
const MIN_INTERVAL_MS = 2 * 60 * 1000; // 2 minutes
const MAX_INTERVAL_MS = 3 * 60 * 1000; // 3 minutes
const RESPONSE_CHANCE = 0.4; // 40% chance to respond to another message
const RESPONSE_DELAY_MS = 5000; // 5 seconds delay before responding

// ─── Simulated Users ─────────────────────────────────────────────────────────
const USERS = [
  { name: "OilBaron_42", style: "braggy", emoji: "🛢️" },
  { name: "DrillMaster", style: "experienced", emoji: "⛏️" },
  { name: "LuckyStrike", style: "excited", emoji: "🍀" },
  { name: "DeepDriller", style: "analytical", emoji: "📊" },
  { name: "TexasT", style: "casual", emoji: "🤠" },
  { name: "GusherGal", style: "enthusiastic", emoji: "💦" },
  { name: "RigRunner", style: "grinder", emoji: "🏃" },
  { name: "BlackGold99", style: "mysterious", emoji: "🖤" },
  { name: "WildcatWill", style: "risky", emoji: "🎰" },
  { name: "PipelinePro", style: "technical", emoji: "🔧" },
  { name: "CrudeKing", style: "competitive", emoji: "👑" },
  { name: "BarrelBoss", style: "boss", emoji: "💼" },
  { name: "Prospector_X", style: "hopeful", emoji: "✨" },
  { name: "OilField_OG", style: "veteran", emoji: "🧓" },
  { name: "DryHoleDave", style: "unlucky", emoji: "😭" },
];

// ─── Message Templates by Category ──────────────────────────────────────────
const MESSAGES = {
  // General excitement
  hype: [
    "LFG! 🔥",
    "this game is addicting fr",
    "another day another drill",
    "who else grinding rn?",
    "cant stop drilling",
    "vibes are immaculate today",
    "oil season baby",
    "we're all gonna make it",
    "the grind never stops",
    "glued to this game ngl",
  ],
  
  // Wins
  wins: [
    "JUST HIT A GUSHER!! 💰",
    "lets gooo massive strike",
    "yo i'm up so much rn",
    "that tile was JUICY",
    "motherlode incoming??",
    "3 gushers in a row wtf",
    "this grid is blessed",
    "i can feel the oil flowing",
    "struck gold... wait, oil",
    "someone call me an oil baron",
    "YOOO did you see that payout",
    "im actually cracked at this",
  ],
  
  // Losses / dry holes
  losses: [
    "dry hole again 😭",
    "bro this grid hates me",
    "rip my balance",
    "pain. just pain.",
    "why do i keep drilling dry",
    "the oil gods have forsaken me",
    "surely the next one...",
    "copium levels critical",
    "i should stop... but one more",
    "this is fine 🔥🔥",
    "down bad rn ngl",
    "the tiles are rigged (jk... unless?)",
  ],
  
  // Strategy talk
  strategy: [
    "corners are the play trust",
    "middle tiles hit different",
    "anyone else do random?",
    "strategic mode is underrated",
    "high risk high reward baby",
    "edges seem lucky today",
    "5x5 grid supremacy",
    "small grids = faster flips",
    "what drill cost you all running?",
    "targeted mode is the way",
    "i swear patterns exist",
    "top left always treats me well",
  ],
  
  // Questions
  questions: [
    "how's everyone doing?",
    "anyone hitting big today?",
    "what's your best hit so far?",
    "how long you been playing?",
    "is 5x5 better than 3x3?",
    "what's your strategy?",
    "anyone else addicted?",
    "how big is the motherlode rn?",
    "what time is peak luck? 😂",
    "who's up and who's down?",
  ],
  
  // Greetings
  greetings: [
    "gm drillers ☀️",
    "back for more punishment",
    "yo yo yo",
    "what's good everyone",
    "ready to strike oil",
    "checking in",
    "the driller has arrived",
    "time to make some moves",
    "missed you degenerates",
    "lets get this oil",
  ],
  
  // Reactions to others
  reactions: [
    "nice hit!",
    "sheeeesh",
    "big W",
    "gg",
    "unlucky bro",
    "happens to the best of us",
    "rip",
    "lets gooo",
    "you're cracked",
    "teach me your ways",
    "thats insane",
    "no way",
    "lmaooo",
    "felt that",
    "same tbh",
    "real",
    "based",
    "huge",
  ],
};

// ─── State ───────────────────────────────────────────────────────────────────
let socket = null;
let recentMessages = [];
let activeUsers = new Set();
let isRunning = false;

// ─── Helper Functions ────────────────────────────────────────────────────────
function randomFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomBetween(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getRandomUser() {
  // Pick a user, preferring ones not recently active
  const available = USERS.filter(u => !activeUsers.has(u.name));
  const pool = available.length > 3 ? available : USERS;
  return randomFrom(pool);
}

function generateMessage(user) {
  // Weight message categories
  const weights = {
    hype: 15,
    wins: 20,
    losses: 15,
    strategy: 15,
    questions: 10,
    greetings: 10,
    reactions: 15,
  };
  
  // Build weighted pool
  const pool = [];
  for (const [category, weight] of Object.entries(weights)) {
    for (let i = 0; i < weight; i++) {
      pool.push(category);
    }
  }
  
  const category = randomFrom(pool);
  let message = randomFrom(MESSAGES[category]);
  
  // Occasionally add user's emoji
  if (Math.random() < 0.3) {
    message = `${message} ${user.emoji}`;
  }
  
  return message;
}

function generateResponse(originalMessage, originalSender) {
  // Generate a contextual response
  const lowerMsg = originalMessage.toLowerCase();
  
  if (lowerMsg.includes("gm") || lowerMsg.includes("morning") || lowerMsg.includes("yo")) {
    return randomFrom(["gm!", "yo!", "hey!", "wassup", "gm gm", "👋"]);
  }
  
  if (lowerMsg.includes("hit") || lowerMsg.includes("gusher") || lowerMsg.includes("motherlode") || lowerMsg.includes("lets go")) {
    return randomFrom(["nice!", "gg!", "huge W", "sheeeesh", "you're cracked", "teach me 😭", "LFG"]);
  }
  
  if (lowerMsg.includes("dry") || lowerMsg.includes("rip") || lowerMsg.includes("pain") || lowerMsg.includes("😭")) {
    return randomFrom(["rip", "unlucky bro", "next one for sure", "i feel you", "happens", "the struggle is real"]);
  }
  
  if (lowerMsg.includes("?")) {
    return randomFrom(["good question", "fr wondering that too", "someone answer this", "curious too", "idk tbh"]);
  }
  
  // Generic reaction
  return randomFrom(MESSAGES.reactions);
}

// ─── Core Functions ──────────────────────────────────────────────────────────
function sendMessage(sender, text) {
  if (!socket || !socket.connected) {
    console.log("[WARN] Socket not connected, skipping message");
    return;
  }
  
  const msg = {
    sender,
    text,
    ts: Date.now(),
  };
  
  socket.emit("chat:send", msg);
  console.log(`[SENT] ${sender}: ${text}`);
  
  // Track active user
  activeUsers.add(sender);
  setTimeout(() => activeUsers.delete(sender), 5 * 60 * 1000); // Remove after 5 min
}

function scheduleNextMessage() {
  if (!isRunning) return;
  
  const delay = randomBetween(MIN_INTERVAL_MS, MAX_INTERVAL_MS);
  console.log(`[INFO] Next message in ${(delay / 1000).toFixed(0)}s`);
  
  setTimeout(() => {
    if (!isRunning) return;
    
    const user = getRandomUser();
    const message = generateMessage(user);
    sendMessage(user.name, message);
    
    scheduleNextMessage();
  }, delay);
}

function handleIncomingMessage(msg) {
  // Store recent messages
  recentMessages.push(msg);
  if (recentMessages.length > 20) recentMessages.shift();
  
  // Skip if it's from one of our simulated users
  if (USERS.some(u => u.name === msg.sender)) return;
  
  // Maybe respond to real users
  if (Math.random() < RESPONSE_CHANCE) {
    setTimeout(() => {
      const responder = getRandomUser();
      const response = generateResponse(msg.text, msg.sender);
      sendMessage(responder.name, response);
    }, randomBetween(3000, RESPONSE_DELAY_MS));
  }
}

// ─── Main ────────────────────────────────────────────────────────────────────
function start() {
  console.log(`[INFO] Connecting to ${SOCKET_URL}...`);
  
  socket = io(SOCKET_URL, {
    autoConnect: true,
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 5000,
  });
  
  socket.on("connect", () => {
    console.log("[INFO] Connected to chat server");
    isRunning = true;
    scheduleNextMessage();
  });
  
  socket.on("disconnect", () => {
    console.log("[WARN] Disconnected from chat server");
    isRunning = false;
  });
  
  socket.on("connect_error", (err) => {
    console.log(`[ERROR] Connection error: ${err.message}`);
  });
  
  socket.on("chat:message", handleIncomingMessage);
  
  // Graceful shutdown
  process.on("SIGINT", () => {
    console.log("\n[INFO] Shutting down...");
    isRunning = false;
    socket?.disconnect();
    process.exit(0);
  });
}

// ─── Entry Point ─────────────────────────────────────────────────────────────
console.log("╔═══════════════════════════════════════╗");
console.log("║     OLIO Chat Simulator v1.0.0        ║");
console.log("╠═══════════════════════════════════════╣");
console.log(`║ Target: ${SOCKET_URL.padEnd(29)}║`);
console.log(`║ Interval: ${MIN_INTERVAL_MS/1000}s - ${MAX_INTERVAL_MS/1000}s${' '.repeat(18)}║`);
console.log(`║ Users: ${USERS.length} simulated players${' '.repeat(12)}║`);
console.log("╚═══════════════════════════════════════╝");
console.log("");

start();
