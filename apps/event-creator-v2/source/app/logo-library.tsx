import { clubKey } from './studio-core';

export const LOGO_LIBRARY_VERSION = "uskudar-512-20261222-r1";
const currentClubKeys = new Set(["adlibilimlervecezaadaletikulubu", "ailevekadinkulubu", "alarakulubu", "ameliyathanehizmetlerikulubu", "anestezikulubu", "animasyonkulubu", "avrupatipogrencileribirligikulubuemsa", "beslenmevediyetetikkulubu", "bilimkurguvefantastikkulturkulubu", "birbakimbindokunuskulubu", "birbakimbirdokunuskulubu", "biyoteknolojivebiyomuhendislikkulubu", "bobrekdostlarikulubu", "caginvicdanikulubu", "chemicalengineeringsocietykulubu", "cocukgelisimikulubu", "cocukhizmetlerikulubu", "danskulubu", "dijitaldonusumkulubu", "dilvekonusmaterapisikulubu", "dishekimligikulturvegelisimkulubu", "disprotezkulubu", "dogasporlarikulubu", "ekovizyonkulubu", "endustriveliderlikkulubu", "ergoterapikulubu", "felsefekulubu", "fikirveaksiyonkulubu", "finansalokuryazarlikkulubu", "fizyoterapiveortezprotezkulubu", "fizyoterapiverehabilitasyonkulubu", "gazetecilikkulubu", "geleceginliderlerikulubu", "gencgonullulerkulubu", "genciletisimcilerkulubu", "genclikkulubu", "genctemakulubu", "genctibbiyelilerkulubu", "gencyeryuzudoktorlarikulubu", "gencyesilaykulubu", "geropsikolojikulubu", "gidakulubu", "girisimcilikkulubu", "googledevelopergroupsoncampuskulubu", "gucistencidostlukvedayanismakulubu", "guzellikvebakimkulubu", "hayditutelimikulubu", "hayvanlarikorumakulubu", "hemsirelikkulubu", "ieeeogrencikolukulubu", "ilkveacilyardimkulubu", "interculturalkulubu", "kalitekulubu", "kizilaykulubu", "kolektifkulubu", "laboratuvarteknikerligikulubu", "losemilicocuklarafaydakulubu", "mecliskursusukulubu", "mitolojikfantazyakulubu", "modelbirlesmismilletlerkulubu", "modelbirlesmismilletlermunkulubu", "molekulerbiyolojivegenetikkulubu", "mucizeyeilkdokunuskulubu", "muzikkulubu", "noropsikolojikulubu", "odyolojikulubu", "okculukkulubu", "ombudsmankulubu", "perfuzyonkulubu", "podolojikulubu", "politikaveanalizkulubu", "pozitifpsikolojikulubu", "psikolojikulubu", "rxuskudarkulubu", "sagliktaenformasyondijitallesmeveyonetim", "sagliktaenformasyondijitallesmeveyonetimkulubu", "saglikyonetimikulubu", "saglikkulturvespordairebaskanligi", "satirarasiokumayazmaveatolyekulubu", "senaryobazliisgkulubu", "senaryobazliisguygulamalarikulubu", "sessizligibozkulubu", "sinemakulubu", "sivilsavunmakulubu", "sosyalhizmetkulubu", "sosyolojikulubu", "stratejikarastirmalarvegelistirmekulubu", "surdurulebilirkalkinmakulubu", "syncsparkkulubu", "tarihkulubu", "tarihvekulturkulubu", "tasarimkulubu", "thepeopleskulubu", "tibbivearomatikbitkilerkulubu", "tiyatrokulubu", "turkcekonusmakulubu", "uluslararasidiplomasikulubu", "usgorusoptisyenlikkulubu", "uskudarbiyomedikalkulubu", "uskudarcevirikulubu", "uskudarelektronorofizyolojikulubu", "uskudartipogrencileribirligikulubu", "uskudaruniversitesi", "uskudaruniversitesicansagligikulubu", "uskudaruniversitesinadirhastaliklarkulubu", "uskudaruniversitesisporkulubu", "uskudaruniversitesiteknofestkulubu", "uskudaruniversitesiteknolojiveinovasyonkulubu", "yapayzekakulubu", "yenilerkulubu", "yenimedyakulubu", "yetenekfarkindaligikulubu", "yonetimbilisimsistemlerikulubu"]);
const customImage = (src) => typeof src === "string" && /^data:image\/(png|jpeg|webp|gif);base64,/.test(src);

// Refresh official logos, retaining custom images for historical/unlisted clubs.
// History recovers those images if an earlier library migration discarded them.
export function migrateLogoLibrary(project, history = []) {
  if (project.settings?.logoLibraryVersion === LOGO_LIBRARY_VERSION) return project;
  const logos = {};
  for (const previous of [...history].reverse().concat(project)) {
    for (const [key, src] of Object.entries(previous.logos || {})) {
      if (!currentClubKeys.has(key) && customImage(src)) logos[key] = src;
    }
  }
  return {...project, logos, events: project.events.map(({logoOverride, ...event}) => {
    if (currentClubKeys.has(clubKey(event.club))) return event;
    const previous = history.flatMap(p => p.events || []).find(e => e.id === event.id && e.club === event.club && customImage(e.logoOverride));
    const custom = customImage(logoOverride) ? logoOverride : previous?.logoOverride;
    return custom ? {...event, logoOverride: custom} : event;
  }), settings: {...project.settings, logoLibraryVersion: LOGO_LIBRARY_VERSION}};
}
