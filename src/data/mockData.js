// ============================================================
// ExportPilot AI — Mock / Seed Data
// ============================================================

export const CATEGORIES = [
  'Textiles & Garments',
  'Herbal & Organic',
  'Food Processing & Spices',
  'Engineering Components',
  'Handicrafts',
  'Other',
]

// Pre-seeded products for the dashboard
export const SEED_PRODUCTS = [
  {
    id: 1,
    name: 'Handwoven Cotton Sarees',
    origin: 'Tamil Nadu',
    category: 'Textiles & Garments',
    description: 'Traditional handloom cotton sarees in vibrant South Indian patterns, pure 100% organic cotton, hand-dyed with natural colours.',
    quantity: '500 pieces',
    price: '₹2,800 per piece',
    status: 'Export Ready',
    hsCode: '5208.52',
    readiness: 96,
    markets: ['UAE', 'USA', 'Germany'],
    image: null,
  },
  {
    id: 2,
    name: 'Organic Turmeric Powder',
    origin: 'Kerala',
    category: 'Food Processing & Spices',
    description: 'Cold-pressed, sun-dried organic turmeric powder with high curcumin content (≥5%). Certified organic by APEDA.',
    quantity: '2,000 kg',
    price: '₹320 per kg',
    status: 'In Progress',
    hsCode: '0910.30',
    readiness: 74,
    markets: ['USA', 'UK', 'Japan'],
    image: null,
  },
  {
    id: 3,
    name: 'Brass Handicrafts – Dhokra Art',
    origin: 'Uttar Pradesh',
    category: 'Handicrafts',
    description: 'Handcrafted brass figurines and décor using the ancient Dhokra lost-wax casting technique. Each piece is unique.',
    quantity: '300 pieces',
    price: '₹1,200 per piece',
    status: 'Draft',
    hsCode: null,
    readiness: 22,
    markets: [],
    image: null,
  },
]

// HS Code suggestions keyed by category
export const HS_CODE_DATA = {
  'Textiles & Garments': {
    primary: { code: '5208.52', confidence: 94, description: 'Woven fabrics of cotton ≥85%, printed, weighing ≤200 g/m²' },
    explanation: 'Based on the product description indicating handwoven cotton fabric composition above 85% and the traditional saree weight range, HS 5208.52 applies to printed woven cotton fabrics under 200 g/m². This is the most commonly used code by Indian textile exporters.',
    alternates: [
      { code: '6211.49', confidence: 71, description: 'Women\'s garments — other made-up textile articles' },
      { code: '5209.51', confidence: 58, description: 'Woven fabrics of cotton ≥85%, plain weave, >200 g/m²' },
    ],
  },
  'Herbal & Organic': {
    primary: { code: '1211.90', confidence: 91, description: 'Plants used in pharmacy/perfumery — dried, whole or cut' },
    explanation: 'Herbal and organic botanical products primarily fall under Chapter 12 of the HS schedule. HS 1211.90 covers plant material used in pharmaceutical, cosmetic, and wellness applications, which matches your product profile closely.',
    alternates: [
      { code: '3004.90', confidence: 67, description: 'Medicaments — mixed or unmixed, for retail sale' },
      { code: '2106.90', confidence: 52, description: 'Food preparations not elsewhere specified' },
    ],
  },
  'Food Processing & Spices': {
    primary: { code: '0910.30', confidence: 96, description: 'Turmeric (curcuma) — dried, crushed or powdered' },
    explanation: 'HS 0910.30 directly covers turmeric in dried, crushed or powdered form. With a confidence of 96%, this is a near-certain match. This code is widely used by Indian spice exporters under FSSAI and APEDA certified shipments.',
    alternates: [
      { code: '0910.99', confidence: 44, description: 'Other spices — mixtures of spices' },
    ],
  },
  'Engineering Components': {
    primary: { code: '8483.40', confidence: 89, description: 'Gears, gearing, ball screws, gear boxes & speed changers' },
    explanation: 'Engineering components such as precision machined parts and sub-assemblies are classified under Chapter 84 (Machinery & Mechanical Appliances). HS 8483.40 is commonly used for mechanical transmission components.',
    alternates: [
      { code: '7318.15', confidence: 73, description: 'Screws, bolts, nuts — of iron or steel' },
      { code: '8479.89', confidence: 60, description: 'Machines & mechanical appliances — not elsewhere specified' },
    ],
  },
  'Handicrafts': {
    primary: { code: '8306.29', confidence: 88, description: 'Statuettes and other ornaments — of base metal' },
    explanation: 'Brass figurines and decorative objects crafted from base metals (brass being a copper-zinc alloy) fall under HS Chapter 83. Code 8306.29 covers artistic statuettes, sculptures, and ornamental objects made from non-precious metals.',
    alternates: [
      { code: '6913.90', confidence: 65, description: 'Statuettes & ornamental articles — other ceramics' },
      { code: '9703.00', confidence: 48, description: 'Original sculptures and statuary — any material' },
    ],
  },
  'Other': {
    primary: { code: '9999.99', confidence: 72, description: 'Miscellaneous manufactured articles' },
    explanation: 'Without a specific category match, the AI has suggested a provisional code for miscellaneous articles. Please review your product category and re-analyze, or consult a customs broker for a precise HS classification.',
    alternates: [
      { code: '9817.00', confidence: 55, description: 'Goods with special duty treatment provisions' },
    ],
  },
}

