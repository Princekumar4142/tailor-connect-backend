const User = require('../models/User');
const Tailor = require('../models/Tailor');
const Review = require('../models/Review');

const DEMO_TAILOR_SEEDS = [
  {
    name: 'Ramesh Kumar Bespoke',
    email: 'ramesh@demo.com',
    phone: '9876513130',
    city: 'Patna',
    state: 'Bihar',
    area: 'Boring Road',
    pincode: '800001',
    lat: 25.6122,
    lng: 85.1185,
    workshopAddress: 'Shop #14, Alankar Plaza, Boring Road, Patna',
    summary:
      'Master bespoke cutter with 14+ years specializing in canvassed 3-piece suits, Italian linen blazers, and hand-finished wedding sherwanis.',
    services: ['Custom Stitching', 'Suits & Blazers', 'Wedding Wear', 'Alterations', 'Home Measurements'],
    specialties: ['Suits', 'Sherwanis', 'Blazers', 'Formal Trousers'],
    experienceYears: 14,
    completedOrdersCount: 410,
    rating: 4.9,
    ratingCount: 54,
    pricing: { customStitchingStartsAt: 650, alterationsStartAt: 120, consultationFee: 0, fabricSourcingAvailable: true },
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
        title: '3-Piece Burgundy Merino Wedding Suit',
        category: 'Suits & Blazers',
        imageUrl: '/images/catalog/suit.jpg',
        description: 'Full floating chest canvas, notch lapel, functional surgeon cuffs, and horn buttons stitched in 4 days.',
      },
      {
        title: 'Velvet Maroon Groom Sherwani',
        category: 'Wedding Wear',
        imageUrl: '/images/catalog/sherwani.jpg',
        description: 'Hand-embroidered stand collar with silk churidar and zero-pull shoulder fit.',
      },
      {
        title: 'Champagne Gold Silk Nehru Bandi',
        category: 'Wedding Wear',
        imageUrl: '/images/catalog/bandi.jpg',
        description: 'Structured 5-button silk jacquard waistcoat over pure cotton kurta.',
      },
      {
        title: 'Slim Tapered Formal Trouser',
        category: 'Alterations',
        imageUrl: '/images/catalog/pant.jpg',
        description: 'Double-pleated formal wool trouser calibrated with zero-bunch ankle hem.',
      },
    ],
    sampleReview: 'Ramesh ji stitched my 3-piece reception suit with zero shoulder creasing. Home measurement visit was punctual.',
  },
  {
    name: 'Anjali Verma Couture',
    email: 'anjali@demo.com',
    phone: '9876580668',
    city: 'Patna',
    state: 'Bihar',
    area: 'Kankarbagh Main Road',
    pincode: '800020',
    lat: 25.5994,
    lng: 85.1588,
    workshopAddress: 'Atelier #3, Opposite Shivaji Park, Kankarbagh, Patna',
    summary:
      'Bridal and ethnic couture studio expert in zardozi saree blouses, panelled bridal lehengas, anarkali gowns, and zero-gap bust contouring.',
    services: ['Custom Stitching', 'Women Clothing', 'Wedding Wear', 'Alterations', 'Home Measurements'],
    specialties: ['Saree Blouses', 'Lehengas', 'Anarkali Suits', 'Kurtis'],
    experienceYears: 9,
    completedOrdersCount: 520,
    rating: 4.9,
    ratingCount: 82,
    pricing: { customStitchingStartsAt: 750, alterationsStartAt: 150, consultationFee: 0, fabricSourcingAvailable: true },
    turnaroundDays: 3,
    skills: ['Zardozi Hand Embroidery', 'Princess Cut Blouse Framing', 'Padded Bodice Construction', '24-Kali Flared Cutting'],
    education: [{ title: 'Bachelor of Design (Fashion)', institution: 'NIFT Patna', year: 2015 }],
    equipment: [
      'Brother Innov-is NV180 Embroidery & Stitching Unit',
      'Juki MO-6814S 4-Thread Overlock Machine',
      'Steam Press Station 3kW',
    ],
    certifications: [{ title: 'Best Ethnic Couturier Patna', issuedBy: 'Bihar Fashion & Artisan Forum', year: 2023 }],
    portfolio: [
      {
        title: 'Bridal Zardozi Princess-Cut Blouse',
        category: 'Women Clothing',
        imageUrl: '/images/catalog/blouse.jpg',
        description: 'Intricate antique gold zardozi border with deep sweetheart neckline and breathable cotton lining.',
      },
      {
        title: 'Magenta Rose 20-Kali Bridal Lehenga',
        category: 'Wedding Wear',
        imageUrl: '/images/catalog/lehenga.jpg',
        description: 'Custom waist grading with balanced double can-can skirt flare and matching embroidered choli.',
      },
      {
        title: 'Ivory & Olive Festive Salwar Set',
        category: 'Women Clothing',
        imageUrl: '/images/catalog/salwar.jpg',
        description: 'Custom palazzo cut with organza dupatta scalloping and concealed pocket.',
      },
      {
        title: 'Royal Plum Evening Cape Gown',
        category: 'Women Clothing',
        imageUrl: '/images/catalog/dress.jpg',
        description: 'Floor-grazing pleated silk dress calibrated to customer heel height.',
      },
    ],
    sampleReview: 'Anjali delivered my bridal lehenga and 3 saree blouses ahead of sangeet—zero alteration needed!',
  },
  {
    name: 'Vikram Khanna Atelier',
    email: 'vikram.atelier@demo.com',
    phone: '9811420901',
    city: 'New Delhi',
    state: 'Delhi',
    area: 'Connaught Place',
    pincode: '110001',
    lat: 28.6315,
    lng: 77.2167,
    workshopAddress: 'Block M-24, Middle Circle, Connaught Place, New Delhi',
    summary:
      'Savile-trained master pattern maker crafting crisp Giza cotton shirts, resort linen outfits, and sharp midnight navy bandhgala jackets.',
    services: ['Custom Stitching', 'Suits & Blazers', 'Wedding Wear', 'Fabric Sourcing', 'Home Measurements'],
    specialties: ['Designer Suits', 'Shirts', 'Bandhgala', 'Resort Linen'],
    experienceYears: 15,
    completedOrdersCount: 380,
    rating: 4.8,
    ratingCount: 61,
    pricing: { customStitchingStartsAt: 850, alterationsStartAt: 180, consultationFee: 0, fabricSourcingAvailable: true },
    turnaroundDays: 3,
    skills: ['Peak Lapel Roll Control', 'Split Yoke Shirt Cutting', 'Mother-of-Pearl Shank Stitching'],
    education: [{ title: 'Master Tailoring & Pattern Grading', institution: 'Pearl Academy New Delhi', year: 2010 }],
    equipment: ['Juki LK-1900 Automatic Buttonhole & Bartack', 'Industrial Sleeve Buck Vacuum Table'],
    certifications: [{ title: 'Master Menswear Cutter Award', issuedBy: 'Delhi Sartorial Society', year: 2022 }],
    portfolio: [
      {
        title: 'Midnight Navy Bandhgala Designer Suit',
        category: 'Suits & Blazers',
        imageUrl: '/images/hero-couple.jpg',
        description: 'Structured high mandarin collar paired with matching handloom silk saree blouse ensemble.',
      },
      {
        title: 'Egyptian Giza White Resort Shirt',
        category: 'Custom Stitching',
        imageUrl: '/images/catalog/shirt.jpg',
        description: 'Split-yoke construction with cutaway spread collar and crisp French seams.',
      },
      {
        title: 'Tailored Navy Wool Executive Blazer',
        category: 'Suits & Blazers',
        imageUrl: '/images/catalog/suit.jpg',
        description: 'Lightweight half-canvas summer wool jacket for all-day boardroom comfort.',
      },
    ],
    sampleReview: 'Best shirt collar roll and blazer shoulders in CP. Virtual try-on preview matched the delivered fit.',
  },
  {
    name: 'Arjun Royal Ethnic House',
    email: 'arjun.ethnic@demo.com',
    phone: '9835204112',
    city: 'Patna',
    state: 'Bihar',
    area: 'Fraser Road',
    pincode: '800001',
    lat: 25.6093,
    lng: 85.1376,
    workshopAddress: '2nd Floor, Harihar Chamber, Fraser Road, Patna',
    summary:
      'Heritage Indian menswear specialists for handloom silk kurta-dhoti sets, Nehru jackets, and complete groom & barat wedding wardrobes.',
    services: ['Custom Stitching', 'Wedding Wear', 'Fabric Sourcing', 'Home Measurements'],
    specialties: ['Kurta Dhoti', 'Nehru Jackets', 'Sherwanis', 'Family Wedding Combos'],
    experienceYears: 12,
    completedOrdersCount: 295,
    rating: 4.8,
    ratingCount: 47,
    pricing: { customStitchingStartsAt: 680, alterationsStartAt: 130, consultationFee: 0, fabricSourcingAvailable: true },
    turnaroundDays: 3,
    skills: ['Pleated Dhoti Draping Cut', 'Handloom Silk Piping', 'Groom & Barat Coordinated Sizing'],
    education: [{ title: 'Diploma in Traditional Textiles', institution: 'Institute of Handloom Technology', year: 2013 }],
    equipment: ['Brother Dual-Needle Feed Lockstitch', 'Manual Embroidered Placket Jig'],
    certifications: [{ title: 'Heritage Handloom Partner', issuedBy: 'Bihar Weavers Collective', year: 2022 }],
    portfolio: [
      {
        title: 'Cream Raw Silk Kurta & Maroon Dhoti',
        category: 'Wedding Wear',
        imageUrl: '/images/catalog/kurta-dhoti.jpg',
        description: 'Traditional festive silk kurta paired with pre-stitched maroon pleated dhoti and gold zari border.',
      },
      {
        title: 'Jacquard Brocade Modi Bandi Jacket',
        category: 'Wedding Wear',
        imageUrl: '/images/catalog/bandi.jpg',
        description: 'Slim-cut festive waistcoat finished with concealed inner wallet pocket.',
      },
      {
        title: 'Embroidered Velvet Groom Sherwani',
        category: 'Wedding Wear',
        imageUrl: '/images/catalog/sherwani.jpg',
        description: 'Regal groom sherwani with matching stole & mojari coordination.',
      },
    ],
    sampleReview: 'Ordered 6 matching kurta-dhoti & bandi sets for haldi ceremony—ready in 3 days with spotless silk finishing.',
  },
  {
    name: 'Zoya Designers & Boutique',
    email: 'zoya.boutique@demo.com',
    phone: '9820411908',
    city: 'Mumbai',
    state: 'Maharashtra',
    area: 'Bandra West',
    pincode: '400050',
    lat: 19.0596,
    lng: 72.8295,
    workshopAddress: 'Lane 4, Hill Road, Bandra West, Mumbai',
    summary:
      'Contemporary women’s bespoke studio crafting belted office kurtis, cocktail cape dresses, wrap tops, and pastel linen trousers.',
    services: ['Custom Stitching', 'Women Clothing', 'Alterations', 'Fabric Sourcing', 'Home Measurements'],
    specialties: ['Designer Kurtis', 'Evening Dresses', 'Workwear Tops', 'Saree Blouses'],
    experienceYears: 8,
    completedOrdersCount: 340,
    rating: 4.9,
    ratingCount: 59,
    pricing: { customStitchingStartsAt: 590, alterationsStartAt: 140, consultationFee: 0, fabricSourcingAvailable: true },
    turnaroundDays: 3,
    skills: ['Drape & Bias Cutting', 'Concealed Zipper Setting', 'Custom Bust Dart Contouring'],
    education: [{ title: 'Fashion Pattern & Draping', institution: 'SNDT Mumbai', year: 2016 }],
    equipment: ['Juki Serge 4-Thread', 'Vacuum Ironing Buck', 'Dressmaker Padded Forms'],
    certifications: [{ title: 'Top Women Boutique', issuedBy: 'West Coast Style Guide', year: 2023 }],
    portfolio: [
      {
        title: 'Embroidered Straight Office Kurti',
        category: 'Women Clothing',
        imageUrl: '/images/catalog/kurti.jpg',
        description: 'Lightweight chanderi silk kurti with hidden deep utility pockets.',
      },
      {
        title: 'Belted Indo-Western Tunic & Pants',
        category: 'Women Clothing',
        imageUrl: '/images/catalog/topwear.jpg',
        description: 'Tailored tunic top paired with ankle-cropped cigarette trousers.',
      },
      {
        title: 'Plum Chiffon Evening Cape Gown',
        category: 'Women Clothing',
        imageUrl: '/images/catalog/dress.jpg',
        description: 'Fluid draped neckline with fitted crepe lining.',
      },
    ],
    sampleReview: 'Finally a boutique that nails petite shoulders and sleeve armholes on the first stitch.',
  },
  {
    name: 'Suresh Textiles & Uniforms',
    email: 'suresh@demo.com',
    phone: '9876592599',
    city: 'Bhagalpur',
    state: 'Bihar',
    area: 'Barari Industrial Area',
    pincode: '812003',
    lat: 25.2528,
    lng: 87.0185,
    workshopAddress: 'Industrial Area Phase 2, Barari, Bhagalpur',
    summary:
      'Corporate orders, hotel & hospital uniforms, and bulk blazer hub with Bhagalpuri silk sourcing and digitized CAD size grading.',
    services: ['Corporate Orders', 'Fabric Sourcing', 'Custom Stitching', 'Alterations'],
    specialties: ['Corporate Uniforms', 'Formal Blazers', 'Shirts', 'Trousers'],
    experienceYears: 16,
    completedOrdersCount: 680,
    rating: 4.7,
    ratingCount: 44,
    pricing: { customStitchingStartsAt: 450, alterationsStartAt: 90, consultationFee: 0, fabricSourcingAvailable: true },
    turnaroundDays: 5,
    skills: ['Bulk Cutting & Production Line', 'Digitized Size Grading', 'Heavy Duty Seam Reinforcement'],
    education: [{ title: 'B.Sc. Textile Technology', institution: 'Government Silk Institute Bhagalpur', year: 2006 }],
    equipment: ['Optitex CAD Pattern System', '10x Jack Automatic Lockstitch', 'Bartack Machines'],
    certifications: [{ title: 'ISO 9001:2015 Apparel Quality', issuedBy: 'Bureau of Indian Standards', year: 2020 }],
    portfolio: [
      {
        title: 'Executive Corporate Blazer Batch',
        category: 'Corporate Orders',
        imageUrl: '/images/catalog/suit.jpg',
        description: 'Wrinkle-resistant merino-blend blazers with custom emblem embroidery.',
      },
      {
        title: 'Pure Bhagalpuri Tussar Fabric Stock',
        category: 'Fabric Sourcing',
        imageUrl: '/images/fabric-silk.jpg',
        description: 'Directly sourced loom textiles ready for team formal & ethnic wear.',
      },
    ],
    sampleReview: 'Delivered 80 crisp hotel staff blazer & shirt sets on deadline with zero size mixups.',
  },
  {
    name: 'Mahesh Fitcraft Atelier',
    email: 'mahesh@demo.com',
    phone: '9876564500',
    city: 'Ranchi',
    state: 'Jharkhand',
    area: 'Main Road, Hindpiri',
    pincode: '834001',
    lat: 23.3569,
    lng: 85.324,
    workshopAddress: 'Main Road, Opposite GEL Church Complex, Ranchi',
    summary:
      'Specialist in precision bespoke trousers, crisp poplin shirts, and 24-hour express suit, jeans & blouse alterations with doorstep pickup.',
    services: ['Custom Stitching', 'Alterations', 'Suits & Blazers', 'Home Measurements'],
    specialties: ['Trousers', '24h Alterations', 'Formal Shirts', 'Jacket Resizing'],
    experienceYears: 11,
    completedOrdersCount: 470,
    rating: 4.8,
    ratingCount: 39,
    pricing: { customStitchingStartsAt: 500, alterationsStartAt: 100, consultationFee: 0, fabricSourcingAvailable: true },
    turnaroundDays: 2,
    skills: ['Precision Inseam Tapering', 'Waist & Seat Alterations', 'Collar Re-turning', 'Invisible Mending'],
    education: [{ title: 'Advanced Pattern Cutting', institution: 'National Tailoring Academy', year: 2012 }],
    equipment: ['Juki Lockstitch', 'Singer Blind Hemmer', 'Reliable Velocity Steam Iron'],
    certifications: [{ title: 'Certified Alteration Specialist', issuedBy: 'Jharkhand Artisans Collective', year: 2021 }],
    portfolio: [
      {
        title: 'Chino & Formal Trouser Precision Taper',
        category: 'Alterations',
        imageUrl: '/images/catalog/pant.jpg',
        description: 'Slimmed leg opening & original chain-stitched denim hem preserved cleanly in 24 hours.',
      },
      {
        title: 'Tailored Resort Linen Shirt',
        category: 'Custom Stitching',
        imageUrl: '/images/catalog/shirt.jpg',
        description: 'Custom shoulder suppression and clean side gussets.',
      },
    ],
    sampleReview: 'Pickup arrived in 2 hours and returned 3 perfectly tapered formal trousers next evening!',
  },
  {
    name: 'Kabir Express Studio',
    email: 'kabir.studio@demo.com',
    phone: '9900184321',
    city: 'Bengaluru',
    state: 'Karnataka',
    area: 'Indiranagar 100ft Rd',
    pincode: '560038',
    lat: 12.9784,
    lng: 77.6408,
    workshopAddress: '#412, 12th Main HAL 2nd Stage, Indiranagar, Bengaluru',
    summary:
      'Tech-enabled studio integrating 3D digital fit calibration for sharp formal suits, slim trousers, and zero-wait doorstep measurements.',
    services: ['Custom Stitching', 'Suits & Blazers', 'Alterations', 'Home Measurements'],
    specialties: ['Suits', 'Shirts', 'Express Alterations', 'Executive Trousers'],
    experienceYears: 10,
    completedOrdersCount: 365,
    rating: 4.8,
    ratingCount: 53,
    pricing: { customStitchingStartsAt: 790, alterationsStartAt: 150, consultationFee: 0, fabricSourcingAvailable: true },
    turnaroundDays: 3,
    skills: ['Digital Body Scan Patterning', 'Soft Neapolitan Shoulder', 'Stretch Chino Cutting'],
    education: [{ title: 'Apparel Engineering & Pattern CAD', institution: 'NIFT Bengaluru', year: 2014 }],
    equipment: ['Lectra Pattern Digitizer', 'Juki DDL-9000C Digital Lockstitch'],
    certifications: [{ title: 'Verified Master Partner', issuedBy: 'South India Tailors Forum', year: 2023 }],
    portfolio: [
      {
        title: 'Modern Wine 2-Piece Slim Suit',
        category: 'Suits & Blazers',
        imageUrl: '/images/catalog/suit.jpg',
        description: 'High-armhole mobility jacket with slim tapered trousers.',
      },
      {
        title: 'Giza Executive Shirt & Chino Combo',
        category: 'Custom Stitching',
        imageUrl: '/images/tile-men.jpg',
        description: 'Lightweight office ensemble cut for humid commutes.',
      },
    ],
    sampleReview: 'Used the 3D Mirror before ordering—my burgundy blazer arrived fitting like a second skin.',
  },
  {
    name: 'Shankar Bespoke & Sherwani',
    email: 'shankar.bettiah@demo.com',
    phone: '9431278410',
    city: 'Bettiah',
    state: 'Bihar',
    area: 'Meena Bazar',
    pincode: '845438',
    lat: 26.8027,
    lng: 84.515,
    workshopAddress: 'Shop #8, Meena Bazar Near Lal Bazar Chowk, Bettiah, West Champaran',
    summary:
      'Bettiah’s trusted master cutter with 16 years experience in custom wedding sherwanis, 3-piece suits, Jodhpuri bandhgalas, and crisp office trousers.',
    services: ['Custom Stitching', 'Suits & Blazers', 'Wedding Wear', 'Alterations', 'Home Measurements'],
    specialties: ['Sherwanis', 'Suits', 'Bandhgala', 'Bandi Jackets'],
    experienceYears: 16,
    completedOrdersCount: 490,
    rating: 4.9,
    ratingCount: 64,
    pricing: { customStitchingStartsAt: 550, alterationsStartAt: 100, consultationFee: 0, fabricSourcingAvailable: true },
    turnaroundDays: 3,
    skills: ['Hand-Basted Chest Canvas', 'Mandarin Collar Construction', 'Trouser Seat Tapering'],
    education: [{ title: 'Master Bespoke Cutting', institution: 'Patna Apparel Institute', year: 2008 }],
    equipment: ['Juki High-Speed Lockstitch', 'SilverStar Steam Iron', 'Industrial Overlock'],
    certifications: [{ title: 'Champaran Artisan Excellence', issuedBy: 'Bihar Textiles Guild', year: 2023 }],
    portfolio: [
      {
        title: 'Maroon Velvet Wedding Sherwani',
        category: 'Wedding Wear',
        imageUrl: '/images/catalog/sherwani.jpg',
        description: 'Stitched to exact shoulder slope in Meena Bazar workshop with antique buttons.',
      },
      {
        title: 'Burgundy 3-Piece Reception Suit',
        category: 'Suits & Blazers',
        imageUrl: '/images/catalog/suit.jpg',
        description: 'Peak lapel bespoke coat paired with zero-crease formal trousers.',
      },
      {
        title: 'Champagne Silk Modi Bandi',
        category: 'Wedding Wear',
        imageUrl: '/images/catalog/bandi.jpg',
        description: 'Festive Nehru jacket layered cleanly over crisp white kurta.',
      },
    ],
    sampleReview: 'Best fitting sherwani and blazer maker in Bettiah. Delivered in 3 days with home measurement!',
  },
  {
    name: 'Pooja Bridal & Saree Couture',
    email: 'pooja.kumarbagh@demo.com',
    phone: '9934502189',
    city: 'Kumarbagh',
    state: 'Bihar',
    area: 'Station Road, Kumarbagh',
    pincode: '845450',
    lat: 26.826,
    lng: 84.5335,
    workshopAddress: 'Station Road, Near Kumarbagh High School, West Champaran',
    summary:
      'Boutique specialists serving Kumarbagh, Bettiah & Chanpatiya for bridal zardozi blouses, panelled lehengas, salwar suits & doorstep bridal trials.',
    services: ['Custom Stitching', 'Women Clothing', 'Wedding Wear', 'Alterations', 'Home Measurements'],
    specialties: ['Saree Blouses', 'Bridal Lehengas', 'Salwar Kameez', 'Designer Kurtis'],
    experienceYears: 10,
    completedOrdersCount: 375,
    rating: 4.9,
    ratingCount: 51,
    pricing: { customStitchingStartsAt: 600, alterationsStartAt: 110, consultationFee: 0, fabricSourcingAvailable: true },
    turnaroundDays: 3,
    skills: ['Princess-Cut Blouse Drafting', '20-Kali Lehenga Flare', 'Gota Patti & Zardozi Finish'],
    education: [{ title: 'Diploma in Women Couture', institution: 'Muzaffarpur Design Center', year: 2015 }],
    equipment: ['Brother Embroidery Station', '4-Thread Overlock', 'Vacuum Dress Form Press'],
    certifications: [{ title: 'Verified Bridal Studio', issuedBy: 'West Champaran Artisans Forum', year: 2024 }],
    portfolio: [
      {
        title: 'Crimson Bridal Zardozi Saree Blouse',
        category: 'Women Clothing',
        imageUrl: '/images/catalog/blouse.jpg',
        description: 'Custom sweetheart neckline contoured for zero shoulder slip.',
      },
      {
        title: 'Magenta Rose 20-Kali Wedding Lehenga',
        category: 'Wedding Wear',
        imageUrl: '/images/catalog/lehenga.jpg',
        description: 'Double can-can flare crafted with concealed side zip and matched choli.',
      },
      {
        title: 'Ivory Festive Salwar & Palazzo Suit',
        category: 'Women Clothing',
        imageUrl: '/images/catalog/salwar.jpg',
        description: 'Breathable cotton lining with scalloped dupatta finishing.',
      },
    ],
    sampleReview: 'No need to travel to Patna anymore—Pooja did my complete bridal blouse & lehenga fitting right in Kumarbagh!',
  },
  {
    name: 'Alok Heritage Tailors',
    email: 'alok.chanpatiya@demo.com',
    phone: '9709145280',
    city: 'Chanpatiya',
    state: 'Bihar',
    area: 'Main Bazar, Chanpatiya',
    pincode: '845449',
    lat: 26.9425,
    lng: 84.5396,
    workshopAddress: 'Naya Bazar, Near Railway Crossing, Chanpatiya, West Champaran',
    summary:
      'Well-known Chanpatiya & Narkatiaganj atelier specializing in silk kurta-dhoti sets, Nehru jackets, formal cotton shirts, and 24-hour express alterations.',
    services: ['Custom Stitching', 'Wedding Wear', 'Fabric Sourcing', 'Alterations', 'Home Measurements'],
    specialties: ['Kurta Dhoti', 'Cotton Shirts', 'Nehru Jackets', 'Trousers'],
    experienceYears: 13,
    completedOrdersCount: 430,
    rating: 4.8,
    ratingCount: 45,
    pricing: { customStitchingStartsAt: 450, alterationsStartAt: 80, consultationFee: 0, fabricSourcingAvailable: true },
    turnaroundDays: 2,
    skills: ['Pre-Stitched Dhoti Draping', 'Cutaway Shirt Collar Framing', 'Express Denim & Trouser Taper'],
    education: [{ title: 'Certified Garment Cutter', institution: 'Patna Textile Guild', year: 2012 }],
    equipment: ['Juki Industrial Stitchers', 'Cuff & Collar Press Block', 'Blind Hemmer'],
    certifications: [{ title: '24-Hour Express Quality Tag', issuedBy: 'TailorConnect Champaran', year: 2024 }],
    portfolio: [
      {
        title: 'Festive Silk Kurta & Maroon Dhoti',
        category: 'Wedding Wear',
        imageUrl: '/images/catalog/kurta-dhoti.jpg',
        description: 'Comfort-pleated traditional silk set crafted in Chanpatiya Bazar.',
      },
      {
        title: 'Crisp Giza Cotton Spread Shirt',
        category: 'Custom Stitching',
        imageUrl: '/images/catalog/shirt.jpg',
        description: 'Split-yoke formal shirt with French placket stitching.',
      },
      {
        title: 'Slim Tapered Office Trouser',
        category: 'Alterations',
        imageUrl: '/images/catalog/pant.jpg',
        description: 'Precision waist and ankle opening finished within 24 hours.',
      },
    ],
    sampleReview: 'Quickest kurta-dhoti and formal shirt stitching in Chanpatiya with doorstep pickup.',
  },
  {
    name: 'Neha Fashion Studio',
    email: 'neha.motihari@demo.com',
    phone: '9835091122',
    city: 'Motihari',
    state: 'Bihar',
    area: 'Chandmari Chowk',
    pincode: '845401',
    lat: 26.647,
    lng: 84.9189,
    workshopAddress: 'Balua Tal Road, Near Chandmari Chowk, Motihari',
    summary:
      'Modern women’s studio offering designer kurtis, party gowns, office tunics, and customized saree drape silhouettes across East & West Champaran.',
    services: ['Custom Stitching', 'Women Clothing', 'Wedding Wear', 'Alterations', 'Home Measurements'],
    specialties: ['Designer Kurtis', 'Evening Dresses', 'Belted Tunics', 'Blouses'],
    experienceYears: 8,
    completedOrdersCount: 310,
    rating: 4.8,
    ratingCount: 37,
    pricing: { customStitchingStartsAt: 520, alterationsStartAt: 100, consultationFee: 0, fabricSourcingAvailable: true },
    turnaroundDays: 3,
    skills: ['Drape & Pleat Finishing', 'Invisible Pocket Insertion', 'Bust & Armhole Balancing'],
    education: [{ title: 'Apparel Design', institution: 'Patna Women’s Polytechnic', year: 2017 }],
    equipment: ['Jack Computerized Stitcher', '4-Thread Overlock', 'Steam Table'],
    certifications: [{ title: 'Champaran Style Partner', issuedBy: 'TailorConnect Quality Network', year: 2024 }],
    portfolio: [
      {
        title: 'Royal Wine Evening Cape Gown',
        category: 'Women Clothing',
        imageUrl: '/images/catalog/dress.jpg',
        description: 'Full-length pleated reception gown with lightweight crepe lining.',
      },
      {
        title: 'Belted Festive Silk Kurti',
        category: 'Women Clothing',
        imageUrl: '/images/catalog/kurti.jpg',
        description: 'Clean mandarin neck kurti with matched ankle pants.',
      },
    ],
    sampleReview: 'Ordered my party gown after testing on 3D Try-On—fit around shoulders and waist was exact.',
  },
];

