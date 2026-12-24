import { DiscordSDK } from "@discord/embedded-app-sdk";
window.startDiscord = async (id) => {
  const sdk = new DiscordSDK(id);
  await sdk.ready();
  return sdk.instanceId;
};