// Market recommendations keyed by category
export const MARKET_DATA = {
  'Textiles & Garments': [
    { country: 'UAE', flag: '🇦🇪', demandScore: 94, trend: 'up', trendPct: '+18%', sectors: ['Fashion Retail', 'E-commerce', 'Ethnic Wear'], rationale: 'Large South Asian diaspora and growing appetite for ethnic wear in Gulf markets makes UAE a top-tier destination for Indian textiles.' },
    { country: 'USA', flag: '🇺🇸', demandScore: 88, trend: 'up', trendPct: '+12%', sectors: ['Department Stores', 'Boutiques', 'Online Retail'], rationale: 'Strong demand for sustainable, handcrafted textiles among American consumers; rising preference for ethical fashion.' },
    { country: 'Germany', flag: '🇩🇪', demandScore: 79, trend: 'up', trendPct: '+9%', sectors: ['Specialty Retail', 'Interior Décor'], rationale: 'German consumers value craft and sustainability; organic cotton handlooms command premium pricing in EU markets.' },
    { country: 'UK', flag: '🇬🇧', demandScore: 72, trend: 'stable', trendPct: '+3%', sectors: ['Asian Fashion', 'Online Platforms'], rationale: 'Established Indian diaspora community creates consistent demand for traditional textiles and ethnic wear.' },
  ],
  'Herbal & Organic': [
    { country: 'USA', flag: '🇺🇸', demandScore: 91, trend: 'up', trendPct: '+22%', sectors: ['Wellness Retail', 'Supplements', 'Ayurveda'], rationale: 'The US wellness market is booming; Indian herbal products are seeing record import growth driven by Ayurveda awareness.' },
    { country: 'Germany', flag: '🇩🇪', demandScore: 85, trend: 'up', trendPct: '+15%', sectors: ['Natural Pharmacy', 'Health Food'], rationale: 'Germany\'s robust natural medicine sector and strict quality standards create a lucrative market for certified organic herbs.' },
    { country: 'Japan', flag: '🇯🇵', demandScore: 78, trend: 'up', trendPct: '+11%', sectors: ['Cosmetics', 'Pharmaceutical'], rationale: 'Japanese demand for exotic botanicals in cosmetics and food supplements is a high-value, growing niche.' },
    { country: 'UK', flag: '🇬🇧', demandScore: 74, trend: 'stable', trendPct: '+6%', sectors: ['Health Retail', 'Online D2C'], rationale: 'Growing wellness culture and diaspora community make UK a reliable market for Indian herbal and Ayurvedic products.' },
  ],
  'Food Processing & Spices': [
    { country: 'USA', flag: '🇺🇸', demandScore: 93, trend: 'up', trendPct: '+19%', sectors: ['Grocery Chains', 'Indian Restaurants', 'Organic Retail'], rationale: 'Turmeric is the #1 trending superfood in the US; Indian spices enjoy broad mainstream retail penetration.' },
    { country: 'UK', flag: '🇬🇧', demandScore: 87, trend: 'up', trendPct: '+14%', sectors: ['Supermarkets', 'Asian Grocers'], rationale: 'UK\'s large South Asian population and mainstream spice adoption drive consistent high-volume demand.' },
    { country: 'Japan', flag: '🇯🇵', demandScore: 76, trend: 'up', trendPct: '+16%', sectors: ['Health Foods', 'Restaurant Supply'], rationale: 'Japan\'s growing health-food market and turmeric latte trend create strong pull for high-curcumin Indian turmeric.' },
    { country: 'UAE', flag: '🇦🇪', demandScore: 71, trend: 'stable', trendPct: '+5%', sectors: ['Hospitality', 'Retail Chains'], rationale: 'Gulf hospitality sector and Indian expatriate community maintain steady demand for quality Indian spices.' },
    { country: 'Australia', flag: '🇦🇺', demandScore: 68, trend: 'up', trendPct: '+10%', sectors: ['Health Retail', 'Food Service'], rationale: 'Australian organic food market growing rapidly; FSSAI-certified Indian spices increasingly preferred over other origins.' },
  ],
  'Engineering Components': [
    { country: 'Germany', flag: '🇩🇪', demandScore: 85, trend: 'up', trendPct: '+11%', sectors: ['Auto Manufacturing', 'Industrial OEM'], rationale: 'German industrial buyers are actively diversifying supply chains; India\'s precision engineering sector fits their quality benchmarks.' },
    { country: 'USA', flag: '🇺🇸', demandScore: 82, trend: 'up', trendPct: '+9%', sectors: ['Aerospace', 'Auto Parts'], rationale: 'US manufacturers sourcing from India under trade diversification strategies; competitive pricing with ISO-certified quality.' },
    { country: 'UAE', flag: '🇦🇪', demandScore: 74, trend: 'up', trendPct: '+14%', sectors: ['Construction', 'Oil & Gas'], rationale: 'UAE infrastructure boom and oil & gas sector drive strong demand for Indian engineering components and fasteners.' },
  ],
  'Handicrafts': [
    { country: 'USA', flag: '🇺🇸', demandScore: 90, trend: 'up', trendPct: '+20%', sectors: ['Home Décor', 'Gift Market', 'E-commerce'], rationale: 'American consumers strongly favor authentic handcrafted items with cultural provenance; platforms like Etsy and Amazon Handmade show strong sales.' },
    { country: 'Germany', flag: '🇩🇪', demandScore: 83, trend: 'up', trendPct: '+13%', sectors: ['Home Décor Retail', 'Gift Shops'], rationale: 'German appreciation for artisan craftsmanship and fair-trade products drives premium demand for Indian handicrafts.' },
    { country: 'UK', flag: '🇬🇧', demandScore: 78, trend: 'up', trendPct: '+10%', sectors: ['Lifestyle Retail', 'Interior Design'], rationale: 'UK\'s thriving home décor market and multicultural consumer base create consistent demand for Indian artisan products.' },
    { country: 'Japan', flag: '🇯🇵', demandScore: 70, trend: 'stable', trendPct: '+4%', sectors: ['Specialty Boutiques', 'Cultural Gifts'], rationale: 'Japanese consumers highly value traditional craftsmanship and cultural artifacts from other nations.' },
    { country: 'France', flag: '🇫🇷', demandScore: 65, trend: 'up', trendPct: '+8%', sectors: ['Design Boutiques', 'Export Showrooms'], rationale: 'France\'s luxury and design industry shows increasing interest in artisanal pieces from emerging markets like India.' },
  ],
  'Other': [
    { country: 'UAE', flag: '🇦🇪', demandScore: 72, trend: 'stable', trendPct: '+6%', sectors: ['General Trade', 'Retail'], rationale: 'UAE\'s position as a re-export hub makes it a good entry market for diverse Indian products.' },
    { country: 'USA', flag: '🇺🇸', demandScore: 68, trend: 'up', trendPct: '+8%', sectors: ['Online Retail', 'Specialty Stores'], rationale: 'Large market size and diverse consumer base accommodates a wide range of imported Indian goods.' },
    { country: 'UK', flag: '🇬🇧', demandScore: 62, trend: 'stable', trendPct: '+4%', sectors: ['Diaspora Markets', 'General Retail'], rationale: 'Indian diaspora and general interest in Indian products sustains consistent demand across categories.' },
  ],
}

