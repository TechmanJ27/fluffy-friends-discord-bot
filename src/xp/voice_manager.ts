export function joinVc(client: Client, newState: VoiceState) {
  if (shouldJoin(client, newState)) {
    joinVoiceChannel({ guildId: newState.guild.id, channelId: newState.channelId });
    connection = getVoiceConnection(newState.guild.id);
    reciever = new VoiceReceiver(connection);
  }
}

function shouldJoin(client: Client, state: VoiceState): boolean {
  const xpConfig = loadXpConfig;
  let highest = 0;
  for (const channel of voiceChannels) {
    const members = await membersInVc(client, channel);
    if (members > highest) { highest = members; }
  }
  if (highest < 2) { return false; } else { return true; }
}

async function membersInVC(client: Client, channel: VoiceChannel) {
  try {
    let guild = client.guilds.cache.get(channel.guild.id);
    let voiceChannel = await guild.channels.fetch(channel.id, { force: true });

    return voiceChannel.members?.size;
  } catch (error) {
    logger.error('Error while performing usercount');
    console.log(error);
  }
}
