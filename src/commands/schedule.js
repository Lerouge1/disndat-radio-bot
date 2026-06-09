import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { getSchedule } from '../azuracast.js';
import { getStation, stationOption } from '../stations.js';

export const data = stationOption(
  new SlashCommandBuilder()
    .setName('schedule')
    .setDescription('View the upcoming show schedule')
);

export async function execute(interaction) {
  const stationId = interaction.options.getString('station') ?? 'disndat_hitz';
  const station = getStation(stationId);

  await interaction.deferReply();

  try {
    const schedule = await getSchedule(stationId);

    if (!schedule?.length) {
      return interaction.editReply(`No upcoming shows scheduled for **${station.name}** right now.`);
    }

    const now = Date.now() / 1000;
    const upcoming = schedule
      .filter(s => (s.end_timestamp ?? s.end) > now)
      .slice(0, 8);

    const embed = new EmbedBuilder()
      .setColor(station.color)
      .setTitle(`${station.emoji} ${station.name} — Schedule`);

    for (const show of upcoming) {
      const start = show.start_timestamp ?? show.start;
      const end = show.end_timestamp ?? show.end;
      const isLive = start <= now && now <= end;
      const name = show.name || 'Untitled Show';
      const dj = show.streamer_username ? ` with ${show.streamer_username}` : '';

      embed.addFields({
        name: `${isLive ? '🔴 LIVE NOW — ' : ''}${name}${dj}`,
        value: `<t:${Math.floor(start)}:F> → <t:${Math.floor(end)}:t>`,
      });
    }

    embed.setFooter({ text: 'Times shown in your local timezone' });
    await interaction.editReply({ embeds: [embed] });
  } catch {
    await interaction.editReply(`Could not load the schedule for **${station.name}**. Try again later.`);
  }
}
