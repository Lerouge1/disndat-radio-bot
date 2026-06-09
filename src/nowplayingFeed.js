import { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import { getNowPlaying } from './azuracast.js';
import { STATIONS } from './stations.js';

const POLL_INTERVAL = 30_000; // 30 seconds
const FEED_CHANNEL_NAME = 'now-playing';

// Track last song per station so we only post on change
const lastSongId = new Map();
// Track last message per station so we can edit instead of spam
const lastMessageId = new Map();

export function startNowPlayingFeed(client) {
  // Wait until guilds are available
  setInterval(() => pollAllStations(client), POLL_INTERVAL);
  // Also run immediately after a short delay
  setTimeout(() => pollAllStations(client), 5_000);
}

async function pollAllStations(client) {
  for (const station of STATIONS) {
    try {
      await pollStation(client, station);
    } catch {
      // Station offline or API error — skip silently
    }
  }
}

async function pollStation(client, station) {
  const np = await getNowPlaying(station.id);
  const song = np.now_playing?.song;
  if (!song) return;

  const songId = song.id ?? `${song.title}-${song.artist}`;
  if (lastSongId.get(station.id) === songId) return; // no change
  lastSongId.set(station.id, songId);

  const live = np.live?.is_live ?? false;
  const djName = np.live?.streamer_name;
  const listeners = np.listeners?.current ?? 0;

  const embed = new EmbedBuilder()
    .setColor(station.color)
    .setTitle(`${station.emoji} Now Playing on ${station.name}`)
    .setDescription(
      live
        ? `🔴 **LIVE** with **${djName || 'DJ'}**\n\n**${song.title || 'Unknown'}**\nby **${song.artist || 'Unknown'}**`
        : `**${song.title || 'Unknown'}**\nby **${song.artist || 'Unknown'}**`
    );

  if (song.album) embed.addFields({ name: 'Album', value: song.album, inline: true });
  if (listeners > 0) embed.addFields({ name: '👂 Listeners', value: `${listeners}`, inline: true });
  if (song.art) embed.setThumbnail(song.art);
  embed.setFooter({ text: `${station.name} • Use /request to queue a song` });

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setLabel(`🎧 Listen to ${station.name}`)
      .setStyle(ButtonStyle.Link)
      .setURL(station.listenUrl)
  );

  // Post to every guild the bot is in
  for (const guild of client.guilds.cache.values()) {
    const channel = guild.channels.cache.find(
      c => c.name === FEED_CHANNEL_NAME && c.isTextBased()
    );
    if (!channel) continue;

    const key = `${guild.id}-${station.id}`;
    const prevMsgId = lastMessageId.get(key);

    try {
      if (prevMsgId) {
        // Try to edit the previous message
        const prev = await channel.messages.fetch(prevMsgId).catch(() => null);
        if (prev) {
          await prev.edit({ embeds: [embed], components: [row] });
          continue;
        }
      }
      // No previous message — post fresh
      const msg = await channel.send({ embeds: [embed], components: [row] });
      lastMessageId.set(key, msg.id);
    } catch {
      // Missing permissions or channel deleted — skip
    }
  }
}
