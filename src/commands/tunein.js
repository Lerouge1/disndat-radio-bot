import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { getAllNowPlaying } from '../azuracast.js';
import { STATIONS } from '../stations.js';

export const data = new SlashCommandBuilder()
  .setName('tunein')
  .setDescription('Get stream links for all DisnDat Radio stations');

export async function execute(interaction) {
  await interaction.deferReply();

  // Fetch live now-playing for all stations in parallel
  let nowPlaying = [];
  try {
    const all = await getAllNowPlaying();
    nowPlaying = Array.isArray(all) ? all : [];
  } catch {
    // Non-fatal — we'll just skip the "now playing" line per station
  }

  const npMap = {};
  for (const np of nowPlaying) {
    const sc = np.station?.shortcode;
    if (sc) npMap[sc] = np;
  }

  const embed = new EmbedBuilder()
    .setColor(0xe94560)
    .setTitle('📻 DisnDat Radio — Tune In')
    .setDescription('Choose a station and start listening:');

  for (const station of STATIONS) {
    const np = npMap[station.id];
    const song = np?.now_playing?.song;
    const listeners = np?.listeners?.current ?? 0;
    const live = np?.live?.is_live ?? false;

    let value = `[🎧 Listen Now](${station.listenUrl})\n\`${station.listenUrl}\``;

    if (song?.title) {
      const nowLine = live
        ? `🔴 **LIVE** — ${song.title}`
        : `🎵 ${song.artist} — ${song.title}`;
      value = `${nowLine}\n${value}`;
    }

    if (listeners > 0) value += `\n👂 ${listeners} listener${listeners !== 1 ? 's' : ''}`;

    embed.addFields({ name: `${station.emoji} ${station.name}`, value });
  }

  embed.addFields({
    name: 'How to listen',
    value:
      '• **Browser** — Click "Listen Now"\n' +
      '• **VLC / foobar2000** — File → Open Network Stream, paste the URL\n' +
      '• **Mobile** — VLC app → Network Stream, paste the URL',
  });

  embed.setFooter({ text: 'Use /nowplaying [station] to see details for a specific station' });

  await interaction.editReply({ embeds: [embed] });
}
