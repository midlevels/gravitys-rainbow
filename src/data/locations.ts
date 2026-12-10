export type StrandId = 'rocket' | 'zone' | 'institutions' | 'counterforce';

export interface Location {
  id: string;
  name: string;
  region: string;
  lat: number;
  lon: number;
  coordinateNote?: string;
  parts: string;
  event: string;
  characters: string;
  description: string;
}

export interface Strand {
  id: StrandId;
  name: string;
  shortName: string;
  color: string;
  stops: string[];
  description: string;
}

export const locations: Location[] = [
  { id: 'london', name: 'London', region: 'England', lat: 51.51, lon: -0.13, parts: 'Part I · Beyond the Zero', event: 'The V-2 Blitz, 1944–1945', characters: 'Slothrop · Pirate Prentice · Roger Mexico · Jessica', description: 'Wartime London joins desire, probability, intelligence work, and the unseen trajectories of the rockets.' },
  { id: 'kent', name: 'Southern England', region: 'Kent & the south coast', lat: 51.16, lon: 0.79, coordinateNote: 'Regional marker', parts: 'Parts I–II', event: 'Launch observation and the V-weapon Blitz', characters: 'Slothrop · Roger Mexico · Jessica', description: 'Fields, coast, hospitals, and domestic refuges frame the novel’s western end of the rocket’s reach.' },
  { id: 'white-visitation', name: 'The White Visitation', region: 'Bricket Wood, Hertfordshire', lat: 51.72, lon: -0.37, coordinateNote: 'Fictional institution', parts: 'Parts I–II', event: 'Postwar British military and scientific intelligence', characters: 'Pointsman · Slothrop · Katje · Pudding', description: 'A former mental asylum now devoted to Pavlovian conditioning, surveillance, and the search for useful patterns.' },
  { id: 'riviera', name: 'French Riviera', region: 'Southern France', lat: 43.55, lon: 7.02, coordinateNote: 'Regional marker', parts: 'Part II', event: 'The last months of the European war', characters: 'Slothrop · Katje · Pointsman', description: 'Beaches and casinos conceal an elaborate experiment, while Slothrop’s apparent freedom becomes another lure.' },
  { id: 'harz', name: 'The Harz & Brocken', region: 'Germany', lat: 51.8, lon: 10.62, coordinateNote: 'Regional marker', parts: 'Part III · In the Zone', event: 'Occupied Germany, summer 1945', characters: 'Slothrop · Geli Tripping · Tchitcherine', description: 'Mountains and ruined borderlands make an uncanny stage for sex, folklore, and the divided histories of Europe.' },
  { id: 'peenemunde', name: 'Peenemünde', region: 'Usedom, Germany', lat: 54.14, lon: 13.79, parts: 'Historical background · V-2 development', event: 'Rocket development and test launches, 1936–1945', characters: 'The rocket engineers · Blicero', description: 'The Baltic coast is the practical birthplace of the weapon, though the novel reaches it mostly through memory and rumor.' },
  { id: 'mittelwerk', name: 'Mittelwerk & Nordhausen', region: 'Thuringia, Germany', lat: 51.55, lon: 10.75, coordinateNote: 'Regional marker', parts: 'Part III · In the Zone', event: 'Dora forced-labor camp and underground rocket production', characters: 'Pökler · the Schwarzkommando · Slothrop', description: 'The underground factory exposes the forced labor, death, and industrial systems beneath the rocket’s sublime arc.' },
  { id: 'potsdam', name: 'Potsdam & Berlin', region: 'Germany', lat: 52.39, lon: 13.06, coordinateNote: 'Regional marker', parts: 'Part III · In the Zone', event: 'Potsdam Conference, July–August 1945', characters: 'Slothrop · Pig Bodine', description: 'The victorious powers redraw Europe while Slothrop wanders the postwar capital disguised as Rocketman.' },
  { id: 'baltic', name: 'The Anubis', region: 'Baltic coast', lat: 54.8, lon: 18.4, coordinateNote: 'Symbolic sea marker', parts: 'Part III · In the Zone', event: 'Postwar Europe, summer 1945', characters: 'Slothrop · Greta Erdmann · Bianca', description: 'A yacht and traveling society gather exploitation, cinema, and the spectacle of an old Europe in collapse.' },
  { id: 'lueneburg', name: 'Lüneburg Heath', region: 'Lower Saxony, Germany', lat: 53.17, lon: 9.95, coordinateNote: 'Regional marker', parts: 'Part IV · The Counterforce', event: 'The end of the war in northwestern Germany', characters: 'Blicero · Gottfried', description: 'At the novel’s final launch site, the 00000 rocket carries Gottfried toward a terminal fusion of ritual and weapon.' },
  { id: 'central-asia', name: 'Central Asia', region: 'Inner Asia', lat: 42.0, lon: 75.0, coordinateNote: 'Regional marker', parts: 'Part III · historical memory', event: 'Interwar colonial and revolutionary histories', characters: 'Tchitcherine · Enzian', description: 'A remembered theater of empire and imposed identity that stretches the Zone beyond Europe.' },
  { id: 'los-angeles', name: 'Los Angeles', region: 'California, United States', lat: 34.05, lon: -118.24, parts: 'Part IV · The final theater', event: 'The postwar to 1970s coda', characters: 'The audience · Richard M. Zhlubb', description: 'The Orpheus Theatre transforms the rocket’s last descent into a cinematic image suspended above history.' },
];

export const strands: Strand[] = [
  { id: 'rocket', name: 'The Rocket’s Arc', shortName: 'The rocket', color: '#b22222', stops: ['peenemunde', 'mittelwerk', 'harz', 'lueneburg', 'london', 'los-angeles'], description: 'From Baltic development to underground production and the suspended impact, this route follows the weapon as history, apparatus, and symbol.' },
  { id: 'zone', name: 'Journeys in the Zone', shortName: 'The Zone', color: '#2b547e', stops: ['london', 'riviera', 'harz', 'potsdam', 'baltic', 'mittelwerk', 'central-asia'], description: 'The postwar Zone dissolves borders and identities; these stops trace a movement through occupation, exile, and unstable belonging.' },
  { id: 'institutions', name: 'The Conditioning Network', shortName: 'Institutions', color: '#876d39', stops: ['white-visitation', 'london', 'riviera', 'mittelwerk', 'peenemunde'], description: 'Laboratories, casinos, asylum networks, factories, and military programs connect attempts to turn bodies and chance into instruments.' },
  { id: 'counterforce', name: 'The Counterforce', shortName: 'Counterforce', color: '#6f775d', stops: ['london', 'kent', 'harz', 'potsdam', 'los-angeles'], description: 'Resistance gathers in wartime London and occupied Europe, then disperses toward the film theater and the novel’s unresolved future.' },
];
