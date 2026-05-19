export enum ServerBrowserTabOptions
{
    Internet,
    Favorites,
    // History,
    BlacklistedServers,
}

export const ServerBrowserTabOptions_Names: Record<ServerBrowserTabOptions, string> = {
    [ServerBrowserTabOptions.Internet]: 'Internet',
    [ServerBrowserTabOptions.Favorites]: 'Favorites',
    // [ServerBrowserTabOptions.History]: 'History',
    [ServerBrowserTabOptions.BlacklistedServers]: 'Blacklisted servers',
};
