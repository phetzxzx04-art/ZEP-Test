import { DiscordSDK } from '@discord/embedded-app-sdk';
if (window.DISCORD_CLIENT_ID) {
  const sdk = new DiscordSDK(window.DISCORD_CLIENT_ID);
  sdk.ready().then(() => { window.discordRoom = sdk.instanceId; window.duelAuto?.(); }).catch(console.error);
}
