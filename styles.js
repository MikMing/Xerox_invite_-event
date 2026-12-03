// Stili del carosello: titolo e descrizione (FR/EN) e prompt per Lady/Madame (f) e Gentleman/Monsieur (m).
// L'ordine qui è l'ordine del carosello. L'immagine di esempio è public/img/styles/<key>.jpg
// Per togliere uno stile basta cancellare il suo blocco.
export const DEFAULT_STYLE = 'today';

export const STYLES = [
  {
    key: 'renaissance',
    fr: ['Renaissance', 'Velours profonds, brocarts dorés et perles : la noblesse d’une cour italienne.'],
    en: ['Renaissance', 'Deep velvets, golden brocade and pearls: the nobility of an Italian court.'],
    m: 'Dress the person as a distinguished Italian Renaissance nobleman from the 1500s, wearing a luxurious dark burgundy velvet doublet, intricate gold embroidery, rich brocade, a refined white Renaissance collar and an elegant gold ceremonial chain. Background: softly blurred Italian Renaissance palace with warm candlelight.',
    f: 'Dress the person as an elegant Italian Renaissance noblewoman from the 1500s, wearing a luxurious emerald and gold brocade gown with a modest embroidered neckline, pearl jewelry and refined period hair ornaments. Background: softly blurred Italian Renaissance palace with warm candlelight.'
  },
  {
    key: 'rococo',
    fr: ['Rococo', 'Tons pastel, rubans et jabots de dentelle dans une galerie de miroirs.'],
    en: ['Rococo', 'Pastel tones, ribbons and lace jabots in a hall of mirrors.'],
    m: 'Dress the person as an eighteenth-century French aristocrat at a royal court, wearing an ivory and pastel blue silk ceremonial coat, elaborate gold embroidery, ornate buttons and a delicate white lace jabot. Background: softly blurred royal palace hall of mirrors with gilded decorations and crystal chandeliers.',
    f: 'Dress the person as an eighteenth-century French aristocratic lady, wearing a pastel pink and champagne silk Rococo gown with a high, delicate lace neckline, intricate floral embroidery, pearl jewelry and elegant decorative hair ornaments. Background: softly blurred royal palace hall of mirrors with gilded decorations and crystal chandeliers.'
  },
  {
    key: 'regency',
    fr: ['Époque Régence', 'Robes empire, dentelles et redingote de velours : un bal digne de Jane Austen.'],
    en: ['Regency Era', 'Empire gowns, lace and a velvet tailcoat: a ball worthy of Jane Austen.'],
    m: 'Dress the person as an elegant British Regency gentleman from 1815, wearing a refined midnight blue formal tailcoat, high white collar, sophisticated white cravat and embroidered ivory waistcoat. Background: softly blurred Regency ballroom with warm candlelight.',
    f: 'Dress the person as an elegant British Regency lady from 1815, wearing a refined ivory and pale lavender silk evening gown with delicate embroidery, a modest period neckline, pearl necklace and subtle floral hair accessories. Background: softly blurred Regency ballroom with warm candlelight.'
  },
  {
    key: 'venice',
    fr: ['Grand bal vénitien', 'Brocarts rubis, or et dentelles : la magie d’un bal dans un palais de Venise.'],
    en: ['Venetian Grand Ball', 'Ruby brocade, gold and lace: the magic of a ball in a Venetian palazzo.'],
    m: 'Dress the person as a magnificent Venetian aristocrat attending an exclusive eighteenth-century masquerade ball, wearing a black and gold velvet ceremonial coat, elaborate Venetian brocade, intricate embroidery and an elegant ivory lace cravat. Keep the entire face uncovered, without a mask. Background: softly blurred Venetian palazzo with Murano glass chandeliers.',
    f: 'Dress the person as a magnificent Venetian noblewoman attending an exclusive eighteenth-century masquerade ball, wearing a luxurious deep red and gold brocade gown with a modest lace-trimmed neckline, exquisite Venetian jewelry and elegant decorative hair accessories. Keep the entire face uncovered, without a mask. Background: softly blurred Venetian palazzo with Murano glass chandeliers.'
  },
  {
    key: 'gatsby',
    fr: ['Années Folles', 'Paillettes, plumes et smoking crème : l’élégance Art déco des nuits de Gatsby.'],
    en: ['Roaring Twenties', 'Sequins, feathers and an ivory tuxedo: the Art Deco glamour of Gatsby’s nights.'],
    m: 'Dress the person as a sophisticated 1920s Jazz Age gentleman, wearing a luxurious ivory dinner jacket with satin peak lapels, crisp white formal shirt, black bow tie and elegant pocket square. Background: softly blurred glamorous Art Deco ballroom with golden geometric decorations and warm champagne lighting.',
    f: 'Dress the person as a glamorous 1920s Jazz Age lady, wearing an elegant champagne and black Art Deco evening gown with intricate beadwork, a modest neckline, sparkling geometric embroidery, pearl jewelry and a refined jeweled headband. Background: softly blurred glamorous Art Deco ballroom with golden geometric decorations and warm champagne lighting.'
  },
  {
    key: 'hollywood',
    fr: ['Hollywood années 50', 'Satin argenté, gants longs et flashs des photographes : une soirée de première.'],
    en: ['Hollywood ’50s', 'Silver satin, long gloves and camera flashes: a red-carpet premiere night.'],
    m: 'Dress the person as a 1950s Hollywood leading man at a film premiere, wearing a classic black tuxedo with satin shawl lapels, crisp white dress shirt, black bow tie and white pocket square. Background: softly blurred glamorous 1950s red-carpet premiere with vintage press photographers and camera flashes.',
    f: 'Dress the person as a 1950s Hollywood movie star at a film premiere, wearing an elegant silver satin evening gown with a modest boat neckline, long white opera gloves, a pearl necklace and diamond earrings. Background: softly blurred glamorous 1950s red-carpet premiere with vintage press photographers and camera flashes.'
  },
  {
    key: 'today',
    fr: ['Gala contemporain', 'Smoking noir et robe du soir épurée : le chic intemporel d’aujourd’hui.'],
    en: ['Modern Gala', 'Black tuxedo and a sleek evening gown: today’s timeless chic.'],
    m: 'Dress the person in a contemporary luxury black-tie tuxedo, featuring perfectly tailored black fabric, elegant satin lapels, a crisp white dress shirt, black silk bow tie and white pocket square. Background: softly blurred exclusive contemporary gala venue with sophisticated warm lighting.',
    f: 'Dress the person in a sophisticated contemporary haute couture evening gown, featuring luxurious midnight blue silk, an elegant high neckline, refined fabric detailing and discreet diamond jewelry. Background: softly blurred exclusive contemporary gala venue with sophisticated warm lighting.'
  },
  {
    key: 'steampunk',
    fr: ['Steampunk', 'Velours, cuir et rouages de laiton : l’aventure victorienne réinventée.'],
    en: ['Steampunk', 'Velvet, leather and brass gears: Victorian adventure reimagined.'],
    m: 'Dress the person as a sophisticated Victorian steampunk aristocrat, wearing a luxurious dark brown and black velvet ceremonial coat, refined leather detailing, brass ornamental fastenings, embroidered waistcoat and elegant high-collar cravat. Subtle mechanical details, no goggles covering the eyes. Background: softly blurred luxurious retrofuturistic Victorian salon with brass machinery and amber lighting.',
    f: 'Dress the person as a sophisticated Victorian steampunk aristocratic lady, wearing a luxurious burgundy and black velvet ceremonial gown with a high lace collar, refined brass jewelry, delicate mechanical ornaments and elegant Victorian fabric detailing. Subtle retrofuturistic accessories, no goggles covering the eyes. Background: softly blurred luxurious retrofuturistic Victorian salon with brass machinery and amber lighting.'
  },
  {
    key: 'indian',
    fr: ['Royauté indienne', 'Soieries brodées d’or, bijoux et sherwani : la splendeur d’un palais de maharaja.'],
    en: ['Indian Royalty', 'Gold-embroidered silks, jewels and sherwani: the splendour of a maharaja’s palace.'],
    m: 'Dress the person in an elegant Indian royal ceremonial sherwani, featuring rich ivory silk, intricate gold zari embroidery, a refined mandarin collar and sophisticated pearl ceremonial jewelry. Background: softly blurred magnificent Indian palace with warm golden lighting.',
    f: 'Dress the person in an elegant Indian royal ceremonial ensemble, featuring luxurious deep red silk, intricate gold zari embroidery, a refined embroidered dupatta draped over both shoulders, traditional gold earrings and necklace. Background: softly blurred magnificent Indian palace with warm golden lighting.'
  },
  {
    key: 'japan',
    fr: ['Élégance japonaise', 'Kimono de soie brodé et montsuki traditionnel, sous les fleurs de cerisier.'],
    en: ['Japanese Elegance', 'Embroidered silk kimono and traditional montsuki, beneath cherry blossoms.'],
    m: 'Dress the person in authentic Japanese formal ceremonial attire, featuring a luxurious black silk montsuki kimono, traditional white family crest motifs, a refined layered white collar and elegant haori jacket. Background: softly blurred traditional Japanese reception hall with warm lantern lighting.',
    f: 'Dress the person in an elegant Japanese formal ceremonial silk kimono, featuring refined ivory and deep red fabric, intricate golden floral embroidery, authentic layered kimono collars and discreet traditional hair ornaments. Background: softly blurred traditional Japanese reception hall with warm lantern lighting.'
  }
];

// Parte comune a tutti gli stili: [STYLE] viene sostituito con il blocco dello stile scelto
export const BASE_PROMPT =
  'Keep the exact face, identity, facial features, skin tone, ethnicity and hairstyle of the person in the reference photo. ' +
  'Completely replace their current clothing and background. [STYLE] ' +
  'The person is the only subject of the portrait; other guests, if any, are only blurred in the far background. ' +
  'Any neckline is high or modest: no plunging neckline, no visible cleavage. ' +
  'Cinematic warm lighting, shallow depth of field, editorial magazine portrait. ' +
  'Tight vertical head-and-shoulders framing, cropped at mid-chest: the waist and the full torso are not visible. ' +
  'Keep the natural build and body proportions of the person exactly as in the reference photo, do not make them slimmer or heavier. ' +
  'No text, no letters, no logos.';