// Multilingual catalog translations (mock)
export const CATALOG_TRANSLATIONS = {
  en: {
    label: 'English',
    flag: '🇬🇧',
    productLabel: 'Product',
    descriptionLabel: 'Description',
    originLabel: 'Origin',
    categoryLabel: 'Category',
    quantityLabel: 'Available Quantity',
    priceLabel: 'Unit Price',
    certLabel: 'Certifications',
    specsLabel: 'Specifications',
    ctaLabel: 'Request a Quote',
    tagline: 'Premium quality, ethically sourced from India',
  },
  ar: {
    label: 'العربية',
    flag: '🇦🇪',
    productLabel: 'المنتج',
    descriptionLabel: 'الوصف',
    originLabel: 'المنشأ',
    categoryLabel: 'الفئة',
    quantityLabel: 'الكمية المتاحة',
    priceLabel: 'سعر الوحدة',
    certLabel: 'الشهادات',
    specsLabel: 'المواصفات',
    ctaLabel: 'طلب عرض سعر',
    tagline: 'جودة فائقة، مصدرها الهند بشكل أخلاقي',
  },
  fr: {
    label: 'Français',
    flag: '🇫🇷',
    productLabel: 'Produit',
    descriptionLabel: 'Description',
    originLabel: 'Origine',
    categoryLabel: 'Catégorie',
    quantityLabel: 'Quantité disponible',
    priceLabel: 'Prix unitaire',
    certLabel: 'Certifications',
    specsLabel: 'Spécifications',
    ctaLabel: 'Demander un devis',
    tagline: 'Qualité premium, sourcé éthiquement en Inde',
  },
  es: {
    label: 'Español',
    flag: '🇪🇸',
    productLabel: 'Producto',
    descriptionLabel: 'Descripción',
    originLabel: 'Origen',
    categoryLabel: 'Categoría',
    quantityLabel: 'Cantidad disponible',
    priceLabel: 'Precio unitario',
    certLabel: 'Certificaciones',
    specsLabel: 'Especificaciones',
    ctaLabel: 'Solicitar cotización',
    tagline: 'Calidad premium, obtenido éticamente de India',
  },
  de: {
    label: 'Deutsch',
    flag: '🇩🇪',
    productLabel: 'Produkt',
    descriptionLabel: 'Beschreibung',
    originLabel: 'Herkunft',
    categoryLabel: 'Kategorie',
    quantityLabel: 'Verfügbare Menge',
    priceLabel: 'Stückpreis',
    certLabel: 'Zertifizierungen',
    specsLabel: 'Spezifikationen',
    ctaLabel: 'Angebot anfragen',
    tagline: 'Premium-Qualität, ethisch aus Indien bezogen',
  },
}

