export type ShoeCategory = 'Botanical Prints' | 'Gingham & Polka' | 'Woven & Denim';

export type ShoeSilhouette = 'ballet-round' | 'ballet-square';

export type ShoePattern =
  | 'liberty-floral'
  | 'blue-gingham'
  | 'noir-embroidered'
  | 'ivory-ruffle-polka'
  | 'buttercup-jacquard'
  | 'pistachio-polka'
  | 'denim-twill';

export type InsoleStyle =
  | 'matching-floral'
  | 'matching-gingham'
  | 'quilted-tan'
  | 'ebony-smooth'
  | 'ivory-tag'
  | 'stitched-tan'
  | 'perforated-tan';

export interface FinishVariant {
  id: string;
  label: string;
  upperHex: string;
  pipingHex: string;
  accentHex: string;
  swatchHex: string;
}

export interface ShoeProduct {
  id: string;
  name: string;
  kicker: string;
  category: ShoeCategory;
  price: number;
  editionNote?: string;
  description: string;
  materials: string;
  heelHeight: string;
  sizes: string[];
  photoSource: string;
  cropBox: {
    x: number;
    y: number;
    w: number;
    h: number;
  };
  model3d: {
    silhouette: ShoeSilhouette;
    upperHex: string;
    pipingHex: string;
    soleHex: string;
    insoleHex: string;
    accentHex: string;
    pattern: ShoePattern;
    insoleStyle: InsoleStyle;
    hasRuffle: boolean;
    hasHeelTab: boolean;
    roughness: number;
    variants: FinishVariant[];
  };
}

