import {DiscordSDK} from '@discord/embedded-app-sdk';
window.discordRoom=async()=>{
  const {clientId}=await (await fetch('/config')).json();
  const sdk=new DiscordSDK(clientId);
  await sdk.ready();
  return sdk.instanceId;
};