export const CERTS_BY_CATEGORY = {
  'Textiles & Garments': ['Handloom Mark', 'OEKO-TEX Standard 100', 'GOTS Certified'],
  'Herbal & Organic': ['APEDA Certified', 'USDA Organic', 'ISO 22000'],
  'Food Processing & Spices': ['FSSAI Licensed', 'APEDA Registered', 'Spices Board India'],
  'Engineering Components': ['ISO 9001:2015', 'BIS Certified', 'IATF 16949'],
  'Handicrafts': ['Geographical Indication (GI) Tag', 'Craftmark Certified', 'EPCH Member'],
  'Other': ['MSME Registered', 'DGFT IEC Holder'],
}

// ============================================================
// FEATURE EXPANSION DATA
// ============================================================

// ── Compliance checklist by category ──
export const COMPLIANCE_CHECKLIST = {
  'Textiles & Garments': [
    { id: 'iec',       label: 'IEC (Import Export Code)',         mandatory: true,  hint: 'Required for all exports — apply via DGFT portal' },
    { id: 'gst',       label: 'GST Registration',                mandatory: true,  hint: 'Must be registered for LUT / refund claims' },
    { id: 'handloom',  label: 'Handloom Mark Certificate',       mandatory: false, hint: 'Adds premium value; issued by Textile Commissioner' },
    { id: 'oekotex',   label: 'OEKO-TEX / GOTS Certification',  mandatory: false, hint: 'Required by EU buyers for organic/natural textiles' },
    { id: 'lut',       label: 'LUT (Letter of Undertaking)',     mandatory: true,  hint: 'File online on GST portal to export without paying IGST' },
    { id: 'rcmc',      label: 'RCMC from AEPC / TEA',            mandatory: true,  hint: 'Registration cum Membership Certificate — needed for MEIS/RoDTEP' },
  ],
  'Herbal & Organic': [
    { id: 'iec',       label: 'IEC (Import Export Code)',         mandatory: true,  hint: 'Required for all exports' },
    { id: 'gst',       label: 'GST Registration',                mandatory: true,  hint: 'Mandatory for export compliance' },
    { id: 'apeda',     label: 'APEDA Registration',              mandatory: true,  hint: 'Mandatory for all organic product exports' },
    { id: 'ayush',     label: 'AYUSH / Ministry Certification',  mandatory: true,  hint: 'Required for Ayurvedic & herbal product export' },
    { id: 'usda',      label: 'USDA Organic / EU Organic Cert',  mandatory: false, hint: 'Needed if targeting USA or EU markets' },
    { id: 'fssai',     label: 'FSSAI License',                   mandatory: true,  hint: 'Mandatory if product is ingestible / food-grade' },
  ],
  'Food Processing & Spices': [
    { id: 'iec',       label: 'IEC (Import Export Code)',         mandatory: true,  hint: 'Required for all exports' },
    { id: 'gst',       label: 'GST Registration',                mandatory: true,  hint: 'Mandatory for export compliance' },
    { id: 'fssai',     label: 'FSSAI License (Central)',         mandatory: true,  hint: 'Central FSSAI license is mandatory for all food exporters' },
    { id: 'apeda',     label: 'APEDA Registration',              mandatory: true,  hint: 'Mandatory for spice exports — apply via apeda.gov.in' },
    { id: 'spicesboard',label: 'Spices Board Registration',      mandatory: true,  hint: 'Register with Spices Board of India for quality certification' },
    { id: 'phyto',     label: 'Phytosanitary Certificate',       mandatory: false, hint: 'Required by most importing countries for food products' },
  ],
  'Engineering Components': [
    { id: 'iec',       label: 'IEC (Import Export Code)',         mandatory: true,  hint: 'Required for all exports' },
    { id: 'gst',       label: 'GST Registration',                mandatory: true,  hint: 'Mandatory for export compliance' },
    { id: 'bis',       label: 'BIS Certification',               mandatory: true,  hint: 'Bureau of Indian Standards cert for certain components' },
    { id: 'iso9001',   label: 'ISO 9001:2015',                   mandatory: false, hint: 'Strongly preferred by industrial buyers in EU/US' },
    { id: 'ce',        label: 'CE Marking (for EU)',             mandatory: false, hint: 'Required if exporting to European Union buyers' },
    { id: 'rcmc',      label: 'RCMC from EEPC India',            mandatory: true,  hint: 'Engineering Export Promotion Council registration' },
  ],
  'Handicrafts': [
    { id: 'iec',       label: 'IEC (Import Export Code)',         mandatory: true,  hint: 'Required for all exports' },
    { id: 'gst',       label: 'GST Registration',                mandatory: true,  hint: 'Mandatory for export compliance' },
    { id: 'epch',      label: 'EPCH Membership',                 mandatory: true,  hint: 'Export Promotion Council for Handicrafts — enables participation in trade fairs' },
    { id: 'gi',        label: 'GI Tag (if applicable)',          mandatory: false, hint: 'Geographical Indication tag adds significant value and authenticity' },
    { id: 'craftmark', label: 'Craftmark Certification',         mandatory: false, hint: 'Issued by All India Artisans & Craftworkers Welfare Association' },
    { id: 'lut',       label: 'LUT (Letter of Undertaking)',     mandatory: true,  hint: 'File online on GST portal to export without paying IGST' },
  ],
  'Other': [
    { id: 'iec',       label: 'IEC (Import Export Code)',         mandatory: true,  hint: 'Required for all exports' },
    { id: 'gst',       label: 'GST Registration',                mandatory: true,  hint: 'Mandatory for export compliance' },
    { id: 'lut',       label: 'LUT (Letter of Undertaking)',     mandatory: true,  hint: 'File on GST portal' },
    { id: 'rcmc',      label: 'RCMC from relevant EPC',         mandatory: false, hint: 'Register with relevant Export Promotion Council' },
  ],
}

