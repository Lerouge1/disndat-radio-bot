import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { getNowPlaying } from '../azuracast.js';
import { getStation, stationOption } from '../stations.js';

export const data = stationOption(
  new SlashCommandBuilder()
    .setName('nowplaying')
    .setDescription("See what's currently on air")
);

export async function execute(interaction) {
  await interaction.deferReply();

  const stationId = interaction.options.getString('station') ?? 'disndat_hitz';
  const station = getStation(stationId);

  try {
    const np = await getNowPlaying(stationId);
    const song = np.now_playing?.song;
    const elapsed = np.now_playing?.elapsed ?? 0;
    const duration = np.now_playing?.duration ?? 0;
    const listeners = np.listeners?.current ?? 0;
    const live = np.live?.is_live ?? false;
    const djName = np.live?.streamer_name;

    const progress = duration > 0 ? buildProgressBar(elapsed, duration) : '';

    const embed = new EmbedBuilder()
      .setColor(station.color)
      .setTitle(`${station.emoji} Now Playing on ${station.name}`)
      .setDescription(
        live
          ? `🔴 **LIVE** with **${djName || 'DJ'}**\n\n**${song?.title || 'Unknown'}**\nby **${song?.artist || 'Unknown'}**`
          : `**${song?.title || 'Unknown'}**\nby **${song?.artist || 'Unknown'}**`
      );

    if (song?.album) embed.addFields({ name: 'Album', value: song.album, inline: true });
    if (listeners > 0) embed.addFields({ name: '👂 Listeners', value: `${listeners}`, inline: true });
    if (progress) {
      embed.addFields({
        name: 'Progress',
        value: `${formatTime(elapsed)} ${progress} ${formatTime(duration)}`,
      });
    }
    if (song?.art) embed.setThumbnail(song.art);

    embed.addFields({ name: '📻 Tune In', value: `[Click to Listen](${station.listenUrl})` });
    embed.setFooter({ text: `${station.name} • Use /tunein for all station links` });

    await interaction.editReply({ embeds: [embed] });
  } catch {
    await interaction.editReply(`Could not fetch now playing for **${station.name}**. The station may be offline.`);
  }
}

function buildProgressBar(elapsed, duration) {
  const filled = Math.round((elapsed / duration) * 10);
  return '▓'.repeat(filled) + '░'.repeat(10 - filled);
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}
