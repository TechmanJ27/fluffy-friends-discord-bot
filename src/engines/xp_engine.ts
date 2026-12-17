import type {Client, VoiceState} from "discord.js";
import type {VoiceReceiver} from "@discordjs/voice";
import {addVoiceXp, membersInVc} from "../xp/index.js";

export async function startVoiceEngine(client: Client, receiver: VoiceReceiver, newState: VoiceState) {
    const tracker = new Map<string, number>();

    const cancelWith = setInterval(async () => {
        let users: string[] = [];

        try {
            let guild = client.guilds.cache.get(newState.guild.id);
            if (!guild) return;
            if (!newState.channelId) return;
            let voiceChannel = await guild.channels.fetch(newState.channelId, { force: true });
            if (!voiceChannel || !voiceChannel.isVoiceBased()) return;

            users = voiceChannel.members.filter((member) => !member.user.bot).map((member) => member.id);
        } catch (error) {
            console.log(error);
        }

        if (newState.channelId)
            if (await membersInVc(client, newState.guild.id, newState.channelId) < 2)
                clearInterval(cancelWith);

        for (const id of users) {
            if ((tracker.get(id) ?? -1) > Date.now() - 60000) {
                await addVoiceXp(id);
            }
        }
    }, 60000);

    receiver.speaking.on("start",(userId: string) => {
        tracker.set(userId, Date.now());
    });
}