// ── Buyer matchmaking by category ──
export const MOCK_BUYERS = {
  'Textiles & Garments': [
    { id: 'b1', company: 'Al Baraka Textile LLC',  country: 'UAE', flag: '🇦🇪', verified: true, imports: 'Ethnic wear, handloom sarees, cotton fabric', volume: '$2–5M/yr',  contact: 'procurement@albaraka.ae' },
    { id: 'b2', company: 'Silk Road Trading Co.',  country: 'USA', flag: '🇺🇸', verified: true, imports: 'Artisan textiles, sustainable fashion',        volume: '$500K–2M/yr', contact: 'buying@silkroadco.com' },
    { id: 'b3', company: 'EthnoFashion GmbH',       country: 'Germany', flag: '🇩🇪', verified: true, imports: 'Natural dye fabrics, handloom goods',    volume: '$300K–1M/yr', contact: 'import@ethnofashion.de' },
    { id: 'b4', company: 'Desi Threads Ltd.',       country: 'UK', flag: '🇬🇧', verified: false, imports: 'Indian ethnic wear, sarees, dupattas',       volume: '$200K–600K/yr', contact: 'orders@desithreads.co.uk' },
  ],
  'Herbal & Organic': [
    { id: 'b5', company: 'Pure Roots Inc.',         country: 'USA', flag: '🇺🇸', verified: true, imports: 'Ayurvedic herbs, USDA organic botanicals',    volume: '$1–3M/yr',  contact: 'sourcing@pureroots.com' },
    { id: 'b6', company: 'Naturalis GmbH',          country: 'Germany', flag: '🇩🇪', verified: true, imports: 'Certified organic herbs, extracts',      volume: '$800K–2M/yr', contact: 'import@naturalis.de' },
    { id: 'b7', company: 'Tokyo Wellness KK',       country: 'Japan', flag: '🇯🇵', verified: true, imports: 'Ashwagandha, tulsi, herbal blends',         volume: '$400K–1M/yr', contact: 'buyjp@tokyowellness.co.jp' },
    { id: 'b8', company: 'Botanica UK Ltd.',        country: 'UK', flag: '🇬🇧', verified: false, imports: 'Ayurvedic supplements, herb powders',        volume: '$200K–500K/yr', contact: 'info@botanicauk.com' },
  ],
  'Food Processing & Spices': [
    { id: 'b9',  company: 'Spice Route Imports LLC', country: 'USA', flag: '🇺🇸', verified: true, imports: 'Turmeric, pepper, cardamom, organic spices', volume: '$3–8M/yr',  contact: 'buy@spiceroute.us' },
    { id: 'b10', company: 'Oriental Flavours Ltd.',  country: 'UK', flag: '🇬🇧', verified: true, imports: 'Indian spices, masala blends, condiments',    volume: '$1–3M/yr',  contact: 'trade@orientalflavours.co.uk' },
    { id: 'b11', company: 'Yamamoto Foods Japan',    country: 'Japan', flag: '🇯🇵', verified: true, imports: 'Curcumin extracts, high-grade turmeric',    volume: '$500K–2M/yr', contact: 'import@yamamotofoods.jp' },
    { id: 'b12', company: 'Gulf Gourmet FZCO',       country: 'UAE', flag: '🇦🇪', verified: false, imports: 'Spices, ready-to-cook blends, pickles',     volume: '$600K–1.5M/yr', contact: 'orders@gulfgourmet.ae' },
  ],
  'Engineering Components': [
    { id: 'b13', company: 'BerlinMech GmbH',        country: 'Germany', flag: '🇩🇪', verified: true, imports: 'Precision parts, auto components, forgings', volume: '$5–15M/yr', contact: 'sourcing@berlinmech.de' },
    { id: 'b14', company: 'Pacific Parts Corp.',    country: 'USA', flag: '🇺🇸', verified: true, imports: 'Machined components, castings, fasteners',     volume: '$2–8M/yr',  contact: 'procurement@pacificparts.com' },
    { id: 'b15', company: 'Gulf Industrial LLC',    country: 'UAE', flag: '🇦🇪', verified: true, imports: 'Pipes, fittings, industrial hardware',         volume: '$1–4M/yr',  contact: 'buy@gulfindustrial.ae' },
  ],
  'Handicrafts': [
    { id: 'b16', company: 'Artisan World NYC',      country: 'USA', flag: '🇺🇸', verified: true, imports: 'Handmade décor, ethnic art, gifting items',   volume: '$500K–2M/yr', contact: 'buy@artisanworld.com' },
    { id: 'b17', company: 'Kultur & Kunst Berlin',  country: 'Germany', flag: '🇩🇪', verified: true, imports: 'Brass figurines, woodwork, folk art',      volume: '$300K–1M/yr', contact: 'import@kulturkunst.de' },
    { id: 'b18', company: 'Eastern Curios Ltd.',    country: 'UK', flag: '🇬🇧', verified: false, imports: 'Indian handicrafts, tribal art, home décor',  volume: '$200K–600K/yr', contact: 'orders@easterncurios.co.uk' },
    { id: 'b19', company: 'Japon Artisanat SARL',   country: 'France', flag: '🇫🇷', verified: true, imports: 'Unique artisan pieces, home accessories',  volume: '$150K–400K/yr', contact: 'achat@japonartisanat.fr' },
  ],
  'Other': [
    { id: 'b20', company: 'Global Sourcing Hub',    country: 'UAE', flag: '🇦🇪', verified: true, imports: 'Diverse Indian goods, general merchandise',   volume: '$1–5M/yr',  contact: 'source@globalhub.ae' },
    { id: 'b21', company: 'IndiaTradeUSA LLC',       country: 'USA', flag: '🇺🇸', verified: false, imports: 'Mixed Indian products, specialty goods',    volume: '$500K–2M/yr', contact: 'info@indiatradeusa.com' },
    { id: 'b22', company: 'Bharat Bazaar UK',        country: 'UK', flag: '🇬🇧', verified: false, imports: 'Indian consumer goods, food, crafts',        volume: '$200K–800K/yr', contact: 'buy@bharatbazaar.co.uk' },
  ],
}

