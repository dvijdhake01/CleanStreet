import type { Language, WasteCategory } from '../types';

export interface TranslationStrings {
  nav: {
    home: string;
    report: string;
    track: string;
    map: string;
    impact: string;
    about: string;
    admin: string;
  };
  demoBanner: {
    label: string;
    desc: string;
  };
  hero: {
    kicker: string;
    heading: string;
    description: string;
    ctaPrimary: string;
    ctaSecondary: string;
  };
  stats: {
    total: string;
    forwarded: string;
    resolved: string;
    active: string;
  };
  howItWorks: {
    title: string;
    subtitle: string;
    steps: Array<{ num: string; title: string; detail: string }>;
  };
  awareness: {
    title: string;
    subtitle: string;
    segregationTitle: string;
    segregationBody: string;
    compostingTitle: string;
    compostingBody: string;
    plasticTitle: string;
    plasticBody: string;
    swachhTitle: string;
    swachhBody: string;
    tipsTitle: string;
    tips: string[];
  };
  report: {
    title: string;
    subtitle: string;
    noAccountNote: string;
    citizenName: string;
    citizenEmail: string;
    optional: string;
    category: string;
    description: string;
    descriptionPlaceholder: string;
    photoLabel: string;
    uploadPhoto: string;
    openCamera: string;
    replacePhoto: string;
    removePhoto: string;
    locationSection: string;
    detectGps: string;
    detectingGps: string;
    manualHint: string;
    fullAddress: string;
    addressPlaceholder: string;
    confirmLocation: string;
    consentLabel: string;
    captchaLabel: string;
    submitBtn: string;
    submittingBtn: string;
    successTitle: string;
    trackNow: string;
    reportAnother: string;
  };
  track: {
    title: string;
    subtitle: string;
    placeholder: string;
    searchBtn: string;
    timelineTitle: string;
    statuses: {
      submitted: string;
      email_pending: string;
      forwarded: string;
      email_failed: string;
      in_progress: string;
      resolved: string;
    };
  };
  map: {
    title: string;
    subtitle: string;
    allCategories: string;
    allStatuses: string;
    reported: string;
    inProgress: string;
    resolved: string;
    hotspotToggle: string;
    privacyNotice: string;
  };
  impact: {
    title: string;
    subtitle: string;
    resolutionRate: string;
    areasCovered: string;
    categoryChartTitle: string;
    monthlyChartTitle: string;
    hotspotsTitle: string;
  };
  categories: Record<WasteCategory, string>;
}

