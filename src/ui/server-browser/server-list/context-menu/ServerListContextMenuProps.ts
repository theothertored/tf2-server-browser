import type { TF2Server } from "@/state/servers/tf2-server/TF2Server";

export type ServerListContextMenuProps = {
    server: TF2Server;
    x: number;
    y: number;
    toLeft: boolean;
    toTop: boolean;
};