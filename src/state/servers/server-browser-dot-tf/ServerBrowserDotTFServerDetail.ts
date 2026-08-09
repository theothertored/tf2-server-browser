// Shape of the response from GET /api/server-details-v2/:ip
// See: https://github.com/serverbrowser-tf/serverbrowser.tf/blob/master/server/src/api/servers.ts

export interface ServerBrowserDotTFPlayerCountEntry
{
    map: string;
    player_count: number;
    player_hours: number;
    raw_hours: number;
    timestamp: number;
}

export interface ServerBrowserDotTFServerDetail
{
    name: string;
    playerCounts: ServerBrowserDotTFPlayerCountEntry[];
}
