// Mock posts and discussions for Urdaneta City (demo mode only). All people and
// incidents are fictional. Places, seasons, offices and the way people write
// follow reports/"Urdaneta civic mock data research":
// - residents write Taglish, add Ilocano when they plead (apo, koma, piman,
//   agyamanak), a few write Pangasinan (Masantos ya agew, Balbaleg ya salamat);
// - floods sit in July–October and in Pinmaludpod, Catablan and nearby;
//   traffic on MacArthur Highway and Caviganan St. (bagsakan); garbage via GSO;
// - the city replies formally, names the office, never a named official.
// Today in the data is "now"; d = days before now, h:m = local time posted.
//
// status: review | progress | hold | resolved | verified (suggestions and
// compliments) | dismissed. resp = days until the first status change.
// thread items: at = hours after the post; re = index of the comment replied to;
// official + pin = the office's reply, shown under Official response.

export const POSTS = [
  // ── Floods after the September rains ─────────────────────────────────────
  {
    key: 'm01', by: 'manang.lourdes.viernes', d: 70, h: 6, m: 12,
    type: 'complaint', service: 'Infrastructure', brgy: 'Pinmaludpod',
    status: 'resolved', resp: 1, raises: 63, shares: 14, mood: 'sad', conf: 0.82,
    text: 'Naimbag a bigat apo. Agingga ita adda pay laeng danum ditoy Purok 4, Pinmaludpod. Tallo nga aldaw ti layus manipud idi bagyo. Saan a makalasat dagiti ubbing nga agpa-eskwela, ken nabangsit ti kanal. Pangngaasi apo, sapay koma ta maipadalanan ti bomba ti CDRRMO. Agyamanak.',
    thread: [
      { by: 'jun.agbayani', at: 2, likes: 9, text: 'Wen, Manang. Kasta met ditoy Purok 2. Nalmes amin a mula iti talon mi 😢' },
      { by: 'princess.agcaoili', at: 3, likes: 4, text: 'kawawa naman po mga bata 😢 sana ma-pump out agad' },
      { by: 'urdaneta.cdrrmo', at: 9, likes: 31, official: true, pin: true, text: 'Magandang araw po. Maraming salamat po sa inyong ulat. Nakipag-ugnayan na po ang CDRRMO sa barangay at ngayong hapon ay magpapadala kami ng water pump sa Purok 2 at Purok 4. Paalala po sa lahat: iwasang lumusong sa baha, lalo na ang mga bata, dahil sa panganib ng leptospirosis. — CDRRMO, City Government of Urdaneta' },
      { by: 'manang.lourdes.viernes', at: 26, re: 2, likes: 12, text: 'Agyamanak unay apo. Simmangpet ti bomba idi rabii. Nagango metten ti dalan.' },
      { by: 'urdaneta.health', at: 30, likes: 8, official: true, text: 'Magandang araw po. Kung kayo o ang inyong pamilya ay lumusong sa baha, magpakonsulta po sa pinakamalapit na Barangay Health Station. Huwag pong mag-self-medicate. — City Health Office' },
    ],
  },
  {
    key: 'm02', by: 'jun.agbayani', d: 68, h: 17, m: 40,
    type: 'complaint', service: 'Agriculture', brgy: 'Pinmaludpod',
    status: 'resolved', resp: 47, raises: 38, shares: 6, mood: 'sad', conf: 0.74,
    text: 'Hello po City Agriculture Office. Nalmes ti dua nga ektarya a talon mi idiay Pinmaludpod gapu ti layus, haan pay naapit. Adda kadi tulong a binhi wenno abono para kadagiti mannalon? Adu kami ditoy nga apektado. Salamat po.',
    thread: [
      { by: 'crisanto.untalan', at: 5, likes: 6, text: 'Same sa amin po sa Labit. Sana po may tulong sa lahat ng nasalanta.' },
      { by: 'urdaneta.agriculture', at: 140, likes: 15, official: true, pin: true, text: 'Magandang araw po. Natanggap po ng City Agriculture Office ang inyong ulat. Kasalukuyan pong isinasagawa ang validation ng mga sakahang naapektuhan sa Pinmaludpod, Catablan at San Jose. Ang pamamahagi ng binhi ay depende po sa alokasyon; aabisuhan namin ang inyong barangay kapag may iskedyul na.' },
      { by: 'urdaneta.agriculture', at: 1128, likes: 22, official: true, text: 'Update: Naipamahagi na po ang binhi at abono sa 214 na magsasaka ng Pinmaludpod, Catablan at San Jose noong Sabado. Sa mga hindi pa nakakuha, magtungo po sa barangay hall dala ang RSBSA ID.' },
      { by: 'jun.agbayani', at: 1131, re: 2, likes: 7, text: 'Naawat mi metten. Agyamanak unay!' },
    ],
  },
  {
    key: 'm03', by: 'nathaniel.sison', d: 66, h: 7, m: 5,
    type: 'complaint', service: 'Infrastructure', brgy: 'Catablan',
    status: 'progress', resp: 3, raises: 52, shares: 21, mood: 'angry', conf: 0.69,
    text: 'The stretch of the national highway between Pinmaludpod and Catablan is underwater again, about knee-deep near the waiting shed as of 7 AM. Light vehicles are turning back. This happens every heavy rain. Is there a long-term drainage plan for this segment? Tagging DPWH as well since it is a national road.',
    thread: [
      { by: 'dingdong.segundo', at: 1, likes: 18, text: 'Every year na lang. Sana all hindi binabaha 🙃' },
      { by: 'rommel.ventura', at: 2, likes: 9, text: 'Hindi makadaan yung jeep papuntang Sta. Barbara kanina, sa bypass na lang kami umikot.' },
      { by: 'ernesto.domingo', at: 4, likes: 11, text: 'Agpayso. Idi 2018 kastoy metten. Kasapulan ti dakdakkel a kanal ditoy.' },
      { by: 'urdaneta.engineering', at: 70, likes: 26, official: true, pin: true, text: 'Good day. Thank you for your report. As this segment is part of the national highway, the matter has been endorsed to DPWH for their action. The City Engineering Office has also requested a joint inspection of the drainage outfalls along the road. We will post updates here. — City Engineering Office, City Government of Urdaneta' },
      { by: 'nathaniel.sison', at: 74, re: 3, likes: 5, text: 'Thank you. A joint inspection is a good start. Please share the findings when available.' },
    ],
  },
  {
    key: 'm04', by: 'teodora.sabado', d: 64, h: 15, m: 22,
    type: 'complaint', service: 'Health', brgy: 'Bayaoas',
    status: 'resolved', resp: 2, raises: 29, shares: 4, mood: 'sad', conf: 0.77,
    text: 'Masantos ya agew po. Ang dami pong lamok dito sa Purok 3, Bayaoas mula nung bumaha. Dalawang bata na po sa amin ang na-confine dahil sa dengue. Sana po ma-fogging at may maglinis ng kanal. Balbaleg ya salamat.',
    thread: [
      { by: 'remedios.corpuz', at: 3, likes: 14, text: 'Itaob yo dagiti timba, paso ken daan a gulong a pagur-uran ti danum. Dita nga agitlog dagiti lamok.' },
      { by: 'urdaneta.health', at: 40, likes: 19, official: true, pin: true, text: 'Magandang araw po. Salamat po sa inyong ulat. Nakaiskedyul po ang misting ng City Health Office sa Bayaoas sa Huwebes, 4:00 ng hapon, kasabay ng clean-up ng barangay. Mas mabisa pa rin po ang 4S: Search and destroy breeding sites, Self-protection, Seek early consultation, Support fogging sa outbreak areas. Magpatingin po agad sa Barangay Health Station kapag may lagnat nang higit dalawang araw.' },
      { by: 'teodora.sabado', at: 98, re: 1, likes: 3, text: 'Linmabas da met so misting. Balbaleg ya salamat ed sikayo.' },
    ],
  },
  {
    key: 'm05', by: 'jhonrhey.dulay', d: 60, h: 22, m: 47,
    type: 'complaint', service: 'Infrastructure', brgy: 'Camantiles',
    status: 'resolved', resp: 4, raises: 41, shares: 9, mood: 'angry', conf: 0.71,
    text: 'grabe yung lubak sa may camantilles bridge papasok ng bypass 😭 muntik na ko sumemplang kagabi wla pang ilaw. pls po paki ayos na bago may maaksidente 🙏 #UrdanetaCity',
    thread: [
      { by: 'jomari.ferrer', at: 1, likes: 7, text: 'totoo yan idol, dyan din ako na-flat last week 😤' },
      { by: 'jhonrhey.dulay', at: 2, re: 0, likes: 2, text: '@jomari.ferrer ingat lagi lods 🙏' },
      { by: 'urdaneta.engineering', at: 92, likes: 17, official: true, pin: true, text: 'Magandang araw po. Nainspeksyon na po ng City Engineering Office ang bahagi bago ang Camantiles Bridge. Nakaiskedyul po ang pothole patching sa susunod na linggo, depende sa panahon. Pansamantala po ay naglagay kami ng early warning device sa lugar. Mag-ingat po sa pagmamaneho lalo na sa gabi.' },
      { by: 'urdaneta.engineering', at: 260, likes: 12, official: true, text: 'Update: Natapos na po ang patching sa approach ng Camantiles Bridge. Salamat po sa pasensya.' },
      { by: 'jhonrhey.dulay', at: 262, likes: 5, text: 'ayos na nga po ang smooth na 😭🙏 salamat po' },
    ],
  },
  {
    key: 'm06', by: 'ernesto.domingo', d: 57, h: 9, m: 30,
    type: 'suggestion', service: 'Environment', brgy: 'Catablan',
    status: 'verified', resp: 5, raises: 34, shares: 3, mood: 'satisfied', conf: 0.66,
    text: 'Good day. Now that the rains have eased, may I suggest a regular desilting schedule for the creek beside the landfill road in Catablan before the next rainy season? Debris (gabat) piled up at the culvert after the floods and the water backs up into the rice fields. A posted schedule would also help residents know when not to dump. Thank you.',
    thread: [
      { by: 'jun.agbayani', at: 6, likes: 5, text: 'Wen, Sir. Kasapulan unay daytoy.' },
      { by: 'urdaneta.engineering', at: 120, likes: 13, official: true, pin: true, text: 'Thank you, Sir, for this practical suggestion. The City Engineering Office has included the Catablan culvert in its desilting list for the first quarter, and the Bantay Ilog Task Force will assist with debris removal. We will coordinate with the barangay on posting the schedule.' },
    ],
  },
  {
    key: 'm07', by: 'gab.pascual', d: 52, h: 8, m: 15,
    type: 'compliment', service: 'Social Welfare', brgy: 'Bolaoen',
    status: 'verified', resp: 1, raises: 57, shares: 12, mood: 'grateful', conf: 0.9,
    text: 'Salamat po sa CDRRMO na sumundo sa lola ko sa Bolaoen nung kasagsagan ng baha. Mabilis kayo dumating kahit hatinggabi na at umuulan pa. Saludo po sa inyo 🙏❤️',
    thread: [
      { by: 'princess.agcaoili', at: 1, likes: 3, text: 'salamat po sa lahat ng rescuers 🥺❤️' },
      { by: 'urdaneta.cdrrmo', at: 6, likes: 21, official: true, text: 'Maraming salamat po sa inyong mensahe! Ikinagagalak naming malaman na ligtas ang inyong lola. Para sa anumang emergency, tumawag po sa 911 o sa aming CDRRMO hotline na nakapaskil sa opisyal na page ng lungsod.' },
    ],
  },

  // ── Bagsakan, highway and downtown traffic ───────────────────────────────
  {
    key: 'm08', by: 'mj.tadeo98', d: 50, h: 4, m: 20,
    type: 'complaint', service: 'Transportation', brgy: 'Poblacion',
    status: 'hold', resp: 7, raises: 72, shares: 18, mood: 'angry', conf: 0.73,
    text: 'Hanggang kelan po yung one-way sa Caviganan? Alas-3 pa lang ng madaling araw traffic na papasok ng bagsakan. Hindi makababa ng gulay yung mga truck malapit sa pwesto kaya kami pa magbubuhat ng ilang metro. Ang bigat po ng sako ng repolyo 😩 Sana po balikan ang dati o lagyan ng loading zone.',
    thread: [
      { by: 'atejoys.kakanin', at: 1, likes: 11, text: 'Totoo po! Pati kami nagbubuhat ng bilao 😅' },
      { by: 'leonila.tugade', at: 2, likes: 9, text: 'Agko labay so one-way… ay pasensya na po, ayoko po talaga nung one-way, mas matagal pa kami nakakapasok.' },
      { by: 'nathaniel.sison', at: 5, likes: 15, text: 'A dedicated early-morning loading window would be a sensible compromise. It has worked in other wholesale markets.' },
      { by: 'dingdong.segundo', at: 7, likes: 13, text: 'Pinag-usapan na yan last year diba? 🙃' },
      { by: 'urdaneta.poso', at: 168, likes: 24, official: true, pin: true, text: 'Magandang araw po. Salamat po sa inyong puna. Kasalukuyan pong nirerepaso ang traffic scheme sa paligid ng bagsakan, kasama ang mungkahing loading at unloading zone mula 2:00 hanggang 6:00 ng umaga. Anumang pagbabago ay ipapaalam muna sa mga vendor bago ipatupad. Pansamantala po, may nakatalagang enforcer sa kanto ng Caviganan para sa mga truck.' },
    ],
  },
  {
    key: 'm09', by: 'rommel.ventura', d: 46, h: 6, m: 48,
    type: 'complaint', service: 'Transportation', brgy: 'Nancayasan',
    status: 'resolved', resp: 2, raises: 45, shares: 7, mood: 'angry', conf: 0.68,
    text: 'Every weekday 5:30 to 7 AM ang traffic sa MacArthur Highway pa-Villasis, from Nancayasan hanggang sa crossing. Yung mga tricycle dumadaan sa highway kahit bawal, tapos sumisingit pa. Ang hirap umabot sa first trip ng bus pa-Dagupan. Sana po may enforcer na sa umaga.',
    thread: [
      { by: 'bong.agustin', at: 2, likes: 8, text: 'Pasensya na Sir, minsan wala talaga kaming ibang daan papunta sa terminal. Pero tama ka, delikado talaga.' },
      { by: 'rommel.ventura', at: 3, re: 0, likes: 6, text: 'Gets ko po Manong. Sana ayusin din yung alternate route para sa inyo.' },
      { by: 'jomari.ferrer', at: 4, likes: 10, text: 'sana all may enforcer sa umaga HAHAHA' },
      { by: 'urdaneta.poso', at: 50, likes: 19, official: true, pin: true, text: 'Magandang araw po. Salamat po sa ulat. Simula sa Lunes, magtatalaga ang POSO ng mga enforcer sa Nancayasan at sa Main Crossing mula 5:30 hanggang 8:00 ng umaga. Paalala sa mga tricycle driver: ipinagbabawal ang pagdaan sa national highway maliban sa pagtawid sa itinalagang tawiran.' },
    ],
  },
  {
    key: 'm10', by: 'bong.agustin', d: 40, h: 13, m: 5,
    type: 'suggestion', service: 'Transportation', brgy: 'Nancayasan',
    status: 'verified', resp: 4, raises: 39, shares: 5, mood: 'satisfied', conf: 0.61,
    text: 'Suggestion po para sa aming mga tricycle driver: sana po malagyan ng maayos na terminal at sakayan sa tapat ng SM, yung may linya at bubong. Ngayon kasi nakakalat kami sa gilid at nasisita pa. Mas maayos sa pasahero, mas maayos din sa amin. Agyamanak!',
    thread: [
      { by: 'althea.ramos', at: 3, likes: 6, text: 'Agree po! Ang gulo pag uwian 😅' },
      { by: 'urdaneta.poso', at: 96, likes: 12, official: true, pin: true, text: 'Salamat po, Manong, sa mungkahi. Ipapasa po namin ito sa City Planning and Development Office at sa BPLO na humahawak ng mga prangkisa ng tricycle para sa pag-aaral ng itinalagang terminal sa lugar.' },
    ],
  },
  {
    key: 'm11', by: 'jomari.ferrer', d: 22, h: 16, m: 35,
    type: 'complaint', service: 'Transportation', brgy: 'Poblacion',
    status: 'resolved', resp: 2, raises: 33, shares: 4, mood: 'angry', conf: 0.64,
    text: 'Paki-check naman po yung double parking sa Alexander St. tapat ng Magic Mall, lalo na pag hapon. Isang lane na lang natitira, pati kami mga rider hirap makapag-deliver on time 😤',
    thread: [
      { by: 'mj.tadeo98', at: 2, likes: 4, text: 'Pati sa may crossing ganyan din boss' },
      { by: 'urdaneta.poso', at: 44, likes: 14, official: true, pin: true, text: 'Magandang araw po. Nagsagawa po ang POSO ng clearing operation sa Alexander St. kahapon at 14 na sasakyan ang na-isyuhan ng citation ticket. Magpapatuloy po ang regular na monitoring sa lugar tuwing hapon.' },
      { by: 'jomari.ferrer', at: 47, re: 1, likes: 5, text: 'Salamat po! Ang luwag kanina 🙏' },
    ],
  },
  {
    key: 'm12', by: 'althea.ramos', d: 5, h: 19, m: 2,
    type: 'complaint', service: 'Transportation', brgy: 'Nancayasan',
    status: 'review', raises: 64, shares: 15, mood: 'angry', conf: 0.58,
    text: 'it’s that time of the year na naman 🎄🚗 yung traffic sa highway tapat ng SM inaabot ng 1 hour from UCU papuntang Nancayasan tuwing weekend. pwede po ba magdagdag ng enforcer lalo na sa labasan ng parking? 🥲',
    thread: [
      { by: 'princess.agcaoili', at: 1, likes: 9, text: 'sana all hindi naiipit sa traffic HAHAHA' },
      { by: 'sofia.millare', at: 2, likes: 7, text: 'Same. Took me 50 minutes yesterday from Palina.' },
      { by: 'bong.agustin', at: 3, likes: 5, text: 'Pasko na kasi, dagsa ang tao. Agannad kayo amin.' },
    ],
  },
  {
    key: 'm13', by: 'rommel.ventura', d: 3, h: 7, m: 55,
    type: 'compliment', service: 'Transportation', brgy: 'Nancayasan',
    status: 'verified', resp: 1, raises: 26, shares: 2, mood: 'grateful', conf: 0.8,
    text: 'Update sa post ko last month: since may enforcers na sa Nancayasan tuwing umaga, 20 minutes na lang ako papunta sa terminal. Salamat POSO! 👏',
    thread: [
      { by: 'jomari.ferrer', at: 1, likes: 3, text: 'confirmed sir, mas maluwag na talaga 👌' },
    ],
  },

  // ── Undas ────────────────────────────────────────────────────────────────
  {
    key: 'm14', by: 'mhaicel.tamayo', d: 37, h: 10, m: 18,
    type: 'suggestion', service: 'Peace & Order', brgy: 'Dilan-Paurido',
    status: 'verified', resp: 1, raises: 48, shares: 16, mood: 'satisfied', conf: 0.55,
    text: 'Sana po may traffic enforcer ngayong Undas sa daan papuntang sementeryo. Last year isang oras kami stuck, pati parking sa gilid ng kalsada ang gulo. May kasama pa kaming senior at mga bata 🙏',
    thread: [
      { by: 'urdaneta.poso', at: 20, likes: 30, official: true, pin: true, text: 'Magandang araw po! Salamat po sa suhestiyon. Para sa Undas 2026, magtatalaga po ang POSO ng mga traffic enforcer sa mga pangunahing daan papunta sa mga sementeryo mula Oktubre 31 hanggang Nobyembre 2, 5:00 ng umaga hanggang 9:00 ng gabi. May itinalagang parking area at bawal ang parking sa magkabilang gilid ng MacArthur Highway. Magdala po ng tubig at payong.' },
      { by: 'mhaicel.tamayo', at: 22, re: 0, likes: 6, text: 'Salamat po sa mabilis na sagot 🙏' },
    ],
  },
  {
    key: 'm15', by: 'linda.ancheta', d: 35, h: 7, m: 30,
    type: 'complaint', service: 'Environment', brgy: 'Poblacion',
    status: 'resolved', resp: 1, raises: 44, shares: 8, mood: 'angry', conf: 0.79,
    text: 'Apo, tallo nga aldaw nga haan naala ti basura ditoy likud ti public market, sa may Garcia Village. Nabangsit unay ken agaaripit dagiti aso. Undas pay naman, adu ti tao nga lumabas ditoy. Pakiaksyunan po. Agyamanak.',
    thread: [
      { by: 'atejoys.kakanin', at: 1, likes: 7, text: 'Tama po Manang, pati sa harap ng pwesto namin amoy na amoy 😷' },
      { by: 'urdaneta.gso', at: 26, likes: 18, official: true, pin: true, text: 'Magandang araw po. Humihingi po kami ng paumanhin sa abala. Nasira po ang isa sa aming mga collection truck ngayong linggo. Naipadala na po ang kapalit na truck at nakolekta na ang basura sa likod ng public market kaninang umaga. Paalala po: ihiwalay ang nabubulok at di-nabubulok at ilabas lamang ang basura sa takdang oras.' },
      { by: 'linda.ancheta', at: 28, re: 1, likes: 4, text: 'Naala metten. Agyamanak, GSO!' },
    ],
  },
  {
    key: 'm16', by: 'jhonrhey.dulay', d: 34, h: 14, m: 10,
    type: 'suggestion', service: 'Public Facilities', brgy: 'Camantiles',
    status: 'verified', resp: 3, raises: 19, shares: 1, mood: 'satisfied', conf: 0.5,
    text: 'sana next year may libreng water station sa sementeryo, grabe init kanina 🥵 dami pang lolo at lola na nakapila sa gate',
    thread: [
      { by: 'princess.agcaoili', at: 1, likes: 3, text: 'true 🥵🥵' },
      { by: 'urdaneta.health', at: 70, likes: 6, official: true, text: 'Salamat po sa suhestiyon. Isasama po ng City Health Office ang first aid at water station sa mga plano para sa Undas sa susunod na taon.' },
    ],
  },
  {
    key: 'm17', by: 'florencio.magsanoc', d: 33, h: 16, m: 0,
    type: 'compliment', service: 'Public Facilities', brgy: 'Tulong',
    status: 'verified', resp: 1, raises: 22, shares: 2, mood: 'grateful', conf: 0.84,
    text: 'Masantos ya agew. Salamat po sa lahat ng naglinis ng daan papuntang sementeryo dito sa Tulong. Malinis at may ilaw na. Balbaleg ya salamat.',
    thread: [
      { by: 'markanthony.valdez', at: 4, likes: 2, text: 'Galing ng Tulong! 👏' },
    ],
  },
  {
    key: 'm18', by: 'princess.agcaoili', d: 32, h: 15, m: 41,
    type: 'complaint', service: 'Peace & Order', brgy: 'Nancayasan',
    status: 'dismissed', resp: 1, raises: 3, shares: 6, mood: 'sad', conf: 0.6,
    text: 'hi po baka may nakapulot ng black wallet ko sa may SM kanina mga 3pm, andun lahat ng ID ko 😭 pls pm me po',
    thread: [
      { by: 'markanthony.valdez', at: 1, likes: 2, text: 'Try mo sa customer service ng SM, minsan dun dinadala.' },
      { by: 'princess.agcaoili', at: 5, likes: 8, text: 'nakuha ko na po!! salamat sa guard 😭🙏' },
      { by: 'urdaneta.poso', at: 20, likes: 1, official: true, text: 'Masaya po kaming nakuha na ninyo ang wallet. Paalala lamang po na ang CitiSense ay para sa mga ulat tungkol sa serbisyo ng lungsod; para sa nawawalang gamit, makipag-ugnayan po sa establisyimento o sa pinakamalapit na police station.' },
    ],
  },

  // ── Health and social services ───────────────────────────────────────────
  {
    key: 'm19', by: 'sofia.millare', d: 28, h: 12, m: 25,
    type: 'suggestion', service: 'Health', brgy: 'Palina East',
    status: 'verified', resp: 2, raises: 27, shares: 6, mood: 'satisfied', conf: 0.7,
    text: 'Suggestion for the City Health Office: could the barangay health stations post their schedules (immunization days, prenatal check-ups, TB-DOTS) on the city page every week? Many mothers in Palina East go to the BHS only to find out it is a different day. A simple weekly graphic would save them a trip. Happy to help design one.',
    thread: [
      { by: 'mhaicel.tamayo', at: 3, likes: 8, text: 'Yes po pls! Dalawang beses na ako nagpunta, sarado pala 😅' },
      { by: 'urdaneta.health', at: 44, likes: 17, official: true, pin: true, text: 'Thank you for the suggestion, and for the offer to help! Starting next week, the City Health Office will post the weekly schedule of every Barangay Health Station each Monday morning. We will send you a message about the graphic. 🙂' },
    ],
  },
  {
    key: 'm20', by: 'remedios.corpuz', d: 25, h: 11, m: 0,
    type: 'compliment', service: 'Health', brgy: 'Cabuloan',
    status: 'verified', resp: 1, raises: 31, shares: 3, mood: 'grateful', conf: 0.88,
    text: 'Agyamanak unay to the nurses and midwife at City Health Office II in Cabuloan. Napan ti apok idiay para iti bakuna, and they were patient and kind even with the long line. Saludo!',
    thread: [
      { by: 'urdaneta.health', at: 18, likes: 9, official: true, text: 'Maraming salamat po sa inyong mensahe! Ipaaabot po namin ito sa aming mga kawani sa Cabuloan.' },
    ],
  },
  {
    key: 'm21', by: 'mhaicel.tamayo', d: 26, h: 9, m: 10,
    type: 'complaint', service: 'Social Welfare', brgy: 'Poblacion',
    status: 'resolved', resp: 2, raises: 51, shares: 11, mood: 'angry', conf: 0.66,
    text: 'Nakapila po kami since 5AM para sa AICS sa CSWDO, mga 200 kami, may mga senior at buntis na nakatayo lang sa labas. Sana po may numbering at upuan 😓',
    thread: [
      { by: 'teodora.sabado', at: 2, likes: 5, text: 'Totoo po, kawawa ang matatanda.' },
      { by: 'urdaneta.cswdo', at: 46, likes: 23, official: true, pin: true, text: 'Magandang araw po at paumanhin po sa abala. Simula ngayong linggo, magbibigay na po ang CSWDO ng numero pagdating, may hiwalay na pila para sa senior citizen, PWD at buntis, at naglagay na kami ng tent at upuan sa labas ng opisina. Maaari rin pong magpa-schedule sa pamamagitan ng inyong barangay.' },
      { by: 'mhaicel.tamayo', at: 97, re: 1, likes: 9, text: 'Ang ayos na po ng pila kanina, may upuan na. Salamat po 🙏' },
    ],
  },
  {
    key: 'm22', by: 'teodora.sabado', d: 19, h: 10, m: 40,
    type: 'compliment', service: 'Social Welfare', brgy: 'Bayaoas',
    status: 'verified', resp: 1, raises: 18, shares: 1, mood: 'grateful', conf: 0.9,
    text: 'Balbaleg ya salamat ed CSWDO. Nakuha ko na po ang wheelchair na hiningi namin para sa asawa ko. Maabig ya agew ed sikayo amin.',
    thread: [
      { by: 'urdaneta.cswdo', at: 8, likes: 6, official: true, text: 'Walang anuman po! Ingat po kayo at ang inyong asawa.' },
    ],
  },
  {
    key: 'm23', by: 'ernesto.domingo', d: 9, h: 8, m: 5,
    type: 'complaint', service: 'Social Welfare', brgy: 'Catablan',
    status: 'resolved', resp: 1, raises: 24, shares: 5, mood: 'sad', conf: 0.62,
    text: 'Naimbag nga aldaw. Kailan po ang payout ng social pension ng mga senior citizen sa Catablan? Adu kadakami ti nagur-uray ngem awan ti abiso. Dagiti dadduma kadakami ket narigatan a magna nga adayo. Agyamanak.',
    thread: [
      { by: 'urdaneta.cswdo', at: 20, likes: 12, official: true, pin: true, text: 'Magandang araw po, Sir. Ang susunod na payout para sa Catablan ay sa Disyembre 10, 8:00 ng umaga, sa barangay hall. Para sa mga bedridden na senior, maaaring mag-authorize ng kinatawan na may dalang authorization letter at ID ng senior.' },
      { by: 'ernesto.domingo', at: 22, re: 0, likes: 3, text: 'Agyamanak unay. Ibagak kadagiti kaarrubak.' },
    ],
  },
  {
    key: 'm24', by: 'remedios.corpuz', d: 1, h: 14, m: 15,
    type: 'suggestion', service: 'Health', brgy: 'Cabuloan',
    status: 'review', raises: 12, shares: 1, mood: 'satisfied', conf: 0.52,
    text: 'Suggestion: an afternoon schedule for senior check-ups at the BHS. Many lakay and baket in Cabuloan cannot come in the morning because they have no one to bring them.',
    thread: [
      { by: 'teodora.sabado', at: 2, likes: 2, text: 'On, tama po. Wala pong maghahatid sa umaga.' },
    ],
  },

  // ── Roads, drainage and barangay concerns ────────────────────────────────
  {
    key: 'm25', by: 'florencio.magsanoc', d: 44, h: 7, m: 45,
    type: 'complaint', service: 'Infrastructure', brgy: 'Tulong',
    status: 'progress', resp: 4, raises: 36, shares: 4, mood: 'sad', conf: 0.65,
    text: 'Ti kawayan a rangtay ditoy Tulong ket naanod idi layus. Dagiti ubbing ket bumallasiw iti waig a nadalem pay. Pangngaasi apo, adda kadi maaramid ti city?',
    thread: [
      { by: 'ezekiel.bautista', at: 6, likes: 4, text: 'Delikado po ito para sa mga estudyante. Sana maaksyunan agad.' },
      { by: 'urdaneta.engineering', at: 98, likes: 15, official: true, pin: true, text: 'Magandang araw po. Nainspeksyon na po ng City Engineering Office ang lugar. Maglalagay po ng pansamantalang tulay na bakal at tabla habang inihahanda ang plano para sa permanenteng footbridge.' },
    ],
  },
  {
    key: 'm26', by: 'markanthony.valdez', d: 38, h: 18, m: 20,
    type: 'compliment', service: 'Public Facilities', brgy: 'Santo Domingo',
    status: 'verified', resp: 1, raises: 29, shares: 4, mood: 'grateful', conf: 0.85,
    text: 'Salamat po sa pagpapaayos ng ilaw sa covered court ng Sto. Domingo! Tuloy na ang liga ng mga kabataan ngayong Disyembre 🏀🙌',
    thread: [
      { by: 'gab.pascual', at: 2, likes: 3, text: 'Nice coach! Kita kits sa liga 🏀' },
    ],
  },
  {
    key: 'm27', by: 'dingdong.segundo', d: 15, h: 17, m: 30,
    type: 'complaint', service: 'Infrastructure', brgy: 'Mabanogbog',
    status: 'hold', resp: 5, raises: 28, shares: 6, mood: 'angry', conf: 0.7,
    text: 'Congrats sa road namin sa Purok 1 Mabanogbog, pwede nang taniman ng palay 👏👏 Lubak-lubak na mula pa nung tag-ulan. Kailan po kaya ito gagawin? Kahit tapal lang po.',
    thread: [
      { by: 'markanthony.valdez', at: 2, likes: 6, text: 'grabe sa palay 😂 pero totoo, pati bike ng mga bata hirap dumaan' },
      { by: 'urdaneta.engineering', at: 120, likes: 11, official: true, pin: true, text: 'Magandang araw po. Salamat po sa ulat. Nainspeksyon na po ang barangay road sa Purok 1. Dahil malawak ang sira, kailangan itong i-concrete re-blocking at naisama na po sa listahan para sa Annual Investment Program 2027. Pansamantala po ay magsasagawa ng gravel filling sa pinakamalalang bahagi.' },
      { by: 'dingdong.segundo', at: 124, re: 1, likes: 4, text: 'Salamat sa reply. Sana nga hindi na abutin ng tag-ulan ulit.' },
    ],
  },
  {
    key: 'm28', by: 'nathaniel.sison', d: 16, h: 20, m: 5,
    type: 'suggestion', service: 'Infrastructure', brgy: 'Anonas',
    status: 'verified', resp: 6, raises: 41, shares: 9, mood: 'satisfied', conf: 0.63,
    text: 'The bypass has wide shoulders but no markings. Many workers bike from Anonas to Nancayasan every morning. A painted bike lane with reflectors would cost little and could save lives.',
    thread: [
      { by: 'jomari.ferrer', at: 3, likes: 5, text: 'Support! Dami nang muntik mahagip dyan sa gabi.' },
      { by: 'urdaneta.engineering', at: 146, likes: 10, official: true, pin: true, text: 'Thank you for the suggestion. As the bypass is a national road, we have endorsed your proposal for bike lane markings to DPWH and will share their response here.' },
    ],
  },
  {
    key: 'm29', by: 'ezekiel.bautista', d: 2, h: 6, m: 50,
    type: 'suggestion', service: 'Education', brgy: 'Nancalobasaan',
    status: 'review', raises: 21, shares: 3, mood: 'satisfied', conf: 0.55,
    text: 'Suggestion: a pedestrian crossing and a "Slow down – school zone" sign in front of Nancalobasaan Riverside Elementary School. Vehicles pass quickly in the morning while kids cross. A painted lane and a tanod from 6:30 to 7:30 AM would make a big difference.',
    thread: [
      { by: 'remedios.corpuz', at: 2, likes: 4, text: 'Wen, adu dagiti ubbing nga bumallasiw ditoy iti agsapa.' },
    ],
  },
  {
    key: 'm30', by: 'crisanto.untalan', d: 9, h: 6, m: 30,
    type: 'complaint', service: 'Agriculture', brgy: 'Labit Proper',
    status: 'progress', resp: 3, raises: 17, shares: 2, mood: 'sad', conf: 0.59,
    text: 'Masantos ya agew po. Barado na po ang irigasyon sa Labit Proper, puno ng damo at basura. Hindi umaabot ang tubig sa taniman namin. Sana po malinis bago ang susunod na tanim. Balbaleg ya salamat.',
    thread: [
      { by: 'urdaneta.agriculture', at: 70, likes: 7, official: true, pin: true, text: 'Magandang araw po, Manong. Makikipag-ugnayan po ang City Agriculture Office sa irrigators’ association at sa barangay para sa paglilinis ng kanal sa Labit Proper ngayong buwan.' },
    ],
  },

  // ── Garbage and environment ──────────────────────────────────────────────
  {
    key: 'm31', by: 'bing2.reyes', d: 11, h: 17, m: 50,
    type: 'complaint', service: 'Environment', brgy: 'Sugcong',
    status: 'progress', resp: 2, raises: 23, shares: 3, mood: 'angry', conf: 0.61,
    text: 'Tuwing hapon po may nagsusunog ng dayami sa may Sugcong, ang kapal ng usok at pumapasok sa bahay. May asthma pa naman anak ko 😷 Bawal po ba ito?',
    thread: [
      { by: 'gab.pascual', at: 3, likes: 3, text: 'Ganyan din sa Bolaoen tuwing anihan.' },
      { by: 'urdaneta.gso', at: 46, likes: 10, official: true, pin: true, text: 'Magandang araw po. Ayon po sa RA 9003 (Ecological Solid Waste Management Act), ipinagbabawal ang open burning. Naipaalam na po ito sa barangay at sa City Agriculture Office upang turuan ang mga magsasaka ng alternatibong paggamit ng dayami tulad ng composting.' },
    ],
  },
  {
    key: 'm32', by: 'mj.tadeo98', d: 8, h: 3, m: 40,
    type: 'complaint', service: 'Environment', brgy: 'Poblacion',
    status: 'progress', resp: 2, raises: 30, shares: 4, mood: 'angry', conf: 0.67,
    text: 'Ang baho na po ng kanal sa gilid ng bagsakan, lalo na pag madaling araw. Nagpapakalat pa ng langaw sa mga gulay. Paki-declog naman po.',
    thread: [
      { by: 'leonila.tugade', at: 2, likes: 5, text: 'Totoo po, nahihiya kami sa mga suki.' },
      { by: 'urdaneta.market', at: 40, likes: 9, official: true, pin: true, text: 'Magandang araw po. Naipasa na po ng Office of the Market Supervisor ang ulat sa City Engineering Office. Nakaiskedyul po ang declogging ng kanal sa gilid ng bagsakan sa Linggo ng gabi, kapag kaunti ang tao.' },
    ],
  },
  {
    key: 'm33', by: 'mhaicel.tamayo', d: 0, h: 7, m: 40,
    type: 'complaint', service: 'Environment', brgy: 'Dilan-Paurido',
    status: 'review', raises: 7, shares: 1, mood: 'angry', conf: 0.63,
    text: 'Hindi na naman po dumaan ang truck ng basura sa Purok 5 Dilan-Paurido, 2nd time this week 😩 tambak na sa labas, kinakalkal pa ng pusa.',
    thread: [
      { by: 'sofia.millare', at: 1, likes: 2, text: 'Same sa Palina last week. Sana may posted schedule din ang collection.' },
    ],
  },

  // ── Market ───────────────────────────────────────────────────────────────
  {
    key: 'm34', by: 'leonila.tugade', d: 20, h: 9, m: 0,
    type: 'complaint', service: 'Economic Services', brgy: 'Poblacion',
    status: 'resolved', resp: 3, raises: 55, shares: 19, mood: 'angry', conf: 0.64,
    text: 'Paalala lang po sa mga namimili sa bagsakan: may ilang timbangan doon na kulang ang timbang. Nag-check ako sa timbangan ng bayan, kulang ng halos 1/4 kilo ang 2 kilo kong sibuyas. Sana po ma-inspect ng market office.',
    thread: [
      { by: 'linda.ancheta', at: 1, likes: 8, text: 'Ay apo, kasta met ti napasamak kaniak idi Sabado!' },
      { by: 'urdaneta.market', at: 70, likes: 20, official: true, pin: true, text: 'Salamat po sa ulat. Nagsagawa po ng inspeksyon ang Office of the Market Supervisor katuwang ang BPLO; anim na timbangan ang kinumpiska at pinatawan ng multa ang mga may-ari. Hinihikayat po namin ang lahat na gamitin ang Timbangan ng Bayan sa bawat palengke.' },
    ],
  },
  {
    key: 'm35', by: 'atejoys.kakanin', d: 4, h: 6, m: 15,
    type: 'complaint', service: 'Public Facilities', brgy: 'Poblacion',
    status: 'progress', resp: 1, raises: 34, shares: 5, mood: 'sad', conf: 0.57,
    text: 'Good morning po Market Supervisor! Tumutulo po ang bubong sa hilera ng mga kakanin sa New Public Market, Row C, tuwing umuulan. Nababasa po ang paninda at madulas pa ang daanan. Malapit na Pasko, dagsa na ang mamimili. Sana po maayos bago mag-Simbang Gabi 🙏',
    thread: [
      { by: 'leonila.tugade', at: 1, likes: 3, text: 'Pati sa Row D po medyo tumutulo rin.' },
      { by: 'urdaneta.market', at: 24, likes: 8, official: true, pin: true, text: 'Magandang araw po. Nainspeksyon na po ng Office of the Market Supervisor ang bubong sa Row C at D at naipasa na sa City Engineering Office para sa pagkukumpuni. Pansamantala po ay naglagay kami ng trapal.' },
    ],
  },

  // ── Peace and order, education, December ─────────────────────────────────
  {
    key: 'm36', by: 'gab.pascual', d: 1, h: 23, m: 20,
    type: 'complaint', service: 'Peace & Order', brgy: 'Bolaoen',
    status: 'review', raises: 15, shares: 2, mood: 'angry', conf: 0.6,
    text: 'Gabi-gabi pong may videoke hanggang 1AM sa Purok 3, Bolaoen. May baby po kami at may pasok kinabukasan. Nakausap na namin pero wala raw silang pakialam. Hanggang anong oras po ba pwede ang videoke dito sa Urdaneta?',
    thread: [
      { by: 'markanthony.valdez', at: 1, likes: 4, text: 'Sir, pwede po kayo dumulog muna sa barangay, sila po ang unang hahawak dyan.' },
      { by: 'gab.pascual', at: 2, re: 0, likes: 1, text: 'Sige po, salamat po.' },
    ],
  },
  {
    key: 'm37', by: 'linda.ancheta', d: 7, h: 20, m: 10,
    type: 'suggestion', service: 'Peace & Order', brgy: 'Poblacion',
    status: 'verified', resp: 2, raises: 37, shares: 6, mood: 'satisfied', conf: 0.5,
    text: 'Sana po may tanod o pulis na roronda sa plaza tuwing gabi ngayong Pasko. Dagsa ang tao sa mga ilaw at maraming bata. Mas panatag kami kung may nakabantay.',
    thread: [
      { by: 'urdaneta.poso', at: 40, likes: 11, official: true, pin: true, text: 'Salamat po sa mungkahi. Nakipag-ugnayan na po ang POSO sa PNP at sa mga barangay tanod para sa nakatakdang pag-ronda sa plaza mula 6:00 hanggang 11:00 ng gabi hanggang matapos ang kapaskuhan.' },
    ],
  },
  {
    key: 'm38', by: 'sofia.millare', d: 3, h: 21, m: 5,
    type: 'compliment', service: 'Tourism', brgy: 'Poblacion',
    status: 'verified', resp: 1, raises: 88, shares: 24, mood: 'grateful', conf: 0.93,
    text: 'The Christmas lights at the plaza this year are beautiful! ✨ Took my lola for a walk last night and the area was clean, well-lit, and there were tanods around. Thank you to everyone who set this up. Merry Christmas, Urdaneta! 🎄',
    thread: [
      { by: 'linda.ancheta', at: 1, likes: 6, text: 'Napintas met! 😍' },
      { by: 'ezekiel.bautista', at: 2, likes: 4, text: 'Great job sa mga nag-ayos!' },
      { by: 'mhaicel.tamayo', at: 3, likes: 5, text: 'dadalhin ko mga anak ko dyan this weekend 🥰' },
    ],
  },
  {
    key: 'm39', by: 'princess.agcaoili', d: 13, h: 15, m: 15,
    type: 'suggestion', service: 'Education', brgy: 'Poblacion',
    status: 'review', raises: 46, shares: 7, mood: 'satisfied', conf: 0.48,
    text: 'sana po may free wifi sa plaza at sa city library para sa mga estudyante, minsan wala kaming load pang-research 😭 tsaka sana bukas yung library hanggang 7pm',
    thread: [
      { by: 'althea.ramos', at: 1, likes: 9, text: 'PLS 🙏🙏 lalo na pag finals week' },
      { by: 'ezekiel.bautista', at: 5, likes: 3, text: 'Good idea. Even an extended schedule during exam weeks would help.' },
    ],
  },
  {
    key: 'm40', by: 'jhonrhey.dulay', d: 0, h: 9, m: 5,
    type: 'complaint', service: 'Peace & Order', brgy: 'Camantiles',
    status: 'review', raises: 5, shares: 2, mood: 'sad', conf: 0.55,
    text: 'may 4 na aso na palaboy sa may kanto ng purok 2 camantiles, hinahabol yung mga nagmomotor at bata 😥 baka may makagat na. sino po pwede tawagan dito?',
    thread: [
      { by: 'mhaicel.tamayo', at: 1, likes: 2, text: 'nakakatakot nga po yan lalo sa mga bata 😥' },
    ],
  },
  {
    key: 'm41', by: 'jun.agbayani', d: 21, h: 16, m: 30,
    type: 'compliment', service: 'Agriculture', brgy: 'Pinmaludpod',
    status: 'verified', resp: 1, raises: 33, shares: 3, mood: 'grateful', conf: 0.86,
    text: 'Agyamanak unay iti City Agriculture Office! Naawat mi ti binhi ken abono para kadagiti nadadael a talon. Dakkel a tulong daytoy kadakami a mannalon.',
    thread: [
      { by: 'crisanto.untalan', at: 4, likes: 2, text: 'Balbaleg ya salamat met ed sikayo.' },
    ],
  },
];

