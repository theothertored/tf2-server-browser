import type { ServerBrowserDotTFServerInfo as ServerBrowserDotTFServerInfo } from '@/state/servers/server-browser-dot-tf/ServerBrowserDotTFServerInfo';


export type TF2Server = {
    info: ServerBrowserDotTFServerInfo;
    nameLowercase: string;
    mapLowercase: string;
    tagsSplit: string[];
    tagsSplitLowercase: string[];
    supportsReplays: boolean;
    latency: number | undefined;

    connectCommand: string;
    steamConnectUrl: string;
};
