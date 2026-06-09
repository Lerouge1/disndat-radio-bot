import 'dotenv/config';
import { Client, GatewayIntentBits, Collection } from 'discord.js';
import * as nowplaying from './commands/nowplaying.js';
import * as tunein from './commands/tunein.js';
import * as request from './commands/request.js';
import * as schedule from './commands/schedule.js';
import { startNowPlayingFeed } from './nowplayingFeed.js';

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.commands = new Collection();
for (const cmd of [nowplaying, tunein, request, schedule]) {
  client.commands.set(cmd.data.name, cmd);
}

client.once('ready', () => {
  console.log(`✅ ${client.user.tag} is online`);
  console.log(`📻 Station: ${process.env.STATION_NAME}`);
  console.log(`🌐 AzuraCast: ${process.env.AZURACAST_URL}`);

  // Rich presence: show "Listening to [station]"
  client.user.setPresence({
    activities: [{ name: 'DisnDat Radio', type: 2 }], // 2 = Listening
    status: 'online',
  });

  startNowPlayingFeed(client);
});

client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;

  const command = client.commands.get(interaction.commandName);
  if (!command) return;

  try {
    await command.execute(interaction);
  } catch (err) {
    console.error(`Error in /${interaction.commandName}:`, err);
    const msg = { content: 'Something went wrong. Try again in a moment.', ephemeral: true };
    if (interaction.deferred || interaction.replied) {
      await interaction.followUp(msg);
    } else {
      await interaction.reply(msg);
    }
  }
});

client.login(process.env.DISCORD_TOKEN);