// ── Government schemes by category ──
export const GOV_SCHEMES = {
  'Textiles & Garments': [
    { name: 'RoDTEP Scheme', body: 'CBIC / DGFT', benefit: 'Rebate of up to 4.3% on FOB value — directly offsets embedded taxes on exported textiles.', link: '#' },
    { name: 'ATUFS (Textile Upgradation)', body: 'Ministry of Textiles', benefit: 'Capital subsidy of 15–25% on machinery and equipment for handloom & power loom units.', link: '#' },
    { name: 'MEIS / TIES', body: 'DGFT', benefit: 'Market access incentives + infrastructure scheme funding for export-oriented textile SMEs.', link: '#' },
  ],
  'Herbal & Organic': [
    { name: 'RoDTEP Scheme', body: 'CBIC', benefit: 'Up to 3.5% rebate on FOB value for herbal/botanical exports, reimbursing embedded duty costs.', link: '#' },
    { name: 'National Medicinal Plants Board', body: 'AYUSH Ministry', benefit: 'Financial assistance of ₹75,000/ha for cultivation of medicinal plants for export.', link: '#' },
    { name: 'APEDA Export Incentives', body: 'APEDA', benefit: 'Market development, quality upgradation and packaging assistance up to ₹25 lakh per unit.', link: '#' },
  ],
  'Food Processing & Spices': [
    { name: 'RoDTEP Scheme', body: 'CBIC / DGFT', benefit: 'Rebate of 2.6–4.0% on FOB value for processed food/spice exports. Fully automated credits.', link: '#' },
    { name: 'APEDA — MIDH Scheme', body: 'APEDA', benefit: 'Subsidy on cold storage, pack-houses, and primary processing units up to 35% of project cost.', link: '#' },
    { name: 'Districts as Export Hubs', body: 'Commerce Ministry', benefit: 'District-level export promotion; access to subsidized testing labs and certification support.', link: '#' },
  ],
  'Engineering Components': [
    { name: 'RoDTEP Scheme', body: 'CBIC', benefit: 'Up to 1.6% rebate on FOB value for engineering goods — offsets duties on inputs and consumables.', link: '#' },
    { name: 'EEPC Export Award Scheme', body: 'EEPC India', benefit: 'Access to international trade fair subsidies and EXIM bank credit guarantee schemes.', link: '#' },
    { name: 'PLI Scheme (Auto & Engineering)', body: 'MHI', benefit: 'Production-linked incentive of 4–6% on incremental sales for eligible component manufacturers.', link: '#' },
  ],
  'Handicrafts': [
    { name: 'EPCH Market Development', body: 'EPCH', benefit: 'Up to 75% subsidy on participation in international trade fairs like Ambiente, NY Now, and more.', link: '#' },
    { name: 'Ambedkar Hastshilp Vikas Yojana', body: 'DC Handicrafts', benefit: 'Design development, training, and marketing support up to ₹2 lakh per artisan cluster.', link: '#' },
    { name: 'Districts as Export Hubs', body: 'Commerce Ministry', benefit: 'Direct support for traditional craft clusters to access global markets with reduced red tape.', link: '#' },
  ],
  'Other': [
    { name: 'RoDTEP Scheme', body: 'CBIC / DGFT', benefit: 'Rebate on embedded duties for all eligible export categories — apply via ICEGATE portal.', link: '#' },
    { name: 'MSME Export Credit Guarantee', body: 'ECGC India', benefit: 'Up to 90% cover on export credit losses — essential protection for first-time exporters.', link: '#' },
    { name: 'Districts as Export Hubs', body: 'Commerce Ministry', benefit: 'State-level support for product identification, packaging, certification, and market linkage.', link: '#' },
  ],
}

