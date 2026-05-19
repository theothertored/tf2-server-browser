
export enum ServerListColumnOptions
{
    Favorite,
    PasswordProtected,
    Anticheat,
    Replays,
    Name,
    Game,
    Players,
    PlayersOutOf,
    MaxPlayers,
    Bots,
    Map,
    Latency,
    Tags
}

export const ServerListColumnOptions_Names: Record<ServerListColumnOptions, string> =
{
    [ServerListColumnOptions.Favorite]: 'Favorite',
    [ServerListColumnOptions.PasswordProtected]: 'Password protected',
    [ServerListColumnOptions.Anticheat]: 'Anticheat',
    [ServerListColumnOptions.Replays]: 'Replays',
    [ServerListColumnOptions.Name]: 'Name',
    [ServerListColumnOptions.Game]: 'Game',
    [ServerListColumnOptions.Players]: 'Players',
    [ServerListColumnOptions.PlayersOutOf]: 'Slash',
    [ServerListColumnOptions.MaxPlayers]: 'Max players',
    [ServerListColumnOptions.Bots]: 'Bots',
    [ServerListColumnOptions.Map]: 'Map',
    [ServerListColumnOptions.Latency]: 'Latency',
    [ServerListColumnOptions.Tags]: 'Tags',
}
