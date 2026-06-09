import {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  ComponentType,
} from 'discord.js';
import { searchSongs, requestSong } from '../azuracast.js';
import { getStation, stationOption } from '../stations.js';

export const data = stationOption(
  new SlashCommandBuilder()
    .setName('request')
    .setDescription('Request a song to be played')
    .addStringOption(opt =>
      opt.setName('song').setDescription('Song title or artist name').setRequired(true)
    )
);

export async function execute(interaction) {
  const query = interaction.options.getString('song');
  const stationId = interaction.options.getString('station') ?? 'disndat_hitz';
  const station = getStation(stationId);

  await interaction.deferReply();

  let results;
  try {
    results = await searchSongs(stationId, query);
  } catch {
    return interaction.editReply('Could not search songs right now. Try again later.');
  }

  if (!results.length) {
    return interaction.editReply(
      `No results found for **${query}** on **${station.name}**. Try a different search.`
    );
  }

  const options = results.map((r, i) => ({
    label: `${r.song?.title || 'Unknown'} — ${r.song?.artist || 'Unknown'}`.slice(0, 100),
    description: (r.song?.album || 'No album info').slice(0, 100),
    value: String(r.request_id ?? i),
  }));

  const menu = new StringSelectMenuBuilder()
    .setCustomId('song_request')
    .setPlaceholder('Choose a song...')
    .addOptions(options);

  const row = new ActionRowBuilder().addComponents(menu);

  const embed = new EmbedBuilder()
    .setColor(station.color)
    .setTitle(`${station.emoji} Search results for "${query}" on ${station.name}`)
    .setDescription('Select a song below to request it:')
    .setFooter({ text: 'Selection expires in 30 seconds' });

  const reply = await interaction.editReply({ embeds: [embed], components: [row] });

  try {
    const selection = await reply.awaitMessageComponent({
      componentType: ComponentType.StringSelect,
      time: 30_000,
      filter: i => i.user.id === interaction.user.id,
    });

    const songId = selection.values[0];
    const chosen = results.find((r, i) => String(r.request_id ?? i) === songId);

    let success = false;
    try {
      success = await requestSong(stationId, songId);
    } catch { /* cooldown / duplicate — handled below */ }

    const resultEmbed = new EmbedBuilder().setColor(success ? 0x57f287 : 0xed4245);

    if (success) {
      resultEmbed
        .setTitle('✅ Request submitted!')
        .setDescription(
          `**${chosen?.song?.title}** by **${chosen?.song?.artist}** has been added to the **${station.name}** queue.`
        );
    } else {
      resultEmbed
        .setTitle('❌ Request failed')
        .setDescription(
          'This song may already be in the queue, on cooldown, or requests are temporarily disabled.'
        );
    }

    await selection.update({ embeds: [resultEmbed], components: [] });
  } catch {
    const timeoutEmbed = new EmbedBuilder()
      .setColor(0x99aab5)
      .setDescription('Request timed out. Run `/request` again.');
    await interaction.editReply({ embeds: [timeoutEmbed], components: [] });
  }
}
