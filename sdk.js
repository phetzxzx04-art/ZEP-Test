import {DiscordSDK} from '@discord/embedded-app-sdk';
if(location.hostname.endsWith('.discordsays.com')) new DiscordSDK(location.hostname.split('.')[0]).ready();