// Posts by the signed-in resident (tess.pascua, San Vicente). These drive Track,
// the profile, notifications and the one-time Resolved moment.
export const PERSONA_POSTS = [
  {
    key: 'p1', by: 'tess.pascua', d: 30, h: 20, m: 15,
    type: 'complaint', service: 'Infrastructure', brgy: 'San Vicente',
    status: 'resolved', resp: 1, raises: 58, shares: 12, mood: 'angry', conf: 0.72,
    text: 'Good evening po. Halos isang buwan nang patay yung tatlong streetlight sa kalsada sa likod ng UCU, San Vicente West. Madilim na madilim pag gabi at dito dumadaan yung mga estudyante pauwi galing night class. Sana po maayos agad. Salamat po.',
    thread: [
      { by: 'althea.ramos', at: 1, likes: 14, text: 'True po! takot na takot kami umuwi dyan after 8pm 😭' },
      { by: 'markanthony.valdez', at: 3, likes: 3, text: '@tess.pascua Ma’am, nai-report na rin po namin sa barangay ’to.' },
      { by: 'urdaneta.engineering', at: 22, likes: 19, official: true, pin: true, text: 'Magandang araw po. Salamat po sa ulat. Naipadala na po ang isang team ng City Engineering Office para inspeksyunin ang tatlong ilaw. Kinakailangan pong palitan ang mga lampara at isang breaker; nakaiskedyul ang pagpapalit sa loob ng linggong ito.' },
      { by: 'urdaneta.engineering', at: 140, likes: 25, official: true, text: 'Update: Napalitan na po ang tatlong streetlight sa likod ng UCU kagabi. Salamat po sa inyong pasensya.' },
      { by: 'tess.pascua', at: 141, re: 3, likes: 8, text: 'Maraming salamat po! Ang liwanag na 🙏' },
      { by: 'althea.ramos', at: 142, likes: 6, text: 'omg finally 😭 thank you po!!' },
    ],
  },
  {
    key: 'p2', by: 'tess.pascua', d: 18, h: 7, m: 30,
    type: 'complaint', service: 'Infrastructure', brgy: 'San Vicente',
    status: 'progress', resp: 3, raises: 36, shares: 5, mood: 'angry', conf: 0.7,
    text: 'Paki-check naman po ang kanal sa Purok 6, San Vicente. Barado na ng plastic at may stagnant water na, ang daming lamok. May dengue case na po sa kapitbahay namin. Ilang linggo na po itong ganito.',
    thread: [
      { by: 'mhaicel.tamayo', at: 2, likes: 4, text: 'Sana po ma-declog bago umulan ulit 🙏' },
      { by: 'urdaneta.engineering', at: 70, likes: 12, official: true, pin: true, text: 'Magandang araw po. Natanggap na po ng City Engineering Office ang inyong ulat at naipasa na rin sa City Health Office para sa dengue surveillance. Nakaiskedyul po ang declogging ng drainage sa Purok 6 sa Martes. Pakiusap po sa mga residente: huwag pong itapon ang basura sa kanal.' },
      { by: 'urdaneta.health', at: 75, likes: 7, official: true, text: 'Magandang araw po. Bibisita po ang aming BHW at sanitary inspector sa Purok 6 para sa house-to-house na paghahanap ng pinamumugaran ng lamok.' },
    ],
  },
  {
    key: 'p3', by: 'tess.pascua', d: 12, h: 13, m: 40,
    type: 'suggestion', service: 'Transportation', brgy: 'San Vicente',
    status: 'verified', resp: 4, raises: 47, shares: 8, mood: 'satisfied', conf: 0.64,
    text: 'Suggestion lang po: sana malagyan ng bubong at upuan yung pila ng tricycle sa harap ng UCU. Pag umuulan basang-basa ang mga estudyante habang naghihintay, pag tanghali naman ang init. Pwede rin pong lagyan ng signage kung saan ang tamang pila para hindi magkagulo.',
    thread: [
      { by: 'bong.agustin', at: 2, likes: 9, text: 'Suportado ko ’to Ma’am, kami ring mga driver basa rin pag naghihintay ng pasahero 😅' },
      { by: 'althea.ramos', at: 3, likes: 6, text: 'pls 🙏🙏' },
      { by: 'urdaneta.engineering', at: 96, likes: 10, official: true, pin: true, text: 'Salamat po sa suhestiyon. Naipasa na po ito sa City Planning and Development Office para sa posibleng pagsama sa Annual Investment Program sa susunod na taon. Makikipag-ugnayan din po kami sa tricycle operators’ association tungkol sa maayos na pila.' },
    ],
  },
  {
    key: 'p4', by: 'tess.pascua', d: 6, h: 9, m: 20,
    type: 'compliment', service: 'Health', brgy: 'San Vicente',
    status: 'verified', resp: 1, raises: 40, shares: 6, mood: 'grateful', conf: 0.87,
    text: 'Shoutout po sa Barangay Health Station ng San Vicente! Nagpa-schedule ako ng bakuna ng bunso ko at sinunod talaga nila ang posted schedule, mabilis at maayos ang pila. Salamat po sa mga BHW at midwife 🙏💙',
    thread: [
      { by: 'sofia.millare', at: 2, likes: 5, text: 'So glad the weekly schedule is helping! 💙' },
      { by: 'urdaneta.health', at: 20, likes: 7, official: true, text: 'Maraming salamat po sa inyong mensahe! Ipaaabot po namin ito sa aming mga kawani sa San Vicente.' },
    ],
  },
  {
    key: 'p5', by: 'tess.pascua', d: 2, h: 10, m: 5,
    type: 'complaint', service: 'Infrastructure', brgy: 'San Vicente',
    status: 'review', raises: 9, shares: 2, mood: 'angry', conf: 0.6,
    text: 'Hello po. Tatlong araw na pong mahina ang tubig sa Purok 6, San Vicente, halos patak lang mula umaga hanggang tanghali. May advisory po ba ang water district? Wala po kaming nakitang abiso.',
    thread: [
      { by: 'althea.ramos', at: 30, likes: 3, text: 'same po dito sa may boarding house 😩' },
      { by: 'bong.agustin', at: 40, likes: 2, text: 'Adda kano ti agtartarimaan ti tubo idiay highway, Ma’am. Diak lang sure.' },
    ],
  },
];

