// Fictional residents of Urdaneta City for the mock dataset (demo mode only).
// Names follow the research in reports/"Urdaneta civic mock data research":
// Clavería-era and northern-Luzon surnames, Ilocano "Ag-" names, a few
// Pangasinan-origin ones, and generation-typical given names and nicknames.
// Every person here is invented. Before showing this data publicly, check that
// no handle matches a real account.

export const PERSONA_ID = 'demo-citizen';

// [handle, avatar 1-9, barangay, followers, following, note on voice]
const RESIDENTS = [
  ['tess.pascua', 1, 'San Vicente', 214, 88, 'Signed-in resident; 40s, mother of two, Taglish, polite'],
  ['bong.agustin', 2, 'Nancayasan', 96, 41, 'Tricycle driver, 50s, Taglish with Ilocano'],
  ['manang.lourdes.viernes', 3, 'Pinmaludpod', 61, 12, 'Senior, mostly Ilocano, uses apo'],
  ['jhonrhey.dulay', 4, 'Camantiles', 402, 517, 'Gen Z, lowercase, shortcuts, emojis'],
  ['mj.tadeo98', 5, 'Poblacion', 233, 190, 'Late 20s, helps at a bagsakan stall, Taglish'],
  ['linda.ancheta', 6, 'Poblacion', 140, 75, 'Sari-sari store owner, 50s, Ilocano-Taglish'],
  ['nathaniel.sison', 7, 'Anonas', 318, 102, 'Civil engineer, 30s, formal English'],
  ['althea.ramos', 8, 'San Vicente', 521, 610, 'UCU student, Gen Z, Taglish'],
  ['ernesto.domingo', 9, 'Catablan', 77, 20, 'Retired teacher, 60s, formal Ilocano and English'],
  ['jun.agbayani', 2, 'Pinmaludpod', 58, 33, 'Rice farmer, 40s, Ilocano'],
  ['mhaicel.tamayo', 3, 'Dilan-Paurido', 287, 301, 'Young mother, 30s, Taglish, emojis'],
  ['atejoys.kakanin', 4, 'Poblacion', 1240, 85, 'Kakanin seller page at the bagsakan'],
  ['rommel.ventura', 5, 'Nancamaliran East', 133, 140, 'Commuter, works in Dagupan, Taglish'],
  ['teodora.sabado', 6, 'Bayaoas', 45, 18, 'Senior, Pangasinan speaker'],
  ['dingdong.segundo', 7, 'Mabanogbog', 166, 120, 'Welder, 30s, sarcastic Taglish'],
  ['sofia.millare', 8, 'Palina East', 389, 270, 'Nurse, 20s, English'],
  ['crisanto.untalan', 9, 'Labit Proper', 39, 11, 'Senior farmer, Pangasinan'],
  ['jomari.ferrer', 1, 'Santa Lucia', 205, 340, 'Delivery rider, 20s, Taglish'],
  ['princess.agcaoili', 2, 'San Jose', 612, 580, 'Gen Z, Taglish, HAHAHA'],
  ['florencio.magsanoc', 3, 'Tulong', 27, 9, 'Senior, rural, Pangasinan and Ilocano'],
  ['markanthony.valdez', 4, 'Santo Domingo', 148, 99, 'Barangay sports coach, 30s, Taglish'],
  ['remedios.corpuz', 5, 'Cabuloan', 52, 30, 'Retired midwife, 60s, Ilocano and English'],
  ['gab.pascual', 6, 'Bolaoen', 301, 288, 'Young dad, 20s, Taglish'],
  ['leonila.tugade', 7, 'Macalong', 70, 44, 'Market vendor, 50s, Pangasinan-Taglish'],
  ['ezekiel.bautista', 8, 'Nancalobasaan', 190, 160, 'Teacher, 30s, English and Taglish'],
  ['bing2.reyes', 9, 'Sugcong', 222, 260, 'Online seller, 30s, Taglish'],
];

// City offices that reply on the official page (all confirmed to exist in Urdaneta).
// No official is ever named; replies are signed by the office.
const OFFICES = [
  ['urdaneta.engineering', 'City Engineering Office'],
  ['urdaneta.gso', 'General Services Office – Solid Waste Management'],
  ['urdaneta.cdrrmo', 'City Disaster Risk Reduction and Management Office'],
  ['urdaneta.health', 'City Health Office'],
  ['urdaneta.poso', 'Public Order and Safety Office'],
  ['urdaneta.market', 'Office of the Market Supervisor'],
  ['urdaneta.cswdo', 'City Social Welfare and Development Office'],
  ['urdaneta.agriculture', 'City Agriculture Office'],
];

const toId = (handle) => (handle === 'tess.pascua' ? PERSONA_ID : `mock-${handle}`);

export const USERS = [
  ...RESIDENTS.map(([username, avatar, barangay, followers, following, voice]) => ({
    id: toId(username),
    username,
    avatar: `/avatars/avatar_${avatar}.png`,
    barangay,
    followers_count: followers,
    following_count: following,
    voice,
    official: false,
  })),
  ...OFFICES.map(([username, office]) => ({
    id: toId(username),
    username,
    avatar: '/avatars/avatar_8.png',
    barangay: 'Poblacion',
    followers_count: 0,
    following_count: 0,
    office,
    official: true,
  })),
];

export const BY_HANDLE = Object.fromEntries(USERS.map((u) => [u.username, u]));

export const PERSONA = BY_HANDLE['tess.pascua'];

// Who the signed-in resident follows (feeds the Following tab).
export const PERSONA_FOLLOWING = [
  'althea.ramos', 'bong.agustin', 'nathaniel.sison', 'mhaicel.tamayo', 'atejoys.kakanin', 'sofia.millare',
].map(toId);