export const TRANSLATIONS: Record<Language, TranslationStrings> = {
  en: {
    nav: {
      home: 'Home',
      report: 'Report Waste',
      track: 'Track Complaint',
      map: 'Live Waste Map',
      impact: 'Community Impact',
      about: 'About Us',
      admin: 'Admin Login',
    },
    demoBanner: {
      label: 'Demo Mode Active',
      desc: 'Presentation mode is enabled. Submitted complaints are saved to the database and recorded in the Demo Sandbox or routed to a test inbox—never sent to PMC until Live Mode is enabled.',
    },
    hero: {
      kicker: 'Pune Civic Waste Reporting Platform · Community Engagement Project',
      heading: 'Cleaner Streets. Healthier Communities. Better Pune.',
      description:
        'Spot waste in your neighbourhood? Take a picture, share its location and let CleanStreet automatically notify the Pune Municipal Corporation.',
      ctaPrimary: 'Report Waste Now',
      ctaSecondary: 'Explore Waste Map',
    },
    stats: {
      total: 'Total Complaints Reported',
      forwarded: 'Complaints Forwarded to PMC',
      resolved: 'Resolved Complaints',
      active: 'Active Waste Locations',
    },
    howItWorks: {
      title: 'How CleanStreet Works',
      subtitle: 'Five automated steps from street photograph to Pune Municipal Corporation notification—no account required.',
      steps: [
        {
          num: '01',
          title: 'Capture a photograph',
          detail: 'Upload from your gallery or open your mobile camera. Images are compressed and stripped of camera metadata automatically.',
        },
        {
          num: '02',
          title: 'Detect the waste location',
          detail: 'Use automatic GPS detection with OpenStreetMap reverse geocoding or adjust the pin directly on the Pune street map.',
        },
        {
          num: '03',
          title: 'Submit the complaint',
          detail: 'Select the waste category, confirm the pin accuracy, and receive a unique Complaint ID immediately.',
        },
        {
          num: '04',
          title: 'CleanStreet automatically notifies PMC',
          detail: 'Our backend generates an official email with the photograph, coordinates, and Google Maps link for Pune Municipal Corporation.',
        },
        {
          num: '05',
          title: 'Track the complaint status',
          detail: 'Follow transparent delivery and field-resolution milestones anytime using your unique Complaint ID.',
        },
      ],
    },
    awareness: {
      title: 'Waste Management & Cleanliness Awareness',
      subtitle: 'Practical civic habits aligned with Pune Municipal Corporation guidelines and Swachh Bharat Abhiyan.',
      segregationTitle: 'Wet & Dry Waste Segregation',
      segregationBody:
        'Separate biodegradable kitchen waste (green bin) from recyclable paper, metal, glass, and clean plastic (blue bin) at source. Segregated waste enables over 70% recovery instead of landfill dumping.',
      compostingTitle: 'Home & Society Composting',
      compostingBody:
        'Convert fruit peels, vegetable scraps, and garden leaves into nutrient-rich compost within 30 to 45 days using aerated terracotta pots or housing-society compost pits.',
      plasticTitle: 'Eliminating Single-Use Plastic',
      plasticBody:
        'Carry reusable cloth bags and stainless-steel bottles. Plastic litter clogs Pune stormwater drains during monsoons and fragments into persistent microplastics in the Mula-Mutha rivers.',
      swachhTitle: 'Swachh Bharat Abhiyan & Civic Responsibility',
      swachhBody:
        'Clean public footpaths, markets, and bus stops reduce vector-borne disease and improve neighbourhood dignity. Citizens and municipal teams work fastest when waste hotspots are documented with exact GPS coordinates.',
      tipsTitle: 'Everyday Recycling & Disposal Checklist',
      tips: [
        'Rinse and dry plastic containers, glass jars, and cartons before placing them in dry waste.',
        'Hand over e-waste (batteries, chargers, bulbs) only to authorised PMC collection centres.',
        'Wrap sanitary and biomedical waste securely in newspaper and mark clearly for safe handling.',
        'Never burn fallen garden leaves or roadside garbage—it releases toxic PM2.5 particulate smoke.',
      ],
    },
    report: {
      title: 'Report a Waste Issue in Pune',
      subtitle: 'Upload a photograph and confirm the location. CleanStreet generates a Complaint ID and handles municipal email notification automatically.',
      noAccountNote: 'No account or sign-in required. Citizen personal details are never shown on the public map.',
      citizenName: 'Citizen Name',
      citizenEmail: 'Citizen Email',
      optional: 'Optional',
      category: 'Waste Category',
      description: 'Complaint Description',
      descriptionPlaceholder: 'Describe the waste issue, approximate quantity, and nearby landmark (minimum 10 characters)...',
      photoLabel: 'Waste Photograph',
      uploadPhoto: 'Upload Photograph',
      openCamera: 'Open Mobile Camera',
      replacePhoto: 'Replace Photo',
      removePhoto: 'Remove',
      locationSection: 'Exact Waste Location',
      detectGps: 'Detect My Location',
      detectingGps: 'Detecting GPS...',
      manualHint: 'Click anywhere on the Pune map or drag the marker to pinpoint the exact waste spot.',
      fullAddress: 'Full Street Address & Landmark',
      addressPlaceholder: 'Street name, ward / area, landmark, Pune',
      confirmLocation: 'I confirm that the selected map marker is the actual location of the waste.',
      consentLabel: 'I consent to CleanStreet storing this photograph and location and forwarding it to Pune Municipal Corporation for waste resolution.',
      captchaLabel: 'Spam Verification',
      submitBtn: 'Submit Complaint',
      submittingBtn: 'Submitting & Processing Email...',
      successTitle: 'Complaint Recorded Successfully',
      trackNow: 'Track This Complaint',
      reportAnother: 'Submit Another Report',
    },
    track: {
      title: 'Track Complaint Status',
      subtitle: 'Enter your CleanStreet Complaint ID (for example, CS-PUNE-2026-0001) to view real-time email delivery and municipal progress.',
      placeholder: 'Enter Complaint ID (e.g. CS-PUNE-2026-0001)',
      searchBtn: 'Track Complaint',
      timelineTitle: 'Progress Timeline',
      statuses: {
        submitted: 'Complaint Submitted',
        email_pending: 'Email Pending',
        forwarded: 'Forwarded to PMC',
        email_failed: 'Email Failed',
        in_progress: 'In Progress',
        resolved: 'Resolved',
      },
    },
    map: {
      title: 'Live Pune Waste Map',
      subtitle: 'Explore reported cleanliness issues and recurring waste hotspots across Pune neighbourhoods.',
      allCategories: 'All Categories',
      allStatuses: 'All Statuses',
      reported: 'Reported',
      inProgress: 'In Progress',
      resolved: 'Resolved',
      hotspotToggle: 'Show Waste Hotspots',
      privacyNotice: 'Citizen personal details are hidden for privacy. Public photographs appear only after moderator review.',
    },
    impact: {
      title: 'Pune Community Impact',
      subtitle: 'Live database metrics tracking citizen participation, hotspot neighbourhoods, and cleanliness resolution progress across Pune.',
      resolutionRate: 'Resolution Rate',
      areasCovered: 'Pune Areas Covered',
      categoryChartTitle: 'Most Reported Waste Categories',
      monthlyChartTitle: 'Monthly Cleanliness Progress',
      hotspotsTitle: 'Areas with Frequent Waste Reports',
    },
    categories: {
      'Garbage on roads': 'Garbage on roads',
      'Garbage on footpaths': 'Garbage on footpaths',
      'Overflowing dustbins': 'Overflowing dustbins',
      'Plastic waste': 'Plastic waste',
      'Illegal dumping': 'Illegal dumping',
      'Construction waste': 'Construction waste',
      'Drainage waste': 'Drainage waste',
      'Food waste': 'Food waste',
      'Other cleanliness issues': 'Other cleanliness issues',
    },
  },
  mr: {
    nav: {
      home: 'मुख्यपृष्ठ',
      report: 'कचरा तक्रार',
      track: 'तक्रार स्थिती',
      map: 'थेट कचरा नकाशा',
      impact: 'समुदाय प्रभाव',
      about: 'आमच्याबद्दल',
      admin: 'प्रशासक लॉगिन',
    },
    demoBanner: {
      label: 'डेमो मोड सुरू आहे',
      desc: 'प्रकल्प सादरीकरणासाठी डेमो मोड सक्रिय आहे. तक्रारी डेटाबेसमध्ये जतन केल्या जातात परंतु लाईव्ह मोड सुरू करेपर्यंत पुणे महानगरपालिकेला ईमेल पाठवला जात नाही.',
    },
    hero: {
      kicker: 'पुणे नागरी कचरा तक्रार मंच · सामुदायिक सहभाग प्रकल्प',
      heading: 'स्वच्छ रस्ते. निरोगी समाज. सुंदर पुणे.',
      description:
        'तुमच्या परिसरात कचरा दिसला का? फोटो काढा, अचूक ठिकाण शेअर करा आणि CleanStreet द्वारे पुणे महानगरपालिकेला स्वयंचलित सूचना पाठवा.',
      ctaPrimary: 'आता कचरा तक्रार करा',
      ctaSecondary: 'कचरा नकाशा पहा',
    },
    stats: {
      total: 'एकूण नोंदवलेल्या तक्रारी',
      forwarded: 'मनपाला पाठवलेल्या तक्रारी',
      resolved: 'निवारण झालेल्या तक्रारी',
      active: 'सक्रिय कचरा ठिकाणे',
    },
    howItWorks: {
      title: 'CleanStreet कसे कार्य करते',
      subtitle: 'फोटो काढण्यापासून पुणे महानगरपालिकेला कळवण्यापर्यंत पाच सोप्या व स्वयंचलित पायऱ्या.',
      steps: [
        {
          num: '01',
          title: 'फोटो काढा',
          detail: 'मोबाईल कॅमेऱ्याने फोटो काढा किंवा गॅलरीतून अपलोड करा. फोटो आपोआप कॉम्प्रेस होतो.',
        },
        {
          num: '02',
          title: 'अचूक ठिकाण शोधा',
          detail: 'GPS द्वारे ठिकाण निवडा किंवा पुण्याच्या नकाशावर पिन हलवून अचूक जागा निश्चित करा.',
        },
        {
          num: '03',
          title: 'तक्रार सादर करा',
          detail: 'कचऱ्याचा प्रकार निवडा आणि त्वरित तुमचा अद्वितीय तक्रार क्रमांक (Complaint ID) मिळवा.',
        },
        {
          num: '04',
          title: 'मनपाला स्वयंचलित ईमेल',
          detail: 'सिस्टम फोटो, पत्ता आणि Google Maps लिंकसह पुणे महानगरपालिकेला अधिकृत ईमेल तयार करते.',
        },
        {
          num: '05',
          title: 'तक्रारीची स्थिती पहा',
          detail: 'तुमच्या तक्रार क्रमांकाद्वारे कधीही ईमेल व स्वच्छता कारवाईची स्थिती तपासा.',
        },
      ],
    },
    awareness: {
      title: 'कचरा व्यवस्थापन व स्वच्छता जनजागृती',
      subtitle: 'स्वच्छ भारत अभियान आणि पुणे महानगरपालिकेच्या मार्गदर्शक तत्त्वांनुसार जबाबदार सवयी.',
      segregationTitle: 'ओला व सुका कचरा वर्गीकरण',
      segregationBody:
        'स्वयंपाकघरातील ओला कचरा (हिरवा डबा) आणि कागद, प्लास्टिक, काच असा सुका कचरा (निळा डबा) घरीच वेगळा करा.',
      compostingTitle: 'घरगुती व सोसायटी कंपोस्टिंग',
      compostingBody:
        'भाज्यांचे अवशेष व बागेतील पालापाचोळा ३० ते ४५ दिवसांत नैसर्गिक खतामध्ये रूपांतरित करता येतो.',
      plasticTitle: 'एकेरी प्लास्टिकला नकार',
      plasticBody:
        'कापडी पिशव्या आणि स्टीलच्या बाटल्या वापरा. प्लास्टिकमुळे पावसाळ्यात पुण्यातील नाले तुंबतात आणि मुळा-मुठा नदी प्रदूषित होते.',
      swachhTitle: 'स्वच्छ भारत अभियान आणि नागरी जबाबदारी',
      swachhBody:
        'स्वच्छ पदपथ आणि सार्वजनिक ठिकाणे रोगराई टाळतात. GPS ठिकाणासह अचूक तक्रार केल्यास स्वच्छता पथकाला तातडीने कारवाई करता येते.',
      tipsTitle: 'दररोजच्या स्वच्छतेसाठी उपयुक्त टिप्स',
      tips: [
        'सुका कचरा देण्यापूर्वी प्लास्टिक डबे आणि बाटल्या स्वच्छ धुऊन कोरड्या करा.',
        'ई-कचरा (बॅटरी, चार्जर, बल्ब) केवळ अधिकृत संकलन केंद्रातच जमा करा.',
        'सॅनिटरी कचरा वर्तमानपत्रात नीट गुंडाळून वेगळा ठेवा.',
        'पालापाचोळा किंवा कचरा कधीही जाळू नका; त्यामुळे वायू प्रदूषण वाढते.',
      ],
    },
    report: {
      title: 'पुण्यातील कचरा तक्रार नोंदवा',
      subtitle: 'फोटो अपलोड करा आणि अचूक ठिकाण निश्चित करा. तक्रार क्रमांक तात्काळ तयार होईल.',
      noAccountNote: 'खाते उघडण्याची गरज नाही. नागरिकांची वैयक्तिक माहिती सार्वजनिक नकाशावर दिसत नाही.',
      citizenName: 'नागरिकाचे नाव',
      citizenEmail: 'ईमेल पत्ता',
      optional: 'ऐच्छिक',
      category: 'कचऱ्याचा प्रकार',
      description: 'तक्रारीचे वर्णन',
      descriptionPlaceholder: 'कचऱ्याची स्थिती व जवळची खूण थोडक्यात लिहा (किमान १० अक्षरे)...',
      photoLabel: 'कचऱ्याचा फोटो',
      uploadPhoto: 'फोटो अपलोड करा',
      openCamera: 'मोबाईल कॅमेरा उघडा',
      replacePhoto: 'फोटो बदला',
      removePhoto: 'काढून टाका',
      locationSection: 'कचऱ्याचे अचूक ठिकाण',
      detectGps: 'माझे ठिकाण शोधा (GPS)',
      detectingGps: 'ठिकाण शोधत आहे...',
      manualHint: 'पुण्याच्या नकाशावर क्लिक करा किंवा मार्कर ड्रॅग करून अचूक ठिकाण निवडा.',
      fullAddress: 'संपूर्ण पत्ता आणि खूण',
      addressPlaceholder: 'रस्त्याचे नाव, परिसर, खूण, पुणे',
      confirmLocation: 'मी पुष्टी करतो/करते की नकाशावरील मार्कर हे कचऱ्याचे अचूक ठिकाण आहे.',
      consentLabel: 'स्वच्छता कारवाईसाठी हा फोटो आणि ठिकाण पुणे महानगरपालिकेला पाठवण्यास माझी संमती आहे.',
      captchaLabel: 'सुरक्षा पडताळणी',
      submitBtn: 'तक्रार सादर करा',
      submittingBtn: 'तक्रार पाठवत आहे...',
      successTitle: 'तक्रार यशस्वीरित्या नोंदवली गेली',
      trackNow: 'तक्रार स्थिती पहा',
      reportAnother: 'नवीन तक्रार नोंदवा',
    },
    track: {
      title: 'तक्रार स्थिती तपासा',
      subtitle: 'तुमचा CleanStreet तक्रार क्रमांक (उदा. CS-PUNE-2026-0001) प्रविष्ट करा.',
      placeholder: 'तक्रार क्रमांक प्रविष्ट करा (उदा. CS-PUNE-2026-0001)',
      searchBtn: 'स्थिती पहा',
      timelineTitle: 'प्रगतीचा टप्पा',
      statuses: {
        submitted: 'तक्रार नोंदवली',
        email_pending: 'ईमेल प्रलंबित',
        forwarded: 'मनपाला पाठवली',
        email_failed: 'ईमेल अयशस्वी',
        in_progress: 'काम सुरू आहे',
        resolved: 'निवारण पूर्ण',
      },
    },
    map: {
      title: 'थेट पुणे कचरा नकाशा',
      subtitle: 'पुण्यातील विविध भागांतील नोंदवलेल्या तक्रारी आणि कचरा हॉटस्पॉट्स पहा.',
      allCategories: 'सर्व प्रकार',
      allStatuses: 'सर्व स्थिती',
      reported: 'नोंदवलेले',
      inProgress: 'काम सुरू',
      resolved: 'निवारण पूर्ण',
      hotspotToggle: 'कचरा हॉटस्पॉट दाखवा',
      privacyNotice: 'गोपनीयतेसाठी नागरिकांची वैयक्तिक माहिती लपवली जाते. प्रशासकीय तपासणीनंतरच फोटो सार्वजनिक दिसतात.',
    },
    impact: {
      title: 'पुणे समुदाय प्रभाव',
      subtitle: 'पुण्यातील नागरी सहभाग, प्रमुख कचरा प्रकार आणि मासिक स्वच्छता प्रगतीची थेट आकडेवारी.',
      resolutionRate: 'निवारण दर',
      areasCovered: 'पुण्यातील समाविष्ट भाग',
      categoryChartTitle: 'सर्वाधिक नोंदवलेले कचरा प्रकार',
      monthlyChartTitle: 'मासिक स्वच्छता प्रगती',
      hotspotsTitle: 'वारंवार तक्रारी असलेले परिसर',
    },
    categories: {
      'Garbage on roads': 'रस्त्यावरील कचरा',
      'Garbage on footpaths': 'पदपथावरील कचरा',
      'Overflowing dustbins': 'ओव्हरफ्लो झालेले कचराकुंडे',
      'Plastic waste': 'प्लास्टिक कचरा',
      'Illegal dumping': 'बेकायदेशीर कचरा टाकणे',
      'Construction waste': 'बांधकाम राडारोडा',
      'Drainage waste': 'नाल्यातील कचरा',
      'Food waste': 'अन्न कचरा',
      'Other cleanliness issues': 'इतर स्वच्छता समस्या',
    },
  },
  hi: {
    nav: {
      home: 'होम',
      report: 'कचरा रिपोर्ट करें',
      track: 'शिकायत ट्रैक करें',
      map: 'लाइव कचरा मैप',
      impact: 'समुदाय प्रभाव',
      about: 'हमारे बारे में',
      admin: 'एडमिन लॉगिन',
    },
    demoBanner: {
      label: 'डेमो मोड सक्रिय है',
      desc: 'प्रोजेक्ट प्रस्तुति के लिए डेमो मोड चालू है। शिकायतें डेटाबेस में सुरक्षित होती हैं, लेकिन लाइव मोड सक्षम होने तक पुणे महानगरपालिका को ईमेल नहीं भेजा जाता।',
    },
    hero: {
      kicker: 'पुणे नागरिक कचरा रिपोर्टिंग मंच · सामुदायिक सहभागिता परियोजना',
      heading: 'स्वच्छ सड़कें। स्वस्थ समुदाय। बेहतर पुणे।',
      description:
        'क्या आपके पड़ोस में कचरा है? फ़ोटो लें, सटीक स्थान साझा करें और CleanStreet को स्वतः पुणे महानगरपालिका (PMC) को सूचित करने दें।',
      ctaPrimary: 'अभी कचरा रिपोर्ट करें',
      ctaSecondary: 'कचरा मैप देखें',
    },
    stats: {
      total: 'कुल दर्ज शिकायतें',
      forwarded: 'PMC को भेजी गई शिकायतें',
      resolved: 'सुलझाई गई शिकायतें',
      active: 'सक्रिय कचरा स्थान',
    },
    howItWorks: {
      title: 'CleanStreet कैसे काम करता है',
      subtitle: 'फ़ोटो लेने से लेकर पुणे महानगरपालिका को स्वचालित ईमेल भेजने तक पाँच सरल चरण।',
      steps: [
        {
          num: '01',
          title: 'फ़ोटो कैप्चर करें',
          detail: 'मोबाइल कैमरे से तस्वीर लें या गैलरी से अपलोड करें। फ़ोटो अपने-आप संपीड़ित और सुरक्षित होती है।',
        },
        {
          num: '02',
          title: 'सटीक स्थान चुनें',
          detail: 'ऑटोमैटिक GPS लोकेशन डिटेक्शन का उपयोग करें या पुणे के मानचित्र पर मार्कर समायोजित करें।',
        },
        {
          num: '03',
          title: 'शिकायत दर्ज करें',
          detail: 'कचरे की श्रेणी चुनें, स्थान की पुष्टि करें और तुरंत एक यूनिक शिकायत आईडी प्राप्त करें।',
        },
        {
          num: '04',
          title: 'PMC को स्वचालित ईमेल',
          detail: 'सिस्टम फ़ोटो, पते और Google Maps लिंक के साथ पुणे महानगरपालिका को औपचारिक ईमेल भेजता है।',
        },
        {
          num: '05',
          title: 'शिकायत की स्थिति ट्रैक करें',
          detail: 'अपनी शिकायत आईडी से कभी भी ईमेल डिलीवरी और सफाई की प्रगति देखें।',
        },
      ],
    },
    awareness: {
      title: 'कचरा प्रबंधन और स्वच्छता जागरूकता',
      subtitle: 'स्वच्छ भारत अभियान और पुणे महानगरपालिका के दिशा-निर्देशों के अनुरूप जिम्मेदार आदतें।',
      segregationTitle: 'गीले और सूखे कचरे का पृथक्करण',
      segregationBody:
        'रसोई के गीले कचरे (हरा डस्टबिन) और कागज, प्लास्टिक, कांच जैसे सूखे कचरे (नीला डस्टबिन) को घर पर ही अलग करें।',
      compostingTitle: 'घरेलू और सोसायटी कम्पोस्टिंग',
      compostingBody:
        'फल-सब्जियों के छिलकों और सूखे पत्तों को 30 से 45 दिनों में उपजाऊ जैविक खाद में बदला जा सकता है।',
      plasticTitle: 'सिंगल-यूज़ प्लास्टिक से बचें',
      plasticBody:
        'कपड़े के थैले और स्टील की बोतलें अपनाएं। प्लास्टिक कचरा मानसून में पुणे की नालियों को अवरुद्ध करता है और नदियों को प्रदूषित करता है।',
      swachhTitle: 'स्वच्छ भारत अभियान और नागरिक जिम्मेदारी',
      swachhBody:
        'स्वच्छ सड़कें और फुटपाथ बीमारियों से बचाते हैं। GPS निर्देशांक के साथ सटीक रिपोर्ट से सफाई दल तेजी से कार्रवाई कर सकता है।',
      tipsTitle: 'दैनिक रीसाइक्लिंग और निपटान सुझाव',
      tips: [
        'सूखे कचरे में डालने से पहले प्लास्टिक व कांच के डिब्बों को धोकर सुखाएं।',
        'ई-कचरा (बैटरी, चार्जर, बल्ब) केवल अधिकृत PMC संग्रह केंद्र पर दें।',
        'सैनिटरी कचरे को अखबार में अच्छी तरह लपेटकर अलग निस्तारित करें।',
        'सूखे पत्ते या सड़क का कचरा कभी न जलाएं—इससे जहरीला धुआँ फैलता है।',
      ],
    },
    report: {
      title: 'पुणे में कचरे की शिकायत दर्ज करें',
      subtitle: 'फ़ोटो अपलोड करें और सटीक स्थान की पुष्टि करें। CleanStreet स्वतः शिकायत आईडी और ईमेल प्रक्रिया पूरी करता है।',
      noAccountNote: 'अकाउंट बनाने की आवश्यकता नहीं है। नागरिकों की व्यक्तिगत जानकारी सार्वजनिक मानचित्र पर नहीं दिखाई जाती।',
      citizenName: 'नागरिक का नाम',
      citizenEmail: 'नागरिक ईमेल',
      optional: 'वैकल्पिक',
      category: 'कचरे की श्रेणी',
      description: 'शिकायत का विवरण',
      descriptionPlaceholder: 'कचरे की स्थिति और नजदीकी पहचान का विवरण लिखें (कम से कम 10 अक्षर)...',
      photoLabel: 'कचरे की फ़ोटो',
      uploadPhoto: 'फ़ोटो अपलोड करें',
      openCamera: 'मोबाइल कैमरा खोलें',
      replacePhoto: 'फ़ोटो बदलें',
      removePhoto: 'हटाएं',
      locationSection: 'कचरे का सटीक स्थान',
      detectGps: 'मेरा स्थान पहचानें (GPS)',
      detectingGps: 'GPS खोजा जा रहा है...',
      manualHint: 'पुणे मानचित्र पर कहीं भी क्लिक करें या मार्कर को सही स्थान पर खींचें।',
      fullAddress: 'पूरा पता और लैंडमार्क',
      addressPlaceholder: 'सड़क का नाम, क्षेत्र, पहचान, पुणे',
      confirmLocation: 'मैं पुष्टि करता/करती हूँ कि मानचित्र पर चुना गया स्थान वास्तव में कचरे का स्थान है।',
      consentLabel: 'मैं CleanStreet को इस फ़ोटो और स्थान को सहेजने तथा स्वच्छता हेतु पुणे महानगरपालिका को भेजने की सहमति देता/देती हूँ।',
      captchaLabel: 'स्पैम सत्यापन',
      submitBtn: 'शिकायत दर्ज करें',
      submittingBtn: 'शिकायत सबमिट हो रही है...',
      successTitle: 'शिकायत सफलतापूर्वक दर्ज हो गई',
      trackNow: 'इस शिकायत को ट्रैक करें',
      reportAnother: 'एक और रिपोर्ट दर्ज करें',
    },
    track: {
      title: 'शिकायत की स्थिति ट्रैक करें',
      subtitle: 'अपनी CleanStreet शिकायत आईडी (जैसे CS-PUNE-2026-0001) दर्ज करें।',
      placeholder: 'शिकायत आईडी दर्ज करें (उदा. CS-PUNE-2026-0001)',
      searchBtn: 'स्थिति देखें',
      timelineTitle: 'प्रगति समयरेखा',
      statuses: {
        submitted: 'शिकायत दर्ज',
        email_pending: 'ईमेल लंबित',
        forwarded: 'PMC को अग्रेषित',
        email_failed: 'ईमेल विफल',
        in_progress: 'प्रगति पर',
        resolved: 'समाधान पूर्ण',
      },
    },
    map: {
      title: 'लाइव पुणे कचरा मानचित्र',
      subtitle: 'पुणे के विभिन्न क्षेत्रों में दर्ज स्वच्छता शिकायतें और कचरा हॉटस्पॉट देखें।',
      allCategories: 'सभी श्रेणियां',
      allStatuses: 'सभी स्थितियां',
      reported: 'दर्ज',
      inProgress: 'प्रगति पर',
      resolved: 'सुलझा हुआ',
      hotspotToggle: 'कचरा हॉटस्पॉट दिखाएं',
      privacyNotice: 'गोपनीयता के लिए नागरिकों की निजी जानकारी छिपाई जाती है। मॉडरेशन के बाद ही फ़ोटो सार्वजनिक दिखती हैं।',
    },
    impact: {
      title: 'पुणे समुदाय प्रभाव',
      subtitle: 'पुणे में नागरिक भागीदारी, प्रमुख कचरा श्रेणियों और मासिक स्वच्छता प्रगति के वास्तविक डेटाबेस आंकड़े।',
      resolutionRate: 'समाधान दर',
      areasCovered: 'पुणे के कवर क्षेत्र',
      categoryChartTitle: 'सबसे अधिक दर्ज कचरा श्रेणियां',
      monthlyChartTitle: 'मासिक स्वच्छता प्रगति',
      hotspotsTitle: 'अधिक शिकायत वाले क्षेत्र',
    },
    categories: {
      'Garbage on roads': 'सड़कों पर कचरा',
      'Garbage on footpaths': 'फुटपाथ पर कचरा',
      'Overflowing dustbins': 'ओवरफ्लो होते डस्टबिन',
      'Plastic waste': 'प्लास्टिक कचरा',
      'Illegal dumping': 'अवैध कचरा डंपिंग',
      'Construction waste': 'निर्माण मलबा',
      'Drainage waste': 'नाली का कचरा',
      'Food waste': 'खाद्य कचरा',
      'Other cleanliness issues': 'अन्य स्वच्छता समस्याएं',
    },
  },
};
