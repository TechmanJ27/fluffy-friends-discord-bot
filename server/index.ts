import fs from 'node:fs';
import path from 'node:path';
import {Client, Collection, GatewayIntentBits, type Interaction, Partials} from 'discord.js';
import 'dotenv/config';
import { fileURLToPath } from 'node:url';
import {loadMainConfig, joinVc, startVoiceEngine, interactionRun} from "./bot/index.js";
import app, {port} from "./web/app.js";

const client = new Client({ intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.DirectMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildVoiceStates
    ], partials: [
        Partials.Channel, Partials.Message
    ] });

client.commands = new Collection();
client.cooldowns = new Collection();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const foldersPath = path.join(__dirname, 'bot', 'commands');
const commandFolders = fs.readdirSync(foldersPath);

for (const folder of commandFolders) {
    if (folder === '.DS_Store') continue;
    const commandsPath = path.join(foldersPath, folder);
    const commandFiles = fs.readdirSync(commandsPath).filter((file) => file.endsWith('.js'));
    for (const file of commandFiles) {
        const filePath = path.join(commandsPath, file);
        const commandModule = await import(filePath);
        let command = commandModule.default || commandModule;
        if (command.default) {
            command = command.default;
        }
        if ('data' in command && 'execute' in command) {
            client.commands.set(command.data.name, command);
        } else {
            console.log(`[WARNING] The command at ${filePath} is missing a required "data" or "execute" property.`);
        }
    }
}

client.on('clientReady', () => {
    console.log('Logged in as', client.user?.tag);
});

client.on('error', (error) => {
    console.error('A network or Discord API error occurred:', error);
});

client.on('voiceStateUpdate', async (oldState, newState) => {
    if (oldState.channelId == newState.channelId) return;
    if (newState.member?.user.bot) return;
    const runtimeConfig = loadMainConfig();
    if (runtimeConfig.switches.xpSwitch) {
        const receiver = await joinVc(client, newState);
        if (receiver) {
            await startVoiceEngine(client, receiver, newState);
        }
    }
});

client.on('interactionCreate', async (interaction: Interaction) => {await interactionRun(interaction);});

app.listen(port, () => {
    console.log(`Example app listening on port ${port}`);
});

await client.login(process.env.DISCORD_BOT_TOKEN!);