export const SHOE_PRODUCTS: ShoeProduct[] = [
  {
    id: 'roseraie-liberty-flat',
    name: 'Roseraie Liberty Floral Flat',
    kicker: 'Botanical Prints · Rosebud Cotton & Blush Piping',
    category: 'Botanical Prints',
    price: 158,
    editionNote: 'Signature Pair',
    description:
      'Sweet ivory cotton printed with miniature garden rosebuds and sage foliage, finished with petal-pink grosgrain piping, a slender blush cord bow, and matching floral lining.',
    materials: 'Botanical Liberty cotton poplin, blush grosgrain trim, cushioned floral footbed',
    heelHeight: '8 mm tailored ballet sole',
    sizes: ['EU 35', 'EU 36', 'EU 37', 'EU 38', 'EU 39', 'EU 40', 'EU 41'],
    photoSource: '/assets/aistudio/dc89f9acd78208fe03e2c64fca997612_f72f8b20.jpg',
    cropBox: { x: 0.06, y: 0.36, w: 0.88, h: 0.56 },
    model3d: {
      silhouette: 'ballet-round',
      upperHex: '#F5F0E6',
      pipingHex: '#EAA1B2',
      soleHex: '#1C1B1A',
      insoleHex: '#F3ECE0',
      accentHex: '#D8516B',
      pattern: 'liberty-floral',
      insoleStyle: 'matching-floral',
      hasRuffle: false,
      hasHeelTab: false,
      roughness: 0.68,
      variants: [
        {
          id: 'original',
          label: 'Original Rosebud',
          upperHex: '#F5F0E6',
          pipingHex: '#EAA1B2',
          accentHex: '#D8516B',
          swatchHex: '#EAA1B2',
        },
        {
          id: 'sage',
          label: 'Garden Sage Trim',
          upperHex: '#F4F3E8',
          pipingHex: '#8E9956',
          accentHex: '#C94E69',
          swatchHex: '#8E9956',
        },
        {
          id: 'buttercup',
          label: 'Honey Blossom',
          upperHex: '#F9F3DF',
          pipingHex: '#E8C55B',
          accentHex: '#D8516B',
          swatchHex: '#E8C55B',
        },
      ],
    },
  },
  {
    id: 'pistache-rose-polka-flat',
    name: 'Pistache Polka & Pink Bow Flat',
    kicker: 'Gingham & Polka · Lime Sage Canvas & Blush Trim',
    category: 'Gingham & Polka',
    price: 164,
    editionNote: 'Atelier Favorite',
    description:
      'Fresh pistachio-lime cotton canvas scattered with ivory polka dots, framed in sweet pastel-pink grosgrain piping with a dainty pink ribbon bow and lime heel tab.',
    materials: 'Polka-woven lime-sage canvas, pastel rose grosgrain piping, tan stitched footbed',
    heelHeight: '10 mm soft-square flat',
    sizes: ['EU 35', 'EU 36', 'EU 37', 'EU 38', 'EU 39', 'EU 40', 'EU 41'],
    photoSource: '/assets/aistudio/0b2bf87c3a99d06769952bb1c8021589_1210624f.jpg',
    cropBox: { x: 0.08, y: 0.16, w: 0.84, h: 0.68 },
    model3d: {
      silhouette: 'ballet-square',
      upperHex: '#C9D258',
      pipingHex: '#EDA7BE',
      soleHex: '#25211D',
      insoleHex: '#CFAF91',
      accentHex: '#FAF7ED',
      pattern: 'pistachio-polka',
      insoleStyle: 'stitched-tan',
      hasRuffle: false,
      hasHeelTab: true,
      roughness: 0.72,
      variants: [
        {
          id: 'original',
          label: 'Pistachio & Pink',
          upperHex: '#C9D258',
          pipingHex: '#EDA7BE',
          accentHex: '#FAF7ED',
          swatchHex: '#C9D258',
        },
        {
          id: 'blush',
          label: 'Blush & Sage Trim',
          upperHex: '#F3C2D0',
          pipingHex: '#8D9852',
          accentHex: '#FFFDF8',
          swatchHex: '#F3C2D0',
        },
        {
          id: 'lemon',
          label: 'Citron & Rose',
          upperHex: '#EBD96B',
          pipingHex: '#E07C98',
          accentHex: '#FFFDF8',
          swatchHex: '#EBD96B',
        },
      ],
    },
  },
  {
    id: 'bouton-dor-meadow-flat',
    name: "Bouton d'Or Meadow Jacquard",
    kicker: 'Botanical Prints · Buttercup Brocade & Fine Bow',
    category: 'Botanical Prints',
    price: 172,
    editionNote: 'Limited Run',
    description:
      'Sun-warmed butter-yellow botanical jacquard woven with soft feathered petals and sage leaves, edged in lemon piping with a delicate tonal cord bow.',
    materials: 'Feathered floral jacquard brocade, buttercup satin piping, smooth ivory insole',
    heelHeight: '8 mm sculpted flat',
    sizes: ['EU 35', 'EU 36', 'EU 37', 'EU 38', 'EU 39', 'EU 40'],
    photoSource: '/assets/aistudio/5e0c17447e15588e5dcd8753bd356d1b_2d1bc6ba.jpg',
    cropBox: { x: 0.10, y: 0.21, w: 0.80, h: 0.56 },
    model3d: {
      silhouette: 'ballet-round',
      upperHex: '#EDE08E',
      pipingHex: '#DFCF7B',
      soleHex: '#2A251D',
      insoleHex: '#EFE8D8',
      accentHex: '#9BA45D',
      pattern: 'buttercup-jacquard',
      insoleStyle: 'ivory-tag',
      hasRuffle: false,
      hasHeelTab: false,
      roughness: 0.84,
      variants: [
        {
          id: 'original',
          label: 'Buttercup Meadow',
          upperHex: '#EDE08E',
          pipingHex: '#DFCF7B',
          accentHex: '#9BA45D',
          swatchHex: '#EDE08E',
        },
        {
          id: 'rose',
          label: 'Peony Brocade',
          upperHex: '#F3CED8',
          pipingHex: '#DC859C',
          accentHex: '#8E9956',
          swatchHex: '#F3CED8',
        },
        {
          id: 'moss',
          label: 'Willow Meadow',
          upperHex: '#CBD499',
          pipingHex: '#8D9852',
          accentHex: '#F2C94C',
          swatchHex: '#CBD499',
        },
      ],
    },
  },
  {
    id: 'jardin-noir-embroidered-flat',
    name: 'Jardin Noir Embroidered Flat',
    kicker: 'Botanical Prints · Black Woven Tweed & Rosebuds',
    category: 'Botanical Prints',
    price: 178,
    editionNote: 'Signature Pair',
    description:
      'Midnight woven canvas sprinkled with embroidered crimson-pink rosebuds and olive stems, framed by glossy black piping, a fine bow, and diamond-quilted cushioning.',
    materials: 'Embroidered black linen weave, satin collar piping, diamond-quilted leather insole',
    heelHeight: '9 mm tailored ballet sole',
    sizes: ['EU 35', 'EU 36', 'EU 37', 'EU 38', 'EU 39', 'EU 40', 'EU 41'],
    photoSource: '/assets/aistudio/7d26bed3eb9a730bb8ba9857af64805d_02f502d5.jpg',
    cropBox: { x: 0.08, y: 0.21, w: 0.84, h: 0.58 },
    model3d: {
      silhouette: 'ballet-round',
      upperHex: '#1D1E22',
      pipingHex: '#17171A',
      soleHex: '#151518',
      insoleHex: '#D8C5AF',
      accentHex: '#D15B78',
      pattern: 'noir-embroidered',
      insoleStyle: 'quilted-tan',
      hasRuffle: false,
      hasHeelTab: false,
      roughness: 0.78,
      variants: [
        {
          id: 'original',
          label: 'Noir Garden',
          upperHex: '#1D1E22',
          pipingHex: '#17171A',
          accentHex: '#D15B78',
          swatchHex: '#1D1E22',
        },
        {
          id: 'olive',
          label: 'Forest Moss',
          upperHex: '#3A4222',
          pipingHex: '#282E16',
          accentHex: '#F29BB0',
          swatchHex: '#3A4222',
        },
        {
          id: 'berry',
          label: 'Mulberry Tweed',
          upperHex: '#572838',
          pipingHex: '#3D1925',
          accentHex: '#F5C4D0',
          swatchHex: '#572838',
        },
      ],
    },
  },
  {
    id: 'chantilly-ruffle-polka-flat',
    name: 'Chantilly Ruffle Polka Flat',
    kicker: 'Gingham & Polka · Cream Polka & Pleated Frill',
    category: 'Gingham & Polka',
    price: 168,
    editionNote: 'Limited Run',
    description:
      'Playful Parisian cream flat scattered with ink-black polka dots, crowned with a sculpted double-pleated vamp ruffle and a slender black satin bow.',
    materials: 'Polka-printed ivory calfskin, double-pleated frill vamp, cushioned ebony footbed',
    heelHeight: '14 mm hidden micro-wedge',
    sizes: ['EU 35', 'EU 36', 'EU 37', 'EU 38', 'EU 39', 'EU 40'],
    photoSource: '/assets/aistudio/687ccf066b902ecff635d4b770e579b2_f864a4d0.jpg',
    cropBox: { x: 0.06, y: 0.32, w: 0.88, h: 0.56 },
    model3d: {
      silhouette: 'ballet-round',
      upperHex: '#F4EFE2',
      pipingHex: '#F4EFE2',
      soleHex: '#1B1B1D',
      insoleHex: '#1D1D20',
      accentHex: '#1B1B1E',
      pattern: 'ivory-ruffle-polka',
      insoleStyle: 'ebony-smooth',
      hasRuffle: true,
      hasHeelTab: false,
      roughness: 0.42,
      variants: [
        {
          id: 'original',
          label: 'Ivory & Noir',
          upperHex: '#F4EFE2',
          pipingHex: '#F4EFE2',
          accentHex: '#1B1B1E',
          swatchHex: '#F4EFE2',
        },
        {
          id: 'blush',
          label: 'Blush Ruffle',
          upperHex: '#F8D8E1',
          pipingHex: '#F8D8E1',
          accentHex: '#AC3B59',
          swatchHex: '#F8D8E1',
        },
        {
          id: 'sage',
          label: 'Sage Polka',
          upperHex: '#E8EDD5',
          pipingHex: '#E8EDD5',
          accentHex: '#3B441C',
          swatchHex: '#E8EDD5',
        },
      ],
    },
  },
  {
    id: 'ciel-vichy-gingham-flat',
    name: 'Ciel Vichy Gingham Ballet Flat',
    kicker: 'Gingham & Polka · Powder Blue Check & Bow',
    category: 'Gingham & Polka',
    price: 154,
    description:
      'Crisp sky-blue and ivory picnic gingham wrapped over a featherlight ballerina last, trimmed in matching sky-blue piping with a sweet front bow.',
    materials: 'Yarn-dyed sky gingham cotton, sky grosgrain piping, matching gingham insole',
    heelHeight: '8 mm classic ballet sole',
    sizes: ['EU 35', 'EU 36', 'EU 37', 'EU 38', 'EU 39', 'EU 40', 'EU 41'],
    photoSource: '/assets/aistudio/912d648a00fa5a98707f2ee6b5dfde17_df67f332.jpg',
    cropBox: { x: 0.06, y: 0.36, w: 0.88, h: 0.56 },
    model3d: {
      silhouette: 'ballet-round',
      upperHex: '#639AC2',
      pipingHex: '#8FB9DA',
      soleHex: '#1C1B1B',
      insoleHex: '#F4F6F9',
      accentHex: '#F7F8FA',
      pattern: 'blue-gingham',
      insoleStyle: 'matching-gingham',
      hasRuffle: false,
      hasHeelTab: false,
      roughness: 0.66,
      variants: [
        {
          id: 'original',
          label: 'Sky Vichy',
          upperHex: '#639AC2',
          pipingHex: '#8FB9DA',
          accentHex: '#F7F8FA',
          swatchHex: '#639AC2',
        },
        {
          id: 'rose',
          label: 'Rose Vichy',
          upperHex: '#DF7F98',
          pipingHex: '#F2A9BC',
          accentHex: '#FFFDF8',
          swatchHex: '#DF7F98',
        },
        {
          id: 'sage',
          label: 'Meadow Sage',
          upperHex: '#8E9956',
          pipingHex: '#B2BC7E',
          accentHex: '#FAF6EC',
          swatchHex: '#8E9956',
        },
      ],
    },
  },
  {
    id: 'bleuet-poppy-denim-flat',
    name: 'Bleuet Chambray & Poppy Bow Flat',
    kicker: 'Woven & Denim · Light Indigo Twill & Red Trim',
    category: 'Woven & Denim',
    price: 162,
    editionNote: 'Atelier Favorite',
    description:
      'Soft stone-washed blue chambray twill shaped with a refined soft-square toe, vibrant poppy-red piping, a crisp red ribbon bow, and breathable perforated leather footbed.',
    materials: 'Brushed indigo chambray twill, poppy-red grosgrain piping, perforated arch cushion',
    heelHeight: '10 mm soft-square flat',
    sizes: ['EU 35', 'EU 36', 'EU 37', 'EU 38', 'EU 39', 'EU 40'],
    photoSource: '/assets/aistudio/27697ebe8ce20df66ff329f50b6b1d27_8c8e43ee.jpg',
    cropBox: { x: 0.08, y: 0.12, w: 0.84, h: 0.72 },
    model3d: {
      silhouette: 'ballet-square',
      upperHex: '#7A9EC0',
      pipingHex: '#D81F36',
      soleHex: '#231F1D',
      insoleHex: '#DFC19E',
      accentHex: '#597C9E',
      pattern: 'denim-twill',
      insoleStyle: 'perforated-tan',
      hasRuffle: false,
      hasHeelTab: false,
      roughness: 0.76,
      variants: [
        {
          id: 'original',
          label: 'Chambray & Poppy',
          upperHex: '#7A9EC0',
          pipingHex: '#D81F36',
          accentHex: '#597C9E',
          swatchHex: '#7A9EC0',
        },
        {
          id: 'pink',
          label: 'Chambray & Rose',
          upperHex: '#7A9EC0',
          pipingHex: '#EB88A1',
          accentHex: '#597C9E',
          swatchHex: '#EB88A1',
        },
        {
          id: 'sage',
          label: 'Sage Chambray',
          upperHex: '#93A06B',
          pipingHex: '#D84E68',
          accentHex: '#6F7B4A',
          swatchHex: '#93A06B',
        },
      ],
    },
  },
];
