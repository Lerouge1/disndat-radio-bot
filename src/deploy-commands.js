import 'dotenv/config';
import { REST, Routes } from 'discord.js';
import * as nowplaying from './commands/nowplaying.js';
import * as tunein from './commands/tunein.js';
import * as request from './commands/request.js';
import * as schedule from './commands/schedule.js';

const commands = [nowplaying, tunein, request, schedule].map(c => c.data.toJSON());
const rest = new REST().setToken(process.env.DISCORD_TOKEN);

const target = process.env.GUILD_ID
  ? Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID)
  : Routes.applicationCommands(process.env.CLIENT_ID);

try {
  console.log(`Deploying ${commands.length} slash commands...`);
  await rest.put(target, { body: commands });
  console.log('✅ Commands deployed!');
  if (process.env.GUILD_ID) {
    console.log(`(Guild-scoped — instant. Remove GUILD_ID to go global, ~1hr propagation.)`);
  }
} catch (err) {
  console.error(err);
}