// ── Chatbot knowledge base ──
export const CHATBOT_KB = [
  {
    triggers: ['hs code', 'hs codes', 'harmonized', 'hsn', 'itc hs', 'commodity code'],
    answer: `An **HS Code** (Harmonized System Code) is a 6–8 digit number used worldwide to classify products for customs and trade. Think of it as a universal "language" that tells customs officers exactly what your product is.

**Why it matters for you:**
- Required on every export document (invoice, packing list, shipping bill)
- Wrong HS code = delays, fines, or shipment rejection
- Determines the customs duty rate your buyer pays

**Example:** Organic turmeric powder = HS 0910.30. Handwoven cotton sarees = HS 5208.52.

In India, we use the ITC-HS Code (Indian Trade Clarification based on HS), which has 8 digits. ExportPilot AI suggests the right code automatically based on your product description. ✅`,
  },
  {
    triggers: ['fob', 'cif', 'exw', 'incoterm', 'incoterms', 'shipping terms', 'freight terms'],
    answer: `**Incoterms** (International Commercial Terms) define who pays for shipping, insurance, and customs — you (seller) or your buyer.

**The 3 most common for Indian exporters:**

🚢 **FOB — Free On Board** *(most popular)*
You deliver goods to the ship at your port. After that, the buyer's risk & cost.
→ Buyer arranges & pays for international freight + insurance.

🌍 **CIF — Cost, Insurance & Freight**
You pay for shipping + insurance until goods reach the buyer's port.
→ Higher quoted price for buyer, but they have less hassle.

🏭 **EXW — Ex Works**
Buyer collects goods from your factory/warehouse. They handle everything.
→ Lowest price for you to quote, but buyer bears all costs & risk.

**Which should you use?** FOB is recommended for most Indian MSMEs starting out — it's simple and widely understood by buyers.`,
  },
  {
    triggers: ['letter of credit', 'lc', 'l/c', 'payment', 'get paid', 'safe payment', 'payment safety', 'how to get paid'],
    answer: `Getting paid safely is the #1 concern for first-time exporters. Here are the main options:

💳 **Letter of Credit (LC)** — *Safest option*
The buyer's bank guarantees payment once you submit correct shipping documents. If documents match, you WILL get paid.
→ Best for large orders with new buyers.

📋 **Documents Against Payment (D/P)**
You ship goods; your bank releases documents to buyer only after they pay.
→ Good middle ground; lower cost than LC.

💸 **Advance Payment (TT — Telegraphic Transfer)**
Buyer pays 30–50% upfront, balance before or after shipment.
→ Ideal for small orders or trusted buyers.

🛡️ **ECGC Export Credit Insurance**
Government of India's export credit insurer — covers up to 90% of your payment risk.
→ Highly recommended for all exporters!

**Tip:** For first orders, always ask for 30–50% advance + LC for balance. Never ship 100% on credit to a new buyer.`,
  },
  {
    triggers: ['document', 'documents', 'what documents', 'paperwork', 'invoice', 'packing list', 'certificate of origin', 'shipping bill'],
    answer: `For a standard Indian export shipment, you need these documents:

📄 **Mandatory Documents:**
1. **Commercial Invoice** — Details of goods, price, buyer/seller info
2. **Packing List** — What's in each box, weights & dimensions
3. **Certificate of Origin** — Proof goods are made in India (required for duty benefits)
4. **Shipping Bill** — Filed on ICEGATE portal; customs clearance document
5. **Bill of Lading / Airway Bill** — Transport document issued by shipping line

✅ **Often Required:**
6. **FSSAI / Phytosanitary Certificate** — For food/agri products
7. **Inspection Certificate** — Some buyers require pre-shipment inspection
8. **GR Form** — RBI declaration for foreign exchange

💡 ExportPilot AI auto-generates Commercial Invoice, Packing List, and Certificate of Origin from your product data — covering 3 of the 5 mandatory documents!`,
  },
  {
    triggers: ['market', 'which country', 'best market', 'where to sell', 'export market', 'target market'],
    answer: `Choosing the right market depends on your product. Here's a quick guide:

🧵 **Textiles / Handlooms** → UAE, USA, Germany (strong ethnic wear + sustainability demand)
🌿 **Spices / Food** → USA, UK, Japan, UAE (large diaspora + health food trend)
🏺 **Handicrafts** → USA, Germany, UK, France (premium for authentic artisan goods)
🌱 **Herbal / Organic** → USA, Germany, Japan (booming wellness market)
⚙️ **Engineering** → Germany, USA, UAE (industrial supply chain diversification)

**How ExportPilot AI helps:**
Our AI recommends top markets with demand scores, growth trends, and key buyer sectors specific to your product category. Check the Market Recommendation step in your wizard!

**Quick tip:** Start with UAE or UK — they have large Indian diaspora communities that are familiar with Indian products, making your first sale easier.`,
  },
  {
    triggers: ['rodtep', 'scheme', 'government scheme', 'subsidy', 'incentive', 'meis', 'benefit', 'drawback'],
    answer: `India has several government schemes to support exporters — here are the key ones:

🏛️ **RoDTEP** (Remission of Duties & Taxes on Exported Products)
Rebate of 1–4.3% on FOB value. Replaces MEIS. Automatic credits via ICEGATE.

🏛️ **ECGC** (Export Credit Guarantee Corporation)
Insures up to 90% of your export payment risk. Monthly premium, very affordable for MSMEs.

🏛️ **APEDA Schemes**
Financial assistance for packaging, quality certification, and market development for agri/food exporters.

🏛️ **Districts as Export Hubs**
State + district-level support: subsidized testing, certification, and market linkage for local producers.

🏛️ **EEPC / EPCH Schemes**
Subsidized participation in international trade fairs — up to 75% of costs covered!

💡 ExportPilot AI shows you relevant schemes based on your product category on the Export Ready page. Always check the "Schemes" card!`,
  },
  {
    triggers: ['customs duty', 'duty', 'tariff', 'import duty', 'landed cost', 'cost calculation'],
    answer: `**Landed Cost** = what it actually costs your buyer after all charges. It's higher than your FOB price.

Here's a typical breakdown:

| Component | Typical Range |
|---|---|
| Product Value (FOB) | Your quoted price |
| International Freight | 8–15% of FOB |
| Insurance | 0.5–1% of CIF value |
| Import Customs Duty | Varies by country & HS code (0–25%) |
| Port Handling / Clearance | 1–3% |
| **Total Landed Cost** | ~115–140% of FOB |

**ExportPilot's Cost Calculator** (on the Export Ready page) lets you enter your price, quantity, and destination country to see an estimated landed cost breakdown for FOB / CIF / EXW terms.

⚠️ *These are estimates — always get an actual freight quote from a forwarder before finalizing your price.*`,
  },
]

