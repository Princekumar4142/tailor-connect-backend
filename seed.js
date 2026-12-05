require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Tailor = require('./models/Tailor');
const Review = require('./models/Review');
const Order = require('./models/Order');
const Fabric = require('./models/Fabric');
const MeasurementProfile = require('./models/MeasurementProfile');

const run = async () => {
  await connectDB();

  console.log('Clearing existing demo data...');
  await User.deleteMany({});
  await Tailor.deleteMany({});
  await Review.deleteMany({});
  await Order.deleteMany({});
  await Fabric.deleteMany({});
  await MeasurementProfile.deleteMany({});

  console.log('Creating demo customer & platform admin...');
  await User.create({
    name: 'Platform Admin',
    email: 'admin@demo.com',
    password: 'password123',
    role: 'admin',
    phone: '6201670460',
    address: { street: 'TailorConnect HQ', city: 'Patna', state: 'Bihar', pincode: '800001' },
  });

  const customer = await User.create({
    name: 'Riya Sharma',
    email: 'customer@demo.com',
    password: 'password123',
    role: 'customer',
    phone: '9820144001',
    address: { street: '42 MG Road, Boring Canal', city: 'Patna', state: 'Bihar', pincode: '800001' },
  });

  // Create saved measurement profile for customer
  await MeasurementProfile.create({
    user: customer._id,
    label: 'Festive & Ethnic Fit',
    recipientName: 'Riya Sharma',
    unit: 'inches',
    chest: 36,
    waist: 28,
    hip: 39,
    shoulder: 14.5,
    sleeveLength: 21,
    inseam: 38,
    neck: 13.5,
    height: 64,
    bicep: 11.5,
    wrist: 6.5,
    thigh: 22,
    notes: 'Slightly relaxed at waist, prefer 0.5 inch extra room for movement',
    isDefault: true,
  });

  await MeasurementProfile.create({
    user: customer._id,
    label: 'Western Formal Trouser & Shirt',
    recipientName: 'Riya Sharma',
    unit: 'inches',
    chest: 35.5,
    waist: 27.5,
    hip: 38.5,
    shoulder: 14.5,
    sleeveLength: 23,
    inseam: 37,
    neck: 13.5,
    height: 64,
    isDefault: false,
  });

  console.log('Seeding Fabrics catalog...');
  const fabrics = await Fabric.create([
    {
      name: 'Bhagalpuri Pure Tussar Silk',
      category: 'Silk',
      origin: 'Bhagalpur, Bihar',
      pricePerMeter: 850,
      widthInches: 44,
      gsm: 130,
      weave: 'Handloom Textured Weave',
      colors: [
        { name: 'Royal Raw Honey', hex: '#D4AF37' },
        { name: 'Forest Jade', hex: '#2D5A43' },
        { name: 'Deep Crimson', hex: '#8B1E2B' },
      ],
      suitableGarments: ['Kurta', 'Saree Blouse', 'Nehru Jacket', 'Anarkali'],
      description: 'World-renowned Bhagalpuri silk known for its natural dull gold sheen, breathable organic texture, and rich artisanal heritage.',
      imageUrl: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=600&auto=format&fit=crop&q=80',
      stockMeters: 140,
    },
    {
      name: 'Italian 120s Superfine Merino Wool Blend',
      category: 'Wool',
      origin: 'Biella / Mumbai Mills',
      pricePerMeter: 1450,
      widthInches: 58,
      gsm: 240,
      weave: 'Twill Suiting Weave',
      colors: [
        { name: 'Midnight Navy', hex: '#1B2A4A' },
        { name: 'Charcoal Slate', hex: '#374151' },
        { name: 'Classic Black', hex: '#111827' },
      ],
      suitableGarments: ['Suit', 'Blazer', 'Formal Trouser', 'Bandhgala'],
      description: 'High twist count yarn that naturally resists wrinkles while draping immaculately over shoulders and lapels.',
      imageUrl: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&auto=format&fit=crop&q=80',
      stockMeters: 90,
    },
    {
      name: 'Egyptian Giza Long-Staple Cotton',
      category: 'Cotton',
      origin: 'Imported / Gujarat Finished',
      pricePerMeter: 480,
      widthInches: 58,
      gsm: 135,
      weave: 'Royal Oxford',
      colors: [
        { name: 'Sky Blue', hex: '#A5C4D4' },
        { name: 'Crisp Chalk White', hex: '#FAF9F6' },
        { name: 'Blush Pink', hex: '#F2D7D9' },
      ],
      suitableGarments: ['Shirt', 'Kurta Pajama', 'Casual Trouser'],
      description: 'Ultra-soft hand feel with natural lustre that stays crisp and lint-free through dozens of launderings.',
      imageUrl: 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=600&auto=format&fit=crop&q=80',
      stockMeters: 220,
    },
    {
      name: 'Irish Pure Pre-Washed Linen',
      category: 'Linen',
      origin: 'European Flax / India',
      pricePerMeter: 720,
      widthInches: 58,
      gsm: 185,
      weave: 'Natural Slub Plain Weave',
      colors: [
        { name: 'Oatmeal Natural', hex: '#DED1BD' },
        { name: 'Olive Sage', hex: '#637156' },
        { name: 'Terracotta Rust', hex: '#BA533C' },
      ],
      suitableGarments: ['Shirt', 'Casual Blazer', 'Summer Kurta', 'Safari Suit'],
      description: 'Remarkably airy 100% flax linen with subtle artisanal slub texture, ideal for humid summer elegance.',
      imageUrl: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=600&auto=format&fit=crop&q=80',
      stockMeters: 110,
    },
    {
      name: 'Banarasi Heritage Zari Brocade',
      category: 'Brocade',
      origin: 'Varanasi',
      pricePerMeter: 1200,
      widthInches: 44,
      gsm: 210,
      weave: 'Jacquard Zari Weave',
      colors: [
        { name: 'Emerald & Antique Gold', hex: '#134E4A' },
        { name: 'Ruby Wine', hex: '#7F1D1D' },
      ],
      suitableGarments: ['Sherwani', 'Saree Blouse', 'Lehenga', 'Indo-Western Jacket'],
      description: 'Intricately hand-woven metallic zari work for wedding ceremonies, royal bandhgalas, and festive bridal ensembles.',
      imageUrl: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&auto=format&fit=crop&q=80',
      stockMeters: 65,
    },
  ]);

  console.log('Creating demo tailors mapped to Pitch Deck...');
  const tailorSeeds = [
    {
      name: 'Ramesh Kumar',
      email: 'ramesh@demo.com',
      city: 'Bhagalpur',
      state: 'Bihar',
      workshopAddress: 'Shop #14, Sujaganj Market, Bhagalpur',
      summary: 'Master Tailor with 14 years of pedigree specializing in bespoke men\'s suits, hand-interlined sherwanis, and safari suits.',
      services: ['Custom Stitching', 'Suits & Blazers', 'Wedding Wear', 'Alterations', 'Home Measurements'],
      specialties: ['Suits', 'Sherwanis', 'Blazers', 'Formal Trousers'],
      experienceYears: 14,
      rating: 4.8,
      ratingCount: 42,
      pricing: {
        customStitchingStartsAt: 650,
        alterationsStartAt: 120,
        consultationFee: 0,
      },
      turnaroundDays: 4,
      skills: ['Hand Canvas Interlining', 'Sleeve Head Shaping', 'Pick Stitching', 'Pattern Drafting'],
      education: [
        { title: 'Diploma in Garment Construction', institution: 'Patna Polytechnic', year: 2009 },
        { title: 'Apprenticeship in Bespoke Suiting', institution: 'Raymond Tailoring Center', year: 2011 },
      ],
      equipment: [
        'Juki DDL-8700 Industrial High-Speed Lockstitch',
        'Singer Heavy Duty 4432',
        'Eastman Round Knife Fabric Cutting Machine',
        'SilverStar Industrial Gravity Feed Steam Iron',
      ],
      certifications: [
        { title: 'Master Craftsman of Eastern Region', issuedBy: 'Textile Artisans Guild', year: 2021 },
        { title: 'Certified Bespoke Cutter', issuedBy: 'Raymond Tailor Excellence', year: 2018 },
      ],
      portfolio: [
        {
          title: '3-Piece Navy Twill Wedding Suit',
          category: 'Suits & Blazers',
          imageUrl: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&auto=format&fit=crop&q=80',
          description: 'Hand-basted chest canvas with notch lapel, double vents, and horn buttons.',
        },
        {
          title: 'Raw Silk Embroidered Bandhgala',
          category: 'Wedding Wear',
          imageUrl: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=600&auto=format&fit=crop&q=80',
          description: 'Custom fitted mandarin collar with antique brass buttons.',
        },
      ],
    },
    {
      name: 'Anjali Verma',
      email: 'anjali@demo.com',
      city: 'Patna',
      state: 'Bihar',
      workshopAddress: 'Atelier #3, Boring Road, Near Pantaloons, Patna',
      summary: 'Award-winning bridal and ethnic couture specialist. Expert in designer blouses, lehengas, anarkalis, and perfect-fit saree draping.',
      services: ['Custom Stitching', 'Women Clothing', 'Wedding Wear', 'Alterations', 'Home Measurements'],
      specialties: ['Sarees', 'Blouses', 'Lehengas', 'Anarkali Suits'],
      experienceYears: 9,
      rating: 4.9,
      ratingCount: 68,
      pricing: {
        customStitchingStartsAt: 750,
        alterationsStartAt: 150,
        consultationFee: 0,
      },
      turnaroundDays: 3,
      skills: ['Zardozi Hand Embroidery', 'Princess Cut Blouse Framing', 'Padded Bodice Construction', 'Flared Kalidar Cutting'],
      education: [
        { title: 'Bachelor of Design (Fashion)', institution: 'NIFT Patna', year: 2015 },
      ],
      equipment: [
        'Brother Innov-is NV180 Embroidery & Stitching Unit',
        'Juki MO-6814S 4-Thread Overlock Industrial Machine',
        'Steam Press Station 3kW',
      ],
      certifications: [
        { title: 'Best Ethnic Couturier Patna', issuedBy: 'Bihar Fashion & Artisan Forum', year: 2023 },
      ],
      portfolio: [
        {
          title: 'Deep Maroon Velvet Bridal Blouse',
          category: 'Women Clothing',
          imageUrl: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&auto=format&fit=crop&q=80',
          description: 'Intricate dabka and zardozi threadwork with sweetheart neckline.',
        },
        {
          title: 'Layered Chiffon & Silk Anarkali Suit',
          category: 'Wedding Wear',
          imageUrl: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=600&auto=format&fit=crop&q=80',
          description: '24-kali flared gown with customized gota patti borders.',
        },
      ],
    },
    {
      name: 'Suresh Textiles & Uniforms',
      email: 'suresh@demo.com',
      city: 'Bhagalpur',
      state: 'Bihar',
      workshopAddress: 'Industrial Area Phase 2, Barari, Bhagalpur',
      summary: 'Corporate orders and bulk uniform manufacturing hub. Direct mill fabric sourcing, school uniforms, and industrial team workwear.',
      services: ['Corporate Orders', 'Fabric Sourcing', 'Custom Stitching', 'Alterations'],
      specialties: ['Uniforms', 'Formalwear', 'Blazers', 'Workwear'],
      experienceYears: 16,
      rating: 4.6,
      ratingCount: 38,
      pricing: {
        customStitchingStartsAt: 450,
        alterationsStartAt: 90,
        consultationFee: 0,
      },
      turnaroundDays: 5,
      skills: ['Bulk Cutting & Production Line', 'Digitized Size Grading', 'Heavy Duty Seam Reinforcement'],
      education: [
        { title: 'B.Sc. Textile Technology', institution: 'Government Silk Institute Bhagalpur', year: 2006 },
      ],
      equipment: [
        'Optitex 2D/3D CAD Pattern System',
        '10x Jack Industrial Automatic Lockstitch Stations',
        'Heavy-Duty 5-Thread Sergers',
        'Automatic Buttonholing & Bartack Machines',
      ],
      certifications: [
        { title: 'ISO 9001:2015 Apparel Manufacturing Quality', issuedBy: 'Bureau of Indian Standards', year: 2020 },
      ],
      portfolio: [
        {
          title: 'Executive Corporate Blazer Series',
          category: 'Corporate Orders',
          imageUrl: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&auto=format&fit=crop&q=80',
          description: 'Wrinkle-resistant poly-viscose blend blazers with embroidered company insignia.',
        },
      ],
    },
    {
      name: 'Mahesh Fitcraft Atelier',
      email: 'mahesh@demo.com',
      city: 'Ranchi',
      state: 'Jharkhand',
      workshopAddress: 'Main Road, Opposite GEL Church Complex, Ranchi',
      summary: 'Specialist in precision bespoke trousers, smart casual jackets, and rapid alteration solutions. Famous for 24-hour express alterations.',
      services: ['Custom Stitching', 'Alterations', 'Suits & Blazers', 'Home Measurements'],
      specialties: ['Trousers', 'Alterations', 'Shirts', 'Safari Suits'],
      experienceYears: 11,
      rating: 4.7,
      ratingCount: 29,
      pricing: {
        customStitchingStartsAt: 500,
        alterationsStartAt: 100,
        consultationFee: 0,
      },
      turnaroundDays: 2,
      skills: ['Precision Inseam Tapering', 'Waist Alterations', 'Collar Re-turning', 'Invisible Mending'],
      education: [
        { title: 'Advanced Pattern Cutting', institution: 'National Tailoring Academy', year: 2012 },
      ],
      equipment: ['Juki Lockstitch', 'Singer Blind Hemmer', 'Reliable Velocity Iron'],
      certifications: [
        { title: 'Certified Alteration Specialist', issuedBy: 'Jharkhand Artisans Collective', year: 2021 },
      ],
      portfolio: [],
    },
  ];

  const createdTailors = [];
  for (const t of tailorSeeds) {
    const user = await User.create({
      name: t.name,
      email: t.email,
      password: 'password123',
      role: 'tailor',
      phone: '98765' + Math.floor(10000 + Math.random() * 89999),
      address: { street: t.workshopAddress, city: t.city, state: t.state, pincode: '812001' },
    });

    const tailor = await Tailor.create({
      user: user._id,
      professionalSummary: t.summary,
      servicesOffered: t.services,
      specialties: t.specialties,
      skills: t.skills,
      education: t.education,
      equipment: t.equipment,
      certifications: t.certifications,
      experienceYears: t.experienceYears,
      pricing: t.pricing,
      turnaroundDays: t.turnaroundDays,
      atHomeVisitAvailable: true,
      operatingHours: '9:30 AM - 8:30 PM (Mon-Sat)',
      workshopAddress: t.workshopAddress,
      location: { city: t.city, state: t.state, pincode: '812001' },
      portfolio: t.portfolio,
      portfolioImages: t.portfolio.map((p) => p.imageUrl),
      ratingAverage: t.rating,
      ratingCount: t.ratingCount,
      isVerified: true,
      isAvailable: true,
    });

    createdTailors.push(tailor);
  }

  console.log('Seeding Sample Reviews...');
  await Review.create([
    {
      tailor: createdTailors[0]._id,
      customer: customer._id,
      rating: 5,
      comment: 'Ramesh ji made my wedding sherwani and suit. The hand canvas interlining made it feel like Savile Row bespoke fitting right here in Bhagalpur!',
    },
    {
      tailor: createdTailors[1]._id,
      customer: customer._id,
      rating: 5,
      comment: 'Anjali did magic on my lehenga blouse! Perfect princess-cut fit on the first try without needing any alterations.',
    },
    {
      tailor: createdTailors[2]._id,
      customer: customer._id,
      rating: 4.5,
      comment: 'Delivered 80 sets of hotel staff uniforms right on schedule. Consistent stitching and great fabric choice.',
    },
  ]);

  console.log('Seeding Sample Orders with full status and features...');
  // Order 1: Delivered custom suit with Virtual Try-On configuration
  const order1 = await Order.create({
    customer: customer._id,
    tailor: createdTailors[0]._id,
    orderType: 'Custom Order',
    garmentType: 'Two-Piece Formal Suit',
    description: 'Bespoke navy wool suit for cousin wedding. Peak lapel, double vent, horn buttons.',
    measurements: {
      chest: 38,
      waist: 32,
      hip: 40,
      shoulder: 17.5,
      sleeveLength: 25,
      inseam: 31,
      neck: 15.5,
      height: 69,
      notes: 'Slightly tapered trouser cuff',
    },
    requestHomeMeasurement: false,
    fabricProvidedByCustomer: false,
    fabricSourcingRequested: true,
    fabricRef: fabrics[1]._id,
    fabricMeters: 3.5,
    fabricDetails: 'Italian 120s Superfine Merino Wool Blend (Midnight Navy)',
    customizerConfig: {
      garmentSilhouette: 'Two-Piece Suit',
      fabricColor: '#1B2A4A',
      fabricPattern: 'Solid Wool Twill',
      collarStyle: 'Peak Lapel',
      lapelStyle: 'Peak',
      cuffStyle: '4-Button Functional Surgeon Cuff',
      buttonType: 'Matte Horn',
      pocketStyle: 'Flap Pockets with Ticket Pocket',
      customMonogram: 'RS',
    },
    price: 3200,
    pricingBreakdown: {
      stitching: 2200,
      fabric: 750,
      alteration: 0,
      homeVisit: 0,
      platformCommission15Pct: 480,
      tax: 160,
      total: 3200,
    },
    status: 'Delivered',
    progressLog: [
      { status: 'Pending', note: 'Order placed by customer via ThreadCraft' },
      { status: 'Accepted', note: 'Accepted by Master Ramesh Kumar' },
      { status: 'In Progress', note: 'Fabric cut and hand-canvassed' },
      { status: 'Ready', note: 'Suit finished, final steam press completed' },
      { status: 'Delivered', note: 'Delivered to customer doorstep in protective garment bag' },
    ],
  });

  // Order 2: In-Progress Designer Blouse with At-Home Measurement
  await Order.create({
    customer: customer._id,
    tailor: createdTailors[1]._id,
    orderType: 'Custom Order',
    garmentType: 'Designer Saree Blouse',
    description: 'Princess-cut padded bridal blouse with sweetheart neckline and latkan ties.',
    measurements: {
      chest: 36,
      waist: 28,
      shoulder: 14.5,
      sleeveLength: 11,
      neck: 8,
      notes: 'Deep back with dori ties',
    },
    requestHomeMeasurement: true,
    fabricProvidedByCustomer: false,
    fabricSourcingRequested: true,
    fabricRef: fabrics[0]._id,
    fabricMeters: 1.0,
    fabricDetails: 'Bhagalpuri Pure Tussar Silk (Deep Crimson)',
    customizerConfig: {
      garmentSilhouette: 'Designer Blouse',
      fabricColor: '#8B1E2B',
      fabricPattern: 'Raw Silk',
      collarStyle: 'Sweetheart Neck',
      cuffStyle: 'Elbow Length',
      buttonType: 'Concealed Hooks',
      pocketStyle: 'None',
    },
    price: 1450,
    pricingBreakdown: {
      stitching: 850,
      fabric: 400,
      alteration: 0,
      homeVisit: 199,
      platformCommission15Pct: 217,
      tax: 72,
      total: 1450,
    },
    status: 'In Progress',
    progressLog: [
      { status: 'Pending', note: 'Order placed' },
      { status: 'Accepted', note: 'Anjali Verma confirmed order' },
      { status: 'In Progress', note: 'Measurements taken at home & zardozi work started' },
    ],
  });

  // Order 3: Alteration Service order
  await Order.create({
    customer: customer._id,
    tailor: createdTailors[3]._id,
    orderType: 'Alteration',
    garmentType: 'Trousers & Jeans Alteration',
    description: 'Tapering of 2 formal trousers and waist tightening of 1 denim.',
    alterationItems: [
      { garment: 'Raymond Wool Trouser', alterationType: 'Leg Tapering', charge: 140, notes: 'Reduce leg opening to 14 inches' },
      { garment: 'Levi\'s 511 Denim', alterationType: 'Waist Take-in', charge: 160, notes: 'Take in by 1.5 inches' },
    ],
    requestHomeMeasurement: false,
    fabricProvidedByCustomer: true,
    price: 350,
    pricingBreakdown: {
      stitching: 0,
      fabric: 0,
      alteration: 300,
      homeVisit: 0,
      platformCommission15Pct: 45,
      tax: 15,
      total: 350,
    },
    status: 'Accepted',
    progressLog: [
      { status: 'Pending', note: 'Pickup requested from Boring Canal road' },
      { status: 'Accepted', note: 'Accepted by Mahesh Fitcraft — courier assigned' },
    ],
  });

  console.log('Seed completed successfully!');
  console.log('--------------------------------------------------');
  console.log('Customer Login: customer@demo.com / password123');
  console.log('Tailor 1 (Suits): ramesh@demo.com / password123');
  console.log('Tailor 2 (Women/Ethnic): anjali@demo.com / password123');
  console.log('Tailor 3 (Uniforms/Bulk): suresh@demo.com / password123');
  console.log('Tailor 4 (Alterations): mahesh@demo.com / password123');
  console.log('--------------------------------------------------');

  await mongoose.disconnect();
  process.exit(0);
};

run().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
