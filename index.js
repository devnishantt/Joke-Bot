const { Bot } = require("node-telegram-bot-api");
const { run } = require("node-telegram-bot-api/node");
const dotenv = require("dotenv");

dotenv.config();

const JOKE_URL = "https://api.freeapi.app/api/v1/public/randomjokes/joke/random";
const TIMEOUT_MS = 8000;

if (!process.env.TOKEN) {
  console.error("TOKEN is not set. Add your BotFather token to .env (see README).");
  process.exit(1);
}

async function fetchJoke() {
  const res = await fetch(JOKE_URL, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) throw new Error(`joke API responded ${res.status}`);
  const body = await res.json();
  const joke = body?.data?.content;
  if (!joke) throw new Error("joke API returned no content");
  return joke;
}

const bot = new Bot(process.env.TOKEN);

bot.command("joke", async (ctx) => {
  const name = ctx.from?.first_name ?? "there";
  try {
    const joke = await fetchJoke();
    await ctx.reply(`Hey ${name},\n\nHere is your joke:\n${joke}`);
  } catch (error) {
    console.error("Error fetching joke:", error.message);
    await ctx.reply("Unable to fetch a joke right now, please try again later.");
  }
});

run(bot);