// Talk of the town: what the city is discussing this month.
export const TOPICS = [
  { id: 't1', rank: 1, title: 'Caviganan St. one-way at the bagsakan', keywords: ['caviganan', 'bagsakan', 'one-way', 'loading'], top_service: 'Transportation', top_location: 'Poblacion', post_count: 3, raises_count: 157 },
  { id: 't2', rank: 2, title: 'Holiday traffic on MacArthur Highway', keywords: ['traffic', 'highway', 'SM', 'enforcer'], top_service: 'Transportation', top_location: 'Nancayasan', post_count: 4, raises_count: 174 },
  { id: 't3', rank: 3, title: 'Dengue and clogged canals', keywords: ['dengue', 'lamok', 'kanal', 'misting'], top_service: 'Health', top_location: 'San Vicente', post_count: 3, raises_count: 95 },
  { id: 't4', rank: 4, title: 'Missed garbage collection', keywords: ['basura', 'garbage', 'truck', 'collection'], top_service: 'Environment', top_location: 'Poblacion', post_count: 3, raises_count: 81 },
  { id: 't5', rank: 5, title: 'Flooding in Pinmaludpod and Catablan', keywords: ['baha', 'layus', 'flood', 'Pinmaludpod'], top_service: 'Infrastructure', top_location: 'Pinmaludpod', post_count: 3, raises_count: 153 },
];

