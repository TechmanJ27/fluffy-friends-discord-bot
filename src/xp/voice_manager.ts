import {type Client, VoiceState} from "discord.js";
import {joinVoiceChannel} from "@discordjs/voice";
import {loadXpConfig} from "../helpers/config.js";

export async function joinVc(client: Client, newState: VoiceState) {
  if (await shouldJoin(client, newState) && newState.channelId != null) {
    const connection = joinVoiceChannel({
      channelId: newState.channelId,
      guildId: newState.guild.id,
      adapterCreator: newState.guild.voiceAdapterCreator,
      selfDeaf: false,
    });
    return connection.receiver;
  }
}

async function shouldJoin(client: Client, state: VoiceState): Promise<boolean> {
  const xpConfig = await loadXpConfig();

  const isTrackedChannel = xpConfig.channels.voice.some(
      (ch: { id: string }) => ch.id === state.channelId
  );
  if (!isTrackedChannel || !state.channelId) return false;

  const memberCount = await membersInVc(client, state.guild.id, state.channelId);
  return memberCount >= 2;
}

export async function membersInVc(client: Client, guildId: string, channelId: string) {
  try {
    let guild = client.guilds.cache.get(guildId);
    if (!guild) return 0;
    let voiceChannel = await guild.channels.fetch(channelId, { force: true });
    if (!voiceChannel || !voiceChannel.isVoiceBased()) return 0;

    return voiceChannel.members.filter((member) => !member.user.bot).size;
  } catch (error) {
    console.log(error);
  }
  return 0;
}

export async function addVoiceXp(id: string) {

}