function haversineKm(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
}

const DEMO_OFFSETS_DEG = [
  [0.006, 0.008],
  [-0.009, 0.007],
  [0.011, -0.012],
  [-0.015, -0.009],
  [0.018, 0.014],
  [-0.021, 0.016],
  [0.024, -0.022],
  [-0.028, -0.019],
];

let demoEnsurePromise = null;

/**
 * Idempotently upgrades existing demo tailors with geo-coordinates & crisp local portfolio
 * items, and inserts additional verified demo tailors if not present yet.
 */
async function ensureDemoTailors() {
  if (demoEnsurePromise) return demoEnsurePromise;

  demoEnsurePromise = (async () => {
    try {
      let customer = await User.findOne({ role: 'customer' });
      if (!customer) {
        customer = await User.create({
          name: 'Riya Sharma',
          email: 'customer@demo.com',
          password: 'password123',
          role: 'customer',
          phone: '9820144001',
          address: { street: 'Boring Road', city: 'Patna', state: 'Bihar', pincode: '800001' },
        });
      }

      for (const seed of DEMO_TAILOR_SEEDS) {
        let user = await User.findOne({ email: seed.email });
        if (!user) {
          user = await User.create({
            name: seed.name,
            email: seed.email,
            password: 'password123',
            role: 'tailor',
            phone: seed.phone,
            address: {
              street: seed.workshopAddress,
              city: seed.city,
              state: seed.state,
              pincode: seed.pincode,
            },
          });
        }

        const existing = await Tailor.findOne({ user: user._id });
        if (!existing) {
          const created = await Tailor.create({
            user: user._id,
            professionalSummary: seed.summary,
            servicesOffered: seed.services,
            specialties: seed.specialties,
            skills: seed.skills,
            education: seed.education,
            equipment: seed.equipment,
            certifications: seed.certifications,
            experienceYears: seed.experienceYears,
            completedOrdersCount: seed.completedOrdersCount,
            pricing: seed.pricing,
            turnaroundDays: seed.turnaroundDays,
            atHomeVisitAvailable: true,
            operatingHours: '9:30 AM - 8:30 PM (Mon-Sat)',
            workshopAddress: seed.workshopAddress,
            location: {
              area: seed.area,
              city: seed.city,
              state: seed.state,
              pincode: seed.pincode,
              lat: seed.lat,
              lng: seed.lng,
            },
            portfolio: seed.portfolio,
            portfolioImages: seed.portfolio.map((p) => p.imageUrl),
            ratingAverage: seed.rating,
            ratingCount: seed.ratingCount,
            isVerified: true,
            isDemo: true,
            isAvailable: true,
          });

          if (seed.sampleReview) {
            await Review.create({
              tailor: created._id,
              customer: customer._id,
              rating: 5,
              comment: seed.sampleReview,
            });
          }
        } else {
          // Patch missing coordinates or stale Unsplash / empty portfolios cleanly
          const needsGeoPatch = existing.location?.lat == null || existing.location?.lng == null || !existing.location?.area;
          const hasStalePortfolio =
            !existing.portfolio?.length ||
            existing.portfolio.some((p) => String(p.imageUrl || '').includes('unsplash.com'));

          const updates = {};
          if (needsGeoPatch) {
            updates.location = {
              area: existing.location?.area || seed.area,
              city: existing.location?.city || seed.city,
              state: existing.location?.state || seed.state,
              pincode: existing.location?.pincode || seed.pincode,
              lat: seed.lat,
              lng: seed.lng,
            };
            updates.completedOrdersCount = existing.completedOrdersCount || seed.completedOrdersCount;
            updates.isDemo = true;
          }
          if (hasStalePortfolio) {
            updates.portfolio = seed.portfolio;
            updates.portfolioImages = seed.portfolio.map((p) => p.imageUrl);
          }

          if (Object.keys(updates).length > 0) {
            await Tailor.findByIdAndUpdate(existing._id, { $set: updates });
          }

          const revCount = await Review.countDocuments({ tailor: existing._id });
          if (revCount === 0 && seed.sampleReview) {
            await Review.create({
              tailor: existing._id,
              customer: customer._id,
              rating: 5,
              comment: seed.sampleReview,
            });
          }
        }
      }
    } catch (err) {
      console.error('ensureDemoTailors non-fatal error:', err.message);
      demoEnsurePromise = null;
    }
  })();

  return demoEnsurePromise;
}

module.exports = {
  DEMO_TAILOR_SEEDS,
  DEMO_OFFSETS_DEG,
  haversineKm,
  ensureDemoTailors,
};