// Notifications for the signed-in resident. page opens the related post.
// [type, actor, message, page, days ago, hour, unread]
export const NOTIFICATIONS = [
  ['Raises', 'althea.ramos', 'raised your post about the dark street behind UCU.', 'post/demo-p1', 30, 21, false],
  ['System', 'City Engineering Office', 'is inspecting the streetlights you reported. Status: In progress.', 'post/demo-p1', 29, 18, false],
  ['Replies', 'urdaneta.engineering', 'replied: “Napalitan na po ang tatlong streetlight sa likod ng UCU kagabi.”', 'post/demo-p1', 25, 9, false],
  ['System', 'CitiSense', 'Your post about the streetlights behind UCU is Resolved. 🎉', 'post/demo-p1', 25, 9, false],
  ['Raises', 'mhaicel.tamayo', 'raised your post about the clogged canal in Purok 6.', 'post/demo-p2', 18, 9, false],
  ['Replies', 'urdaneta.health', 'replied to your post about the clogged canal in Purok 6.', 'post/demo-p2', 15, 11, false],
  ['Raises', 'bong.agustin', 'raised your suggestion about a covered tricycle line at UCU.', 'post/demo-p3', 12, 15, false],
  ['Replies', 'bong.agustin', 'replied: “Suportado ko ’to Ma’am…”', 'post/demo-p3', 12, 15, false],
  ['System', 'City Engineering Office', 'endorsed your suggestion to the City Planning and Development Office.', 'post/demo-p3', 8, 13, false],
  ['React', 'sofia.millare', 'reacted to your post about the San Vicente health station.', 'post/demo-p4', 6, 11, false],
  ['Replies', 'althea.ramos', 'replied to your post about low water pressure.', 'post/demo-p5', 1, 16, true],
  ['Raises', 'jomari.ferrer', 'raised your post about low water pressure.', 'post/demo-p5', 0, 8, true],
  ['Replies', 'bong.agustin', 'replied: “Adda kano ti agtartarimaan ti tubo idiay highway…”', 'post/demo-p5', 0, 2, true],
];
