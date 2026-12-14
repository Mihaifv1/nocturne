const photos = [
  {
    "image": "DSCF1993",
    "category": "quiet",
    "ratio": "0.667",
    "title": "În fața pizzeriei",
    "alt": "Un scuter roșu lângă o pizzerie, pe un trotuar în lumina portocalie a străzii."
  },
  {
    "image": "DSCF0334",
    "category": "water",
    "ratio": "1.5",
    "title": "Ultimele minute de roz",
    "alt": "O siluetă privită din spate, cu luminile celuilalt mal în ceața roz a serii."
  },
  {
    "image": "DSCF2024",
    "category": "zebra",
    "ratio": "1.5",
    "title": "Masa roșie",
    "alt": "Într-o sală întunecată, lumina cade pe câteva foi și pe un participant în roșu."
  },
  {
    "image": "DSCF0116",
    "category": "passing",
    "ratio": "1.5",
    "title": "Orașul, după ore",
    "alt": "Un pieton traversează strada printre farurile a două mașini și reflexiile lor pe asfalt."
  },
  {
    "image": "DSCF1935",
    "category": "passing",
    "ratio": "0.652",
    "title": "Sub ghirlande",
    "alt": "Mașini pe un bulevard cu cercuri de lumini aurii suspendate deasupra trecerii de pietoni."
  },
  {
    "image": "DSCF0147",
    "category": "passing",
    "ratio": "1.5",
    "title": "Între două cuvinte",
    "alt": "Portret alb-negru în profil al unui bărbat care râde."
  },
  {
    "image": "DSCF1987",
    "category": "quiet",
    "ratio": "1.5",
    "title": "Verde și galben",
    "alt": "O fereastră înaltă, luminată în galben, lângă o bandă îngustă de lumină verde."
  },
  {
    "image": "DSCF0178",
    "category": "passing",
    "ratio": "0.667",
    "title": "Încă puțin pe jos",
    "alt": "Doi oameni merg pe lângă o florărie cu o copertină roșie."
  },
  {
    "image": "DSCF0097",
    "category": "quiet",
    "ratio": "1.5",
    "title": "Numărul zece",
    "alt": "Firma rotundă și roșie a unui restaurant se aprinde deasupra străzii."
  },
  {
    "image": "DSCF0275-2",
    "category": "water",
    "ratio": "1.5",
    "title": "Pe lângă gard",
    "alt": "Un biciclist în contralumină pe malul lacului, într-un cadru alb-negru."
  },
  {
    "image": "DSCF0284",
    "category": "water",
    "ratio": "0.667",
    "title": "Printre nori",
    "alt": "Razele soarelui străpung norii și desenează o dâră aurie pe apă."
  },
  {
    "image": "DSCF0290-3",
    "category": "water",
    "ratio": "1.5",
    "title": "Pe mal, la apus",
    "alt": "Un bărbat în cămașă roz privește în depărtare, cu lacul și norii în fundal."
  },
  {
    "image": "DSCF2011",
    "category": "zebra",
    "ratio": "1.5",
    "title": "Sub scară",
    "alt": "Mese goale sub treptele unei scări, lângă un brad cu lumini portocalii."
  },
  {
    "image": "DSCF2020",
    "category": "zebra",
    "ratio": "0.667",
    "title": "Lumina din palmă",
    "alt": "Un telefon luminează un chip în întuneric, lângă ferestrele cu storurile trase."
  },
  {
    "image": "DSCF2102",
    "category": "zebra",
    "ratio": "1.5",
    "title": "În amfiteatru",
    "alt": "Rânduri de participanți într-un amfiteatru cu pereți de cărămidă și luminatoare."
  },
  {
    "image": "DSCF1995",
    "category": "passing",
    "ratio": "1.5",
    "title": "De cealaltă parte a sticlei",
    "alt": "Reflexia unui fotograf cu aparatul la ochi într-un geam de culoarea chihlimbarului."
  },
  {
    "image": "DSCF0110",
    "category": "quiet",
    "ratio": "0.667",
    "title": "Până la capătul străzii",
    "alt": "O stradă liniștită cu mașini parcate și un șir de felinare."
  },
  {
    "image": "DSCF0162",
    "category": "passing",
    "ratio": "1.5",
    "title": "În aceeași direcție",
    "alt": "Doi oameni văzuți din spate merg pe o stradă întunecată."
  },
  {
    "image": "DSCF1975",
    "category": "quiet",
    "ratio": "1.382",
    "title": "Luminile din intersecție",
    "alt": "Șiruri de becuri portocalii se întâlnesc deasupra unei intersecții decorate de sărbători."
  },
  {
    "image": "DSCF0098",
    "category": "quiet",
    "ratio": "0.667",
    "title": "Geometria luminii",
    "alt": "Conturul luminos al unei firme dreptunghiulare pe fațada întunecată a unei clădiri."
  },
  {
    "image": "DSCF0121-2",
    "category": "quiet",
    "ratio": "1.5",
    "title": "Deschis, 24 de ore",
    "alt": "O firmă de bancomat în fața luminilor neclare ale orașului."
  },
  {
    "image": "DSCF0076",
    "category": "passing",
    "ratio": "1.5",
    "title": "O pauză între cadre",
    "alt": "O cafea și un laptop pe masa unei cafenele, lângă fereastră."
  },
  {
    "image": "DSCF0038",
    "category": "quiet",
    "ratio": "0.667",
    "title": "Dincolo de frunze",
    "alt": "Lumina caldă a unui felinar printre frunze, lângă o fereastră arcuită."
  },
  {
    "image": "DSCF0175",
    "category": "quiet",
    "ratio": "1.5",
    "title": "Primăvara, noaptea",
    "alt": "O pictură cu flori și fluturi pe peretele unei florării."
  },
  {
    "image": "DSCF0091",
    "category": "quiet",
    "ratio": "1.5",
    "title": "Cineva e încă acasă",
    "alt": "Ferestre arcuite luminate pe o fațadă întunecată."
  },
  {
    "image": "DSCF0328",
    "category": "water",
    "ratio": "0.667",
    "title": "O linie pe apă",
    "alt": "Un disc luminos aproape de orizont se reflectă în valurile mici ale lacului."
  },
  {
    "image": "DSCF0183",
    "category": "astro",
    "ratio": "1.5",
    "title": "Când orașul tace",
    "alt": "Un câmp de stele fine pe cerul întunecat."
  }
];

const categories = {
  "passing": "Stradă",
  "quiet": "Lumini",
  "water": "La mal",
  "zebra": "ZebraHack",
  "astro": "Astro"
};

const featured = [
  "DSCF0116",
  "DSCF0334",
  "DSCF1987",
  "DSCF0275-2",
  "DSCF2024"
];

const stories = [
  {
    "image": "DSCF0162",
    "category": "passing",
    "title": "Oameni în trecere",
    "description": "Un pas pe zebră, un râs, un drum pe jos după lăsarea serii."
  },
  {
    "image": "DSCF1993",
    "category": "quiet",
    "title": "Lumini rămase aprinse",
    "description": "Câte o fereastră și câte un neon țin strada trează."
  },
  {
    "image": "DSCF0284",
    "category": "water",
    "title": "La marginea apei",
    "description": "Pe mal, mai stau puțin după ce soarele trece de blocuri."
  },
  {
    "image": "DSCF2024",
    "category": "zebra",
    "title": "În culise la ZebraHack",
    "description": "De la primele rânduri din amfiteatru până la lumina unui telefon."
  }
];
