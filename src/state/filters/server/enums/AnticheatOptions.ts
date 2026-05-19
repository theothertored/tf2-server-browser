export enum AnticheatOptions
{
    Secure = 1,
    NotSecure = 0,
}

export const AnticheatOptions_Names: Record<AnticheatOptions, string> = {
    [AnticheatOptions.Secure]: 'Secure',
    [AnticheatOptions.NotSecure]: 'Not secure',
};
