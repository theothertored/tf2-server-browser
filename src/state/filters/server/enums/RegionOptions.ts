export enum RegionOptions
{
    USEastCoast = 0x00,
    USWestCoast = 0x01,
    SouthAmerica = 0x02,
    Europe = 0x03,
    Asia = 0x04,
    Australia = 0x05,
    MiddleEast = 0x06,
    Africa = 0x07,
    RestOfTheWorld = 0xFF,
}

export const RegionOptions_Names: Record<RegionOptions, string> = {
    [RegionOptions.USEastCoast]: 'US East coast',
    [RegionOptions.USWestCoast]: 'US West coast',
    [RegionOptions.SouthAmerica]: 'South America',
    [RegionOptions.Europe]: 'Europe',
    [RegionOptions.Asia]: 'Asia',
    [RegionOptions.Australia]: 'Australia',
    [RegionOptions.MiddleEast]: 'Middle East',
    [RegionOptions.Africa]: 'Africa',
    [RegionOptions.RestOfTheWorld]: 'Rest of the world',
};