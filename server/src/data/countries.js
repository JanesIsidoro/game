export const COUNTRIES_UNDER_THREAT = [
  {
    name: 'Japan',
    flagCode: 'jp',
    blurb: 'The Game Master has seeded a rogue signal into Tokyo’s transit network, threatening to strand millions.',
  },
  {
    name: 'Brazil',
    flagCode: 'br',
    blurb: 'A digital contagion is spreading through the Amazon basin’s satellite relays.',
  },
  {
    name: 'Egypt',
    flagCode: 'eg',
    blurb: 'Ancient archives and modern grids alike are under siege along the Nile.',
  },
  {
    name: 'Canada',
    flagCode: 'ca',
    blurb: 'The Game Master has frozen out air traffic control across three provinces.',
  },
  {
    name: 'India',
    flagCode: 'in',
    blurb: 'A cascading blackout virus threatens the subcontinent’s power grid.',
  },
  {
    name: 'France',
    flagCode: 'fr',
    blurb: 'Paris’ financial networks are flashing red under a coordinated intrusion.',
  },
  {
    name: 'Australia',
    flagCode: 'au',
    blurb: 'Coastal early-warning systems have gone dark across the outback.',
  },
  {
    name: 'South Korea',
    flagCode: 'kr',
    blurb: 'Seoul’s telecom backbone is buckling under an unknown payload.',
  },
  {
    name: 'Kenya',
    flagCode: 'ke',
    blurb: 'A rogue drone swarm signal is being routed through Nairobi’s data centers.',
  },
  {
    name: 'Mexico',
    flagCode: 'mx',
    blurb: 'Border monitoring systems have been compromised from within.',
  },
  {
    name: 'Norway',
    flagCode: 'no',
    blurb: 'Arctic research outposts have gone silent, one by one.',
  },
  {
    name: 'Italy',
    flagCode: 'it',
    blurb: 'A cultural-heritage database breach threatens to erase priceless records.',
  },
]

export function pickRandomCountry() {
  const index = Math.floor(Math.random() * COUNTRIES_UNDER_THREAT.length)
  return COUNTRIES_UNDER_THREAT[index]
}
