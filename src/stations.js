export const STATIONS = [
  {
    id: 'disndat_hitz',
    name: 'DisnDat Hitz',
    emoji: '🔥',
    color: 0xe94560,
    listenUrl: 'https://dashboard.disndatradio.com/listen/disndat_hitz/radio.mp3',
  },
  {
    id: 'warlando_hitz',
    name: 'Warlando Hitz',
    emoji: '🌴',
    color: 0x57f287,
    listenUrl: 'https://dashboard.disndatradio.com/listen/warlando_hitz/radio.mp3',
  },
  {
    id: 'disndat_tunez_',
    name: 'DisnDat Tunez',
    emoji: '🎵',
    color: 0x5865f2,
    listenUrl: 'https://dashboard.disndatradio.com/listen/disndat_tunez_/radio.mp3',
  },
];

export const DEFAULT_STATION = STATIONS[0];

export function getStation(id) {
  return STATIONS.find(s => s.id === id) ?? DEFAULT_STATION;
}

// Shared slash command option used in every command
export function stationOption(builder) {
  return builder.addStringOption(opt =>
    opt
      .setName('station')
      .setDescription('Which station? (default: DisnDat Hitz)')
      .setRequired(false)
      .addChoices(
        ...STATIONS.map(s => ({ name: `${s.emoji} ${s.name}`, value: s.id }))
      )
  );
}
