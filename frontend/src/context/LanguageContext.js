import React, { createContext, useContext, useState } from 'react';

const T = {
  en: {
    // App
    appName: 'Omi Bhaiya Ki Dukan',
    tagline: '30+ Years of Trust, Love and Family Shopping.',
    location: 'Jagatpur, near Raebareli Chauraha, UP',
    search: 'Search sarees, kurtis, shirts...',

    // Nav
    home: 'Home', categories: 'Categories', wishlist: 'Wishlist',
    cart: 'Cart', profile: 'Profile',

    // Home sections
    shopByFloor: 'Shop by Floor', shopByCategory: 'Shop by Category',
    newArrivals: '✨ New Arrivals', bestSellers: '🏆 Best Sellers',
    trending: '🔥 Trending Now', specialOffers: 'Special Offers',
    customerLove: '💬 Customer Love', visitStore: '📍 Visit Our Store',
    budgetShopping: '💰 Budget Shopping',
    ourStory: '30+ Years of Trust & Family Tradition',
    storyText: 'More than 30 years of bringing families closer through fashion, trust and tradition.',

    // Floor names
    groundFloor: 'Ground Floor', firstFloor: 'First Floor',
    shopGroundFloor: 'Shop Ground Floor', shopFirstFloor: 'Shop First Floor',
    traditionalWear: 'Traditional Wear & Textiles',
    readymade: 'Readymade Clothing for All',
    groundFloorDesc: 'Sarees • Lehengas • Dress Materials',
    firstFloorDesc: 'Men • Women • Kids Readymade',
    ownerLabel: 'Owner',

    // Product actions
    addToCart: 'Add to Cart', buyNow: 'Buy Now',
    addToWishlist: 'Add to Wishlist', outOfStock: 'Out of Stock',
    inStock: 'In Stock', quickAdd: 'Quick Add',

    // Product labels
    newLabel: 'New', bestsellerLabel: 'Bestseller',
    trendingLabel: 'Trending', offerLabel: 'Offer', soldOut: 'Sold Out',

    // Product detail tabs
    description: 'Description', details: 'Details',
    delivery: 'Delivery', reviews: 'Reviews',

    // Attributes
    sizeLabel: 'Size', colourLabel: 'Colour',
    quantityLabel: 'Quantity', priceLabel: 'Price',
    fabricLabel: 'Fabric', occasionLabel: 'Occasion',

    // Product detail
    similarProducts: 'Similar Products',
    whatsappEnquiry: 'Enquire on WhatsApp',
    deliveryAvailable: '✓ Delivery available. Contact store to confirm.',
    checkDelivery: 'Check Delivery Availability',
    enterPin: 'Enter PIN code (e.g. 229001)',
    checkBtn: 'Check',
    returnPolicy: '7-Day Returns',
    returnDesc: 'Unused items with original tags can be returned within 7 days.',
    secureShop: 'Secure Shopping',
    secureDesc: 'Your payments and information are always secure.',

    // Cart
    myCart: 'My Cart', itemsLabel: 'items',
    subtotal: 'Subtotal', deliveryCharge: 'Delivery Charge',
    free: 'FREE', totalAmount: 'Total Amount',
    applyCoupon: 'Apply Coupon', enterCoupon: 'Enter coupon code',
    applyBtn: 'Apply', proceedCheckout: 'Proceed to Checkout',
    continueShopping: 'Continue Shopping', cartEmpty: 'Your cart is empty',
    startShopping: 'Start Shopping', pleaseLogin: 'Please log in',
    loginToView: 'Log in to view and manage your cart.',
    priceSummary: 'Price Summary', couponDiscount: 'Coupon Discount',
    freeDeliveryMsg: '🎉 Free delivery on your order!',
    savingsMsg: "You're saving", onOrder: 'on this order!',
    removeCoupon: 'Remove',

    // Checkout
    checkout: 'Checkout', deliveryAddress: 'Delivery Address',
    reviewOrder: 'Review Order', selectPayment: 'Select Payment',
    placeOrder: 'Place Order', orderConfirmed: 'Order Placed! 🎉',
    orderIdLabel: 'Your Order ID:',
    savedAddressesLabel: 'Saved Addresses',
    addNewAddress: '+ Add New Address',
    fullName: 'Full Name *', phoneLabel: 'Phone Number *',
    address1: 'Address Line 1 *', address2: 'Address Line 2 (optional)',
    cityLabel: 'City *', stateLabel: 'State *', pincodeLabel: 'PIN Code *',
    continueDelivery: 'Continue to Delivery →',
    continuePayment: 'Continue to Payment →',
    deliveryOption: 'Delivery Option',
    standardDelivery: 'Standard Delivery', expressDelivery: 'Express Delivery',
    storePickup: 'Store Pickup',
    stdDays: '3–5 days delivery', expDays: '1–2 days (₹100 extra)',
    pickupFree: 'Pick up from store (Free)',
    storeAddress: 'Store Address:', storeHoursLabel: 'Hours:',
    pickupConfirm: 'Pickup from:', orderSummary: 'Order Summary',
    cod: 'Cash on Delivery', upi: 'UPI',
    cardNet: 'Card / Net Banking', whatsappOrder: 'WhatsApp Order',
    codDesc: 'Pay when order arrives', upiDesc: 'PhonePe, GPay, Paytm',
    cardDesc: 'Debit / Credit Card', waDesc: 'Complete on WhatsApp',
    securePayment: '🔒 Your payment and information are secure.',
    orderViaWa: 'Order via WhatsApp',
    trackInOrders: 'Track your order in My Orders section.',

    // Orders
    myOrders: 'My Orders', allOrders: 'All Orders',
    trackOrder: 'Track Order', cancelOrder: 'Cancel Order',
    returnRequest: 'Request Return',
    noOrders: 'No orders yet', noOrdersDesc: 'Your placed orders will appear here.',
    orderPlaced: 'Order Placed', confirmed: 'Confirmed',
    processing: 'Processing', packed: 'Packed',
    shipped: 'Shipped', outForDelivery: 'Out for Delivery',
    delivered: 'Delivered', cancelled: 'Cancelled',
    returnRequested: 'Return Requested', returned: 'Returned',
    refundInitiated: 'Refund Initiated', refunded: 'Refunded',
    orderTimeline: 'Order Timeline', orderItems: 'Items Ordered',
    customerInfo: 'Customer', paymentInfo: 'Payment',
    updateStatus: 'Update Status', contactStore: 'Contact Store',

    // Wishlist
    wishlistEmpty: 'Your wishlist is empty',
    wishlistDesc: 'Save products you love by tapping the ♥ icon.',
    exploreProducts: 'Explore Products',
    moveToCartBtn: 'Move to Cart',

    // Profile
    editProfile: 'Edit Profile', savedAddresses: 'Saved Addresses',
    notifications: 'Notifications', logout: 'Log Out',
    login: 'Login', register: 'Register',
    myAccount: 'My Account', helpSupport: 'Help & Support',
    aboutUs: 'About Us', contactUs: 'Contact Us',
    privacyPolicy: 'Privacy Policy', termsConditions: 'Terms & Conditions',
    returnPolicy2: 'Return Policy', faq: 'FAQ',
    whatsappSupport: 'WhatsApp Support',
    leaveReview: 'Leave a Store Review',
    leaveReviewDesc: 'Share your experience with Omi Bhaiya Ki Dukan',

    // Store / Visit
    visitOurStore: 'Visit Our Store',
    getDirections: 'Get Directions in Google Maps',
    storeHours: 'Store Hours', callNow: 'Call Now',
    whatsapp: 'WhatsApp', copyAddress: 'Copy Address',
    addressCopied: 'Address copied!',
    openHours: 'Open: Mon–Sun, 9:00 AM – 9:00 PM',
    groundFloorStore: 'Ground Floor – Shri Shakti Vastralaya',
    firstFloorStore: 'First Floor – Arpit Gupta Parivar Collections',
    mapNote: 'Use the button above to find us on Google Maps.',

    // Review
    rateExperience: 'Rate Your Experience',
    writeReview: 'Write a Review', submitReview: 'Submit Review',
    thankYou: 'Thank You! 🙏',
    selectFloor: 'Which floor did you visit?',
    yourRating: 'Your Rating *', yourReview: 'Your Review *',
    yourName: 'Your Name (Optional)',
    poor: 'Poor', fair: 'Fair', good: 'Good',
    veryGood: 'Very Good', excellent: 'Excellent',
    bothFloors: 'Both Floors', bothFloorsDesc: 'Overall Experience',
    reviewPending: 'Your review will appear after admin approval.',
    shareGoogle: '⭐ Also share on Google Reviews',
    googleReviewNote: 'Help others find us on Google Maps!',
    googleReviewBtn: 'Leave Google Review ⭐',
    googleSearchNote: 'Search "Shri Shakti Vastralaya Jagatpur" on Google Maps.',

    // Filters / Sort
    sortBy: 'Sort', filtersBtn: 'Filters',
    recommended: 'Recommended', priceLowHigh: 'Price: Low to High',
    priceHighLow: 'Price: High to Low', newestFirst: 'Newest First',
    bestSelling: 'Best Selling', highestRated: 'Highest Rated',
    noProducts: 'No products found', clearFilters: 'Clear Filters',
    priceRange: 'Price Range', ratingFilter: 'Minimum Rating',
    occasionFilter: 'Occasion', fabricFilter: 'Fabric',
    colourFilter: 'Colour', sizeFilter: 'Size',
    availabilityFilter: 'Availability', inStockOnly: 'In Stock Only',
    productType: 'Product Type', newArrivalFilter: 'New Arrival',
    bestsellerFilter: 'Bestseller', trendingFilter: 'Trending',
    onOfferFilter: 'On Offer', resetAll: 'Reset All',
    applyFilters: 'Apply Filters',
    under499: 'Under ₹499',

    // Misc
    off: '% off', save: 'Save', cancel: 'Cancel',
    back: 'Back', viewAll: 'View All',
    addedToCart: 'Added to cart! 🛒',
    addedWishlist: 'Added to wishlist ❤️',
    removed: 'Removed.',
    loading: 'Loading...', error: 'Something went wrong',
    retry: 'Try Again', noResult: 'No results found',
    suggestions: 'Suggestions',
    recentSearches: 'Recent Searches', popularSearches: 'Popular Searches',
    clearSearch: 'Clear',
  },

  hi: {
    // App
    appName: 'ओमी भैया की दुकान',
    tagline: '३०+ साल का विश्वास, प्यार और पारिवारिक खरीदारी।',
    location: 'जगतपुर, रायबरेली चौराहे के पास, UP',
    search: 'साड़ी, कुर्ती, शर्ट खोजें...',

    // Nav
    home: 'होम', categories: 'श्रेणियाँ', wishlist: 'पसंद',
    cart: 'कार्ट', profile: 'प्रोफाइल',

    // Home sections
    shopByFloor: 'फ्लोर के अनुसार खरीदें', shopByCategory: 'श्रेणी के अनुसार खरीदें',
    newArrivals: '✨ नई आमद', bestSellers: '🏆 बेस्ट सेलर',
    trending: '🔥 ट्रेंडिंग', specialOffers: 'विशेष ऑफर',
    customerLove: '💬 ग्राहकों का प्यार', visitStore: '📍 हमारी दुकान आएं',
    budgetShopping: '💰 बजट शॉपिंग',
    ourStory: '३०+ साल का विश्वास और पारिवारिक परंपरा',
    storyText: '३० से अधिक वर्षों से फैशन, विश्वास और परंपरा के माध्यम से परिवारों को एक साथ लाना।',

    // Floor names
    groundFloor: 'ग्राउंड फ्लोर', firstFloor: 'पहला मंजिल',
    shopGroundFloor: 'ग्राउंड फ्लोर से खरीदें', shopFirstFloor: 'पहले मंजिल से खरीदें',
    traditionalWear: 'पारंपरिक वस्त्र और कपड़े',
    readymade: 'सभी के लिए रेडीमेड कपड़े',
    groundFloorDesc: 'साड़ी • लहंगा • ड्रेस मटेरियल',
    firstFloorDesc: 'पुरुष • महिला • बच्चे रेडीमेड',
    ownerLabel: 'मालिक',

    // Product actions
    addToCart: 'कार्ट में जोड़ें', buyNow: 'अभी खरीदें',
    addToWishlist: 'पसंद में जोड़ें', outOfStock: 'स्टॉक में नहीं',
    inStock: 'स्टॉक में है', quickAdd: 'जल्दी जोड़ें',

    // Product labels
    newLabel: 'नया', bestsellerLabel: 'बेस्टसेलर',
    trendingLabel: 'ट्रेंडिंग', offerLabel: 'ऑफर', soldOut: 'खत्म',

    // Product detail tabs
    description: 'विवरण', details: 'जानकारी',
    delivery: 'डिलीवरी', reviews: 'समीक्षाएं',

    // Attributes
    sizeLabel: 'साइज़', colourLabel: 'रंग',
    quantityLabel: 'मात्रा', priceLabel: 'कीमत',
    fabricLabel: 'कपड़ा', occasionLabel: 'अवसर',

    // Product detail
    similarProducts: 'मिलते-जुलते उत्पाद',
    whatsappEnquiry: 'WhatsApp पर पूछें',
    deliveryAvailable: '✓ डिलीवरी उपलब्ध है। दुकान से पुष्टि करें।',
    checkDelivery: 'डिलीवरी उपलब्धता जांचें',
    enterPin: 'PIN कोड डालें (जैसे 229001)',
    checkBtn: 'जांचें',
    returnPolicy: '७ दिन वापसी',
    returnDesc: 'मूल टैग के साथ अनउपयोग किए उत्पाद ७ दिन में वापस करें।',
    secureShop: 'सुरक्षित खरीदारी',
    secureDesc: 'आपका भुगतान और जानकारी हमेशा सुरक्षित है।',

    // Cart
    myCart: 'मेरा कार्ट', itemsLabel: 'सामान',
    subtotal: 'उप-कुल', deliveryCharge: 'डिलीवरी शुल्क',
    free: 'मुफ्त', totalAmount: 'कुल राशि',
    applyCoupon: 'कूपन लगाएं', enterCoupon: 'कूपन कोड डालें',
    applyBtn: 'लगाएं', proceedCheckout: 'चेकआउट करें',
    continueShopping: 'खरीदारी जारी रखें', cartEmpty: 'आपका कार्ट खाली है',
    startShopping: 'खरीदारी शुरू करें', pleaseLogin: 'लॉगिन करें',
    loginToView: 'कार्ट देखने के लिए लॉगिन करें।',
    priceSummary: 'मूल्य सारांश', couponDiscount: 'कूपन छूट',
    freeDeliveryMsg: '🎉 आपके ऑर्डर पर मुफ्त डिलीवरी!',
    savingsMsg: 'आप बचा रहे हैं', onOrder: 'इस ऑर्डर पर!',
    removeCoupon: 'हटाएं',

    // Checkout
    checkout: 'चेकआउट', deliveryAddress: 'डिलीवरी पता',
    reviewOrder: 'ऑर्डर समीक्षा', selectPayment: 'भुगतान चुनें',
    placeOrder: 'ऑर्डर करें', orderConfirmed: 'ऑर्डर हो गया! 🎉',
    orderIdLabel: 'आपका ऑर्डर नंबर:',
    savedAddressesLabel: 'सेव पते',
    addNewAddress: '+ नया पता जोड़ें',
    fullName: 'पूरा नाम *', phoneLabel: 'फोन नंबर *',
    address1: 'पता लाइन 1 *', address2: 'पता लाइन 2 (वैकल्पिक)',
    cityLabel: 'शहर *', stateLabel: 'राज्य *', pincodeLabel: 'PIN कोड *',
    continueDelivery: 'डिलीवरी चुनें →',
    continuePayment: 'भुगतान चुनें →',
    deliveryOption: 'डिलीवरी विकल्प',
    standardDelivery: 'सामान्य डिलीवरी', expressDelivery: 'एक्सप्रेस डिलीवरी',
    storePickup: 'दुकान से उठाएं',
    stdDays: '३–५ दिन में डिलीवरी', expDays: '१–२ दिन (₹१०० अतिरिक्त)',
    pickupFree: 'दुकान से उठाएं (मुफ्त)',
    storeAddress: 'दुकान का पता:', storeHoursLabel: 'समय:',
    pickupConfirm: 'यहाँ से उठाएं:', orderSummary: 'ऑर्डर सारांश',
    cod: 'कैश ऑन डिलीवरी', upi: 'UPI',
    cardNet: 'कार्ड / नेट बैंकिंग', whatsappOrder: 'WhatsApp ऑर्डर',
    codDesc: 'सामान आने पर भुगतान करें', upiDesc: 'PhonePe, GPay, Paytm',
    cardDesc: 'डेबिट / क्रेडिट कार्ड', waDesc: 'WhatsApp पर ऑर्डर पूरा करें',
    securePayment: '🔒 आपका भुगतान और जानकारी सुरक्षित है।',
    orderViaWa: 'WhatsApp पर ऑर्डर करें',
    trackInOrders: 'मेरे ऑर्डर में ट्रैक करें।',

    // Orders
    myOrders: 'मेरे ऑर्डर', allOrders: 'सभी ऑर्डर',
    trackOrder: 'ऑर्डर ट्रैक करें', cancelOrder: 'ऑर्डर रद्द करें',
    returnRequest: 'वापसी अनुरोध',
    noOrders: 'अभी कोई ऑर्डर नहीं', noOrdersDesc: 'आपके ऑर्डर यहां दिखेंगे।',
    orderPlaced: 'ऑर्डर हुआ', confirmed: 'पुष्टि हुई',
    processing: 'प्रक्रिया में', packed: 'पैक हुआ',
    shipped: 'भेजा गया', outForDelivery: 'डिलीवरी पर',
    delivered: 'डिलीवर हुआ', cancelled: 'रद्द हुआ',
    returnRequested: 'वापसी अनुरोध', returned: 'वापस हुआ',
    refundInitiated: 'रिफंड शुरू', refunded: 'रिफंड हुआ',
    orderTimeline: 'ऑर्डर की स्थिति', orderItems: 'ऑर्डर किए सामान',
    customerInfo: 'ग्राहक', paymentInfo: 'भुगतान',
    updateStatus: 'स्थिति अपडेट करें', contactStore: 'दुकान से संपर्क',

    // Wishlist
    wishlistEmpty: 'पसंद सूची खाली है',
    wishlistDesc: 'दिल ♥ टैप करके उत्पाद सेव करें।',
    exploreProducts: 'उत्पाद देखें',
    moveToCartBtn: 'कार्ट में ले जाएं',

    // Profile
    editProfile: 'प्रोफाइल बदलें', savedAddresses: 'सेव पते',
    notifications: 'सूचनाएं', logout: 'लॉग आउट',
    login: 'लॉगिन', register: 'रजिस्टर',
    myAccount: 'मेरा अकाउंट', helpSupport: 'मदद और सहायता',
    aboutUs: 'हमारे बारे में', contactUs: 'संपर्क करें',
    privacyPolicy: 'गोपनीयता नीति', termsConditions: 'नियम और शर्तें',
    returnPolicy2: 'वापसी नीति', faq: 'अक्सर पूछे जाने वाले प्रश्न',
    whatsappSupport: 'WhatsApp सहायता',
    leaveReview: 'दुकान की समीक्षा दें',
    leaveReviewDesc: 'ओमी भैया की दुकान का अनुभव साझा करें',

    // Store / Visit
    visitOurStore: 'हमारी दुकान आएं',
    getDirections: 'Google Maps में रास्ता देखें',
    storeHours: 'दुकान का समय', callNow: 'अभी कॉल करें',
    whatsapp: 'WhatsApp', copyAddress: 'पता कॉपी करें',
    addressCopied: 'पता कॉपी हो गया!',
    openHours: 'खुला: सोम–रवि, सुबह ९ – रात ९ बजे',
    groundFloorStore: 'ग्राउंड फ्लोर – श्री शक्ति वस्त्रालय',
    firstFloorStore: 'पहला मंजिल – अर्पित गुप्ता परिवार कलेक्शन',
    mapNote: 'ऊपर दिए बटन से Google Maps पर हमें खोजें।',

    // Review
    rateExperience: 'अपना अनुभव बताएं',
    writeReview: 'समीक्षा लिखें', submitReview: 'समीक्षा भेजें',
    thankYou: 'धन्यवाद! 🙏',
    selectFloor: 'आप किस मंजिल पर गए?',
    yourRating: 'आपकी रेटिंग *', yourReview: 'आपकी समीक्षा *',
    yourName: 'आपका नाम (वैकल्पिक)',
    poor: 'खराब', fair: 'ठीक', good: 'अच्छा',
    veryGood: 'बहुत अच्छा', excellent: 'बेहतरीन',
    bothFloors: 'दोनों मंजिल', bothFloorsDesc: 'पूरा अनुभव',
    reviewPending: 'एडमिन की मंजूरी के बाद समीक्षा दिखेगी।',
    shareGoogle: '⭐ Google Reviews पर भी शेयर करें',
    googleReviewNote: 'आपकी Google समीक्षा से दूसरे लोग हमें ढूंढ सकते हैं!',
    googleReviewBtn: 'Google पर समीक्षा दें ⭐',
    googleSearchNote: '"Shri Shakti Vastralaya Jagatpur" Google Maps पर खोजें।',

    // Filters / Sort
    sortBy: 'क्रम', filtersBtn: 'फिल्टर',
    recommended: 'सुझाया गया', priceLowHigh: 'कीमत: कम से ज्यादा',
    priceHighLow: 'कीमत: ज्यादा से कम', newestFirst: 'नया पहले',
    bestSelling: 'सबसे ज्यादा बिका', highestRated: 'सबसे अच्छी रेटिंग',
    noProducts: 'कोई उत्पाद नहीं मिला', clearFilters: 'फिल्टर हटाएं',
    priceRange: 'कीमत सीमा', ratingFilter: 'न्यूनतम रेटिंग',
    occasionFilter: 'अवसर', fabricFilter: 'कपड़ा',
    colourFilter: 'रंग', sizeFilter: 'साइज़',
    availabilityFilter: 'उपलब्धता', inStockOnly: 'केवल स्टॉक में',
    productType: 'उत्पाद प्रकार', newArrivalFilter: 'नई आमद',
    bestsellerFilter: 'बेस्टसेलर', trendingFilter: 'ट्रेंडिंग',
    onOfferFilter: 'ऑफर में', resetAll: 'सभी हटाएं',
    applyFilters: 'फिल्टर लगाएं',
    under499: '₹४९९ से कम',

    // Misc
    off: '% छूट', save: 'सेव', cancel: 'रद्द',
    back: 'वापस', viewAll: 'सभी देखें',
    addedToCart: 'कार्ट में जोड़ा! 🛒',
    addedWishlist: 'पसंद में जोड़ा ❤️',
    removed: 'हटाया।',
    loading: 'लोड हो रहा है...', error: 'कुछ गलत हुआ',
    retry: 'दोबारा कोशिश', noResult: 'कोई परिणाम नहीं',
    suggestions: 'सुझाव',
    recentSearches: 'हाल की खोज', popularSearches: 'लोकप्रिय खोज',
    clearSearch: 'हटाएं',
  },
};

const LanguageContext = createContext(null);

export const LanguageProvider = ({ children }) => {
  const [lang, setLang] = useState(() => localStorage.getItem('appLang') || 'en');

  const switchLang = (l) => {
    setLang(l);
    localStorage.setItem('appLang', l);
  };

  // t() always returns a string — never crashes
  const t = (key) => T[lang]?.[key] ?? T.en?.[key] ?? key;

  return (
    <LanguageContext.Provider value={{ lang, switchLang, t, isHindi: lang === 'hi' }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLang = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLang must be inside LanguageProvider');
  return ctx;
};