export const CHATBOT_SUGGESTIONS = [
  "What's an HS code?",
  "Explain FOB vs CIF vs EXW",
  "What documents do I need?",
  "How do I get paid safely?",
]

// ── Freight & duty rate mock data for calculator ──
export const FREIGHT_RATES = {
  'UAE':       { freight: 0.08, duty: 0.05 },
  'USA':       { freight: 0.12, duty: 0.08 },
  'Germany':   { freight: 0.11, duty: 0.07 },
  'UK':        { freight: 0.10, duty: 0.06 },
  'Japan':     { freight: 0.13, duty: 0.09 },
  'Australia': { freight: 0.14, duty: 0.07 },
  'France':    { freight: 0.11, duty: 0.075 },
  'Canada':    { freight: 0.12, duty: 0.065 },
  'Singapore': { freight: 0.09, duty: 0.0  },
  'Other':     { freight: 0.12, duty: 0.08 },
}

// ── Mock notifications ──
export const INITIAL_NOTIFICATIONS = [
  { id: 'n1', text: 'Your Certificate of Origin was approved ✅', time: '2 min ago',  read: false, type: 'success' },
  { id: 'n2', text: 'New buyer match found in UAE 🇦🇪',           time: '1 hr ago',  read: false, type: 'match'   },
  { id: 'n3', text: 'HS Code review complete for Turmeric',      time: '3 hrs ago', read: false, type: 'info'    },
  { id: 'n4', text: 'RoDTEP credit of ₹4,200 processed',         time: '1 day ago', read: true,  type: 'success' },
  { id: 'n5', text: 'Organic Turmeric reached 74% readiness',    time: '1 day ago', read: true,  type: 'info'    },
  { id: 'n6', text: 'Market report updated for Spices (2025)',   time: '2 days ago',read: true,  type: 'info'    },
]

// ── Voice transcription mock texts by category ──
export const VOICE_TRANSCRIPTIONS = {
  'Textiles & Garments': {
    text: 'Traditional handwoven Kanchipuram silk sarees made using pure mulberry silk threads with zari border work. Each saree takes 4–6 days to weave on a traditional loom. Available in 50+ colours with custom design options. 100% authentic, certified by Silk Mark India.',
    lang: 'Tamil',
  },
  'Food Processing & Spices': {
    text: 'Organic turmeric powder from small-holder farms in Wayanad, Kerala. Curcumin content above 5%. Grown without pesticides, sun-dried and cold-ground. APEDA registered, FSSAI licensed. Available in 1 kg, 5 kg, and 25 kg food-grade packing.',
    lang: 'Malayalam',
  },
  'Herbal & Organic': {
    text: 'Certified organic ashwagandha root powder from Madhya Pradesh. KSM-66 certified extract with minimum 5% withanolides. Processed in ISO 22000 facility. Suitable for dietary supplements, nutraceuticals, and herbal formulations for global markets.',
    lang: 'Hindi',
  },
  'Handicrafts': {
    text: 'Handcrafted Dhokra brass figurines using traditional lost-wax casting technique practised for 4,000 years. Each piece is one-of-a-kind, made by artisans in Bastar, Chhattisgarh. Registered under GI Tag. Available as standalone pieces or curated gift sets.',
    lang: 'Hindi',
  },
  'Engineering Components': {
    text: 'Precision CNC-machined stainless steel components for automotive and industrial applications. Manufactured to ISO 9001:2015 standards. Tolerances up to ±0.01mm. Material grades available: SS304, SS316, MS, Aluminium 6061. MOQ: 500 pieces per SKU.',
    lang: 'Gujarati',
  },
  'Other': {
    text: 'High-quality Indian manufactured product with excellent craftsmanship and competitive pricing. Suitable for export to international markets. Complies with relevant quality and safety standards. Available in bulk quantities with flexible packaging options.',
    lang: 'Hindi',
  },
}
