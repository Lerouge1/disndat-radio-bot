/**
 * Run once to scaffold the Discord server channels and roles.
 * Usage: node setup-server.js
 *
 * Requires: DISCORD_TOKEN and GUILD_ID in .env
 */
import 'dotenv/config';
import { Client, GatewayIntentBits, ChannelType, PermissionFlagsBits } from 'discord.js';

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.once('ready', async () => {
  const guild = await client.guilds.fetch(process.env.GUILD_ID);
  console.log(`Setting up: ${guild.name}`);

  // ── Roles ─────────────────────────────────────────────────────────────────
  const roleMap = {};
  const roleDefs = [
    { name: '🎙️ DJ', color: 0xe94560, hoist: true, permissions: [PermissionFlagsBits.ManageMessages] },
    { name: '🛡️ Moderator', color: 0xffa500, hoist: true, permissions: [PermissionFlagsBits.ManageMessages, PermissionFlagsBits.KickMembers] },
    { name: '🎵 Supporter', color: 0x57f287, hoist: false },
    { name: '📻 Listener', color: 0x5865f2, hoist: false },
  ];

  for (const def of roleDefs) {
    const existing = guild.roles.cache.find(r => r.name === def.name);
    const role = existing ?? await guild.roles.create({ name: def.name, color: def.color, hoist: def.hoist, permissions: def.permissions ?? [] });
    roleMap[def.name] = role;
    console.log(`  Role: ${role.name}`);
  }

  // ── Channel categories & channels ─────────────────────────────────────────
  const structure = [
    {
      category: '📻 WELCOME',
      channels: [
        { name: '📜│rules', type: ChannelType.GuildText, topic: 'Read the rules before participating.' },
        { name: '👋│welcome', type: ChannelType.GuildText, topic: 'New arrivals — introduce yourself!' },
        { name: '📢│announcements', type: ChannelType.GuildText, topic: 'Station news and updates.', readonly: true },
      ],
    },
    {
      category: '🎶 THE STATION',
      channels: [
        { name: '🔴│now-playing', type: ChannelType.GuildText, topic: 'Auto-updated with current track. Use /nowplaying for details.' },
        { name: '📅│schedule', type: ChannelType.GuildText, topic: 'Show schedule. Use /schedule to view.' },
        { name: '🎵│requests', type: ChannelType.GuildText, topic: 'Use /request to queue a song.' },
        { name: '🎤│dj-chat', type: ChannelType.GuildText, topic: 'Chat while DJs are live.' },
      ],
    },
    {
      category: '💬 COMMUNITY',
      channels: [
        { name: '💬│general', type: ChannelType.GuildText, topic: 'General chat.' },
        { name: '🎧│music-talk', type: ChannelType.GuildText, topic: 'Talk about music, genres, new releases.' },
        { name: '📸│show-and-tell', type: ChannelType.GuildText, topic: 'Share setups, vinyl, gig photos, etc.' },
        { name: '🤖│bot-commands', type: ChannelType.GuildText, topic: 'Use /nowplaying /tunein /schedule /request here.' },
      ],
    },
    {
      category: '🎙️ DJ LOUNGE',
      channels: [
        { name: '🎙️│dj-only', type: ChannelType.GuildText, topic: 'DJs only.', djOnly: true },
        { name: '📋│set-planning', type: ChannelType.GuildText, topic: 'Plan upcoming sets.', djOnly: true },
      ],
    },
    {
      category: '🔊 VOICE',
      channels: [
        { name: '🎧 Listen Together', type: ChannelType.GuildVoice },
        { name: '🎙️ DJ Booth', type: ChannelType.GuildVoice, djOnly: true },
        { name: '💬 Hangout', type: ChannelType.GuildVoice },
      ],
    },
  ];

  const everyone = guild.roles.everyone;
  const djRole = roleMap['🎙️ DJ'];

  for (const section of structure) {
    const cat = await guild.channels.create({
      name: section.category,
      type: ChannelType.GuildCategory,
    });
    console.log(`\nCategory: ${section.category}`);

    for (const ch of section.channels) {
      const permOverwrites = [];

      if (ch.readonly) {
        permOverwrites.push({ id: everyone.id, deny: [PermissionFlagsBits.SendMessages] });
      }

      if (ch.djOnly) {
        permOverwrites.push(
          { id: everyone.id, deny: [PermissionFlagsBits.ViewChannel] },
          { id: djRole.id, allow: [PermissionFlagsBits.ViewChannel] }
        );
      }

      const channel = await guild.channels.create({
        name: ch.name,
        type: ch.type,
        parent: cat.id,
        topic: ch.topic,
        permissionOverwrites: permOverwrites,
      });
      console.log(`  ${channel.name}`);
    }
  }

  console.log('\n✅ Server setup complete!');
  console.log('\nNext steps:');
  console.log('  1. Assign the 🎙️ DJ role to your DJs');
  console.log('  2. Pin the rules in #rules');
  console.log('  3. Run: npm run deploy  (to register slash commands)');
  console.log('  4. Run: npm start       (to launch the bot)');
  client.destroy();
  process.exit(0);
});

client.login(process.env.DISCORD_TOKEN);
