const ZIRKA_PICTURES = Array.from({ length: 9 }, (_, i) => ({
  src: `media/works/zirka/${String(i + 1).padStart(2, '0')}.avif`,
  width: 2799,
  height: 2016,
}));

const DARKNODE_PICTURES = Array.from({ length: 8 }, (_, i) => ({
  src: `media/works/darknode/${String(i + 1).padStart(2, '0')}.avif`,
  width: 2799,
  height: 2016,
}));

const EVOQUE_PICTURES = Array.from({ length: 8 }, (_, i) => ({
  src: `media/works/evoque/${String(i + 1).padStart(2, '0')}.avif`,
  width: 2799,
  height: 2016,
}));

const FITOSAUNA_PICTURES = Array.from({ length: 9 }, (_, i) => ({
  src: `media/works/fitosauna/${String(i + 1).padStart(2, '0')}.avif`,
  width: 2799,
  height: 2016,
}));

const VALERANN_PICTURES = Array.from({ length: 6 }, (_, i) => ({
  src: `media/works/valerann/${String(i + 1).padStart(2, '0')}.avif`,
  width: 2799,
  height: 2016,
}));

export const SLIDES = [
  {
    id: 'zirka',
    title: ['Zirka', 'Interceptor'],
    category: 'Miltech',
    year: '2026',
    media: { type: 'video', src: 'media/zirka.mp4', width: 2560, height: 1440 },
    zoom: 1,
    layout: { title: -85, meta: 133 },
    work: {
      overview: 'ZIRKA is a Ukrainian interceptor drone designed to counter Shahed-type strike UAVs.',
      cover: ZIRKA_PICTURES[0],
      info: [
        { key: 'A', label: 'Year', value: '2026' },
        { key: 'B', label: 'Deliverables', value: 'Website design' },
        { key: 'C', label: 'Agency', value: 'Qream®', arrow: true, href: 'https://theqream.com/' },
        { key: 'D', label: 'Recognition', value: 'FWA (x1), CSSDA (x1), Awwwards (x1)' },
        { key: 'E', label: 'Link', value: 'Visit site', arrow: true, href: 'https://www.zrk.technology/' },
      ],
      media: ZIRKA_PICTURES.slice(1),
    },
  },
  {
    id: 'evoque',
    title: ['Evoque'],
    category: 'Real Estate',
    year: '2025',
    media: { type: 'video', src: 'media/evoque.mp4', width: 1600, height: 1200 },
    zoom: 1,
    layout: { title: -40.2, meta: 88.2 },
    work: {
      overview: 'Evoque is an architecture studio based in New York City.',
      cover: EVOQUE_PICTURES[0],
      info: [
        { key: 'A', label: 'Year', value: '2025' },
        { key: 'B', label: 'Deliverables', value: 'Website design' },
        { key: 'C', label: 'Agency', value: 'Qream®', arrow: true, href: 'https://theqream.com/' },
        { key: 'D', label: 'Link', value: 'Visit site', arrow: true, href: 'https://www.behance.net/gallery/239175159/Designing-the-architecture-studios-online-presence' },
      ],
      media: EVOQUE_PICTURES.slice(1),
    },
  },
  {
    id: 'darknode',
    title: ['Darknode'],
    category: 'Miltech',
    year: '2025',
    media: { type: 'video', src: 'media/darknode.mp4', width: 1600, height: 1200 },
    zoom: 1,
    layout: { title: -40.2, meta: 88.2 },
    work: {
      overview: 'Darknode is a subdivision specializing in drone interceptors.',
      cover: DARKNODE_PICTURES[0],
      info: [
        { key: 'A', label: 'Year', value: '2025' },
        { key: 'B', label: 'Deliverables', value: 'Website design' },
        { key: 'C', label: 'Agency', value: 'Qream®', arrow: true, href: 'https://theqream.com/' },
        { key: 'D', label: 'Recognition', value: 'FWA (x1), CSSDA (x1), Awwwards (x1)' },
        { key: 'E', label: 'Link', value: 'Visit site', arrow: true, href: 'https://www.darknode.army/en' },
      ],
      media: DARKNODE_PICTURES.slice(1),
    },
  },
  {
    id: 'fitosauna',
    title: ['Fitosauna'],
    category: 'Wellness & Healthcare',
    year: '2026',
    media: { type: 'image', src: 'media/fitosauna.jpg', width: 2560, height: 1412 },
    zoom: 908 / 800,
    layout: { title: -40.2, meta: 88.2 },
    work: {
      overview: 'Fitosauna builds compact, plug-and-play steam saunas designed for apartments, bedrooms, and other indoor spaces.',
      cover: FITOSAUNA_PICTURES[0],
      info: [
        { key: 'A', label: 'Year', value: '2026' },
        { key: 'B', label: 'Deliverables', value: 'Website design' },
        { key: 'C', label: 'Agency', value: 'Qream®', arrow: true, href: 'https://theqream.com/' },
        { key: 'D', label: 'Recognition', value: 'FWA (x1), CSSDA (x1)' },
        { key: 'E', label: 'Link', value: 'Visit site', arrow: true, href: 'https://fitosauna.com/' },
      ],
      media: FITOSAUNA_PICTURES.slice(1),
    },
  },
  {
    id: 'valerann',
    title: ['Valerann'],
    category: 'IT Services & Solutions',
    year: '2025',
    media: { type: 'image', src: 'media/valerann.jpg', width: 2560, height: 1440 },
    zoom: 851 / 810,
    layout: { title: -40.2, meta: 88.2 },
    work: {
      overview: 'Valerann is a traffic intelligence company doing genuinely important work.',
      cover: VALERANN_PICTURES[0],
      info: [
        { key: 'A', label: 'Year', value: '2025' },
        { key: 'B', label: 'Deliverables', value: 'Website design' },
        { key: 'C', label: 'Agency', value: 'Qream®', arrow: true, href: 'https://theqream.com/' },
        { key: 'D', label: 'Link', value: 'Visit site', arrow: true, href: 'https://www.valerann.com/' },
      ],
      media: VALERANN_PICTURES.slice(1),
    },
  },
];

export const PRELOADER_TILES = Array.from({ length: 20 }, (_, i) => `media/preloader/${String(i + 1).padStart(2, '0')}.avif`);

export const meta = (slide) => `${slide.category} / ${slide.year}`;
