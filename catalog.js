// The order within each collection is the reading order. Regenerate the pages with node build.js.
const nocturne = {
  title: "Nocturne",
  description: "Pe străzi, mă uit după lumina din ferestre, după faruri și umbre. Dincolo de oraș, ridic aparatul spre stele.",
  categories: { street: "Stradă nocturnă", astro: "Astrofotografie" },
  covers: ["DSCF0116", "M31_camp", "DSCF1993", "DSCF0110"],
  photos: [
    {
      "image": "DSCF1993",
      "category": "street",
      "width": 1467,
      "ratio": "0.667",
      "title": "În fața pizzeriei",
      "alt": "Un scuter roșu lângă o pizzerie, pe un trotuar în lumina portocalie a străzii."
    },
    {
      "image": "DSCF0178",
      "category": "street",
      "width": 1280,
      "ratio": "0.667",
      "title": "Încă puțin pe jos",
      "alt": "Doi oameni merg pe lângă o florărie cu o copertină roșie."
    },
    {
      "image": "DSCF0097",
      "category": "street",
      "width": 1920,
      "ratio": "1.5",
      "title": "Numărul zece",
      "alt": "Firma rotundă și roșie a unui restaurant se aprinde deasupra străzii."
    },
    {
      "image": "DSCF1987",
      "category": "street",
      "width": 2200,
      "ratio": "1.5",
      "title": "Verde și galben",
      "alt": "O fereastră înaltă, luminată în galben, lângă o bandă îngustă de lumină verde."
    },
    {
      "image": "DSCF0091",
      "category": "street",
      "width": 1920,
      "ratio": "1.5",
      "title": "Cineva e încă acasă",
      "alt": "Ferestre arcuite luminate pe o fațadă întunecată."
    },
    {
      "image": "DSCF0038",
      "category": "street",
      "width": 1280,
      "ratio": "0.667",
      "title": "Dincolo de frunze",
      "alt": "Lumina caldă a unui felinar printre frunze, lângă o fereastră arcuită."
    },
    {
      "image": "DSCF0110",
      "category": "street",
      "width": 1280,
      "ratio": "0.667",
      "title": "Până la capătul străzii",
      "alt": "O stradă liniștită cu mașini parcate și un șir de felinare."
    },
    {
      "image": "DSCF0116",
      "category": "street",
      "width": 1542,
      "ratio": "1.5",
      "title": "Orașul, după ore",
      "alt": "Un pieton traversează strada printre farurile a două mașini și reflexiile lor pe asfalt."
    },
    {
      "image": "DSCF0162",
      "category": "street",
      "width": 1920,
      "ratio": "1.5",
      "title": "În aceeași direcție",
      "alt": "Doi oameni văzuți din spate merg pe o stradă întunecată."
    },
    {
      "image": "DSCF1935",
      "category": "street",
      "width": 1434,
      "ratio": "0.652",
      "title": "Sub ghirlande",
      "alt": "Mașini pe un bulevard cu cercuri de lumini aurii suspendate deasupra trecerii de pietoni."
    },
    {
      "image": "DSCF1975",
      "category": "street",
      "width": 2200,
      "ratio": "1.382",
      "title": "Luminile din intersecție",
      "alt": "Șiruri de becuri portocalii se întâlnesc deasupra unei intersecții decorate de sărbători."
    },
    {
      "image": "DSCF0147",
      "category": "street",
      "width": 1920,
      "ratio": "1.5",
      "title": "Între două cuvinte",
      "alt": "Portret alb-negru în profil al unui bărbat care râde."
    },
    {
      "image": "DSCF1995",
      "category": "street",
      "width": 2200,
      "ratio": "1.5",
      "title": "De cealaltă parte a sticlei",
      "alt": "Reflexia unui fotograf cu aparatul la ochi într-un geam de culoarea chihlimbarului."
    },
    {
      "image": "M31_camp",
      "category": "astro",
      "width": 1536,
      "ratio": "1.422",
      "title": "Andromeda (M31)",
      "alt": "Galaxia Andromeda, cu nucleul luminos și benzi întunecate de praf, într-un câmp de stele."
    }
  ]
};

const diurne = {
  title: "Diurne",
  description: "Urmăresc soarele pe fațade, printre oameni și până la marginea apei, unde se pierde ultima dâră de lumină.",
  categories: { architecture: "Arhitectură", urban: "Viață urbană", moments: "Momente", shore: "La mal", flowers: "Flori" },
  covers: ["DSCF2449", "DSCF2455", "DSCF2441", "DSCF0334"],
  photos: [
    {
      "image": "DSCF2441",
      "category": "architecture",
      "width": 1760,
      "ratio": "0.8",
      "title": "Ceasul de la Arhive",
      "alt": "Un ceas stradal în fața clădirii Arhivelor Statului, între copaci și peluză."
    },
    {
      "image": "DSCF0275-2",
      "category": "urban",
      "width": 2200,
      "ratio": "1.5",
      "title": "Pe lângă gard",
      "alt": "Un biciclist în contralumină pe malul lacului, într-un cadru alb-negru."
    },
    {
      "image": "DSCF2102",
      "category": "moments",
      "width": 2200,
      "ratio": "1.5",
      "title": "În amfiteatru",
      "alt": "Rânduri de participanți într-un amfiteatru cu pereți de cărămidă și luminatoare."
    },
    {
      "image": "DSCF2020",
      "category": "moments",
      "width": 1467,
      "ratio": "0.667",
      "title": "Lumina din palmă",
      "alt": "Un telefon luminează un chip în întuneric, lângă ferestrele cu storurile trase."
    },
    {
      "image": "DSCF2024",
      "category": "moments",
      "width": 2200,
      "ratio": "1.5",
      "title": "Masa roșie",
      "alt": "Într-o sală întunecată, lumina cade pe câteva foi și pe un participant în roșu."
    },
    {
      "image": "DSCF2449",
      "category": "architecture",
      "width": 1760,
      "ratio": "0.8",
      "title": "Fațade în soare",
      "alt": "Lumina cade pe fațadele unor clădiri vechi, încadrate de ramuri pe un cer albastru."
    },
    {
      "image": "DSCF2455",
      "category": "architecture",
      "width": 1760,
      "ratio": "0.8",
      "title": "Dâră peste acoperișuri",
      "alt": "O dâră de avion traversează cerul deasupra unei clădiri cu antenă pe acoperiș."
    },
    {
      "image": "DSCF0284",
      "category": "shore",
      "width": 1467,
      "ratio": "0.667",
      "title": "Printre nori",
      "alt": "Razele soarelui străpung norii și desenează o dâră aurie pe apă."
    },
    {
      "image": "DSCF0334",
      "category": "shore",
      "width": 2200,
      "ratio": "1.5",
      "title": "Ultimele minute de roz",
      "alt": "O siluetă privită din spate, cu luminile celuilalt mal în ceața roz a serii."
    },
    {
      "image": "DSCF0328",
      "category": "shore",
      "width": 1467,
      "ratio": "0.667",
      "title": "O linie pe apă",
      "alt": "Un disc luminos aproape de orizont se reflectă în valurile mici ale lacului."
    }
  ]
};

module.exports = { nocturne, diurne };
