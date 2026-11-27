import type { ScamType } from './classify'
import type { LangId } from './languages'
import { amountWords, groupedDigits, spokenDigits, type AppName } from './parse'
import type { Complaint } from './storage'

export type Line = { display: string; speech: string }

const L = (display: string, speech = display): Line => ({ display, speech })

/**
 * One line in all four languages. Hinglish shows `roman` but speaks the Devanagari Hindi
 * (`hiSpeech`), because a hi-IN voice reads Roman Hindi badly.
 */
const e = (hi: string, roman: string, en: string, mr: string, hiSpeech = hi, mrSpeech = mr) => ({
  hi: L(hi, hiSpeech),
  hinglish: L(roman, hiSpeech),
  en: L(en),
  mr: L(mr, mrSpeech),
})

// Every user-facing line.
export const T = {
  // ----- home -----
  tagline: e('रुको। पहले पूछो।', 'Ruko. Pehle poocho.', 'Stop. Ask first.', 'थांबा. आधी विचारा.'),
  micLabel: e('रुको, बोलिए क्या हुआ', 'Ruko, boliye kya hua', 'Tap and tell me what happened', 'थांबा, काय झालं ते सांगा'),
  micAnswer: e('माइक दबाकर जवाब दीजिए', 'Mic dabakar jawab dijiye', 'Tap the mic to answer', 'माइक दाबून उत्तर द्या'),
  listening: e('सुन रहा हूँ...', 'Sun raha hoon...', 'Listening...', 'ऐकत आहे...'),
  thinking: e('समझ रहा हूँ...', 'Samajh raha hoon...', 'Thinking...', 'समजून घेत आहे...'),
  speaking: e('बोल रहा हूँ...', 'Bol raha hoon...', 'Speaking...', 'बोलत आहे...'),
  report: e('पैसे भेज दिए? तुरंत रिपोर्ट करें', 'Paise bhej diye? Turant report karein', 'Already sent money? Report it now', 'पैसे पाठवले? लगेच तक्रार करा'),
  typeHere: e('यहाँ लिखिए क्या हुआ', 'Yahan likhiye kya hua', 'Type what happened here', 'काय झालं ते इथे लिहा'),
  send: e('भेजिए', 'Bhejiye', 'Send', 'पाठवा'),
  settings: e('सेटिंग्स', 'Settings', 'Settings', 'सेटिंग्ज'),
  demoLink: e('डेमो देखिए', 'Demo dekhiye', 'Watch a demo', 'डेमो पाहा'),

  // ----- errors / retries -----
  unsupported: e(
    'इस ब्राउज़र में आवाज़ काम नहीं करती। Chrome खोलिए, या नीचे लिखिए।',
    'Is browser mein awaaz kaam nahi karti. Chrome kholiye, ya neeche likhiye.',
    "Voice doesn't work in this browser. Open Chrome, or type below.",
    'या ब्राउझरमध्ये आवाज चालत नाही. Chrome उघडा, किंवा खाली लिहा.',
    'इस ब्राउज़र में आवाज़ काम नहीं करती। क्रोम खोलिए, या नीचे लिखिए।',
    'या ब्राउझरमध्ये आवाज चालत नाही. क्रोम उघडा, किंवा खाली लिहा.',
  ),
  network: e('इंटरनेट नहीं है। नीचे के बटन दबाइए।', 'Internet nahi hai. Neeche ke button dabaiye.', 'No internet. Please use the buttons below.', 'इंटरनेट नाही. खालची बटणं दाबा.'),
  noSpeech: e('कुछ सुनाई नहीं दिया। फिर से बोलिए।', 'Kuch sunaai nahi diya. Phir se boliye.', "I didn't hear anything. Please speak again.", 'काही ऐकू आलं नाही. पुन्हा बोला.'),
  sorry: e(
    'माफ़ कीजिए, समझ नहीं आया। फ़ोन पास लाकर फिर से बोलिए।',
    'Maaf kijiye, samajh nahi aaya. Phone paas laakar phir se boliye.',
    "Sorry, I didn't understand. Hold the phone closer and speak again.",
    'माफ करा, समजलं नाही. फोन जवळ आणून पुन्हा बोला.',
  ),
  otherLang: e('दूसरी भाषा में बोलना है?', 'Doosri bhasha mein bolna hai?', 'Want to speak in another language?', 'दुसऱ्या भाषेत बोलायचं आहे?'),
  heardCheck: e("आपने कहा: '{text}'। सही है?", "Aapne kaha: '{text}'. Sahi hai?", "You said: '{text}'. Is that right?", "तुम्ही म्हणालात: '{text}'. बरोबर आहे?"),
  sayAgain: e('ठीक है, फिर से बोलिए।', 'Theek hai, phir se boliye.', 'Okay, please say it again.', 'ठीक आहे, पुन्हा बोला.'),

  // ----- home tap fallback -----
  tapHint: e('क्या हुआ? नीचे दबाइए।', 'Kya hua? Neeche dabaiye.', 'What happened? Tap one.', 'काय झालं? खाली दाबा.'),
  tapOtp: e('OTP या PIN माँगा', 'OTP ya PIN maanga', 'Asked for OTP or PIN', 'OTP किंवा PIN मागितला'),
  tapMoney: e('पैसे या QR माँगा', 'Paise ya QR maanga', 'Asked for money or a QR scan', 'पैसे किंवा QR मागितला'),
  tapApp: e('ऐप, लिंक या वीडियो कॉल', 'App, link ya video call', 'App, link or video call', 'ॲप, लिंक किंवा व्हिडिओ कॉल'),
  tapOther: e('कुछ और', 'Kuch aur', 'Something else', 'दुसरं काही'),

  // ----- understanding -----
  hangUp: e('पहले कॉल काट दीजिए।', 'Pehle call kaat dijiye.', 'First, hang up the call.', 'आधी कॉल कट करा.'),
  calm: e(
    'घबराइए मत। एक मिनट में कंप्लेंट तैयार करते हैं।',
    'Ghabraiye mat. Ek minute mein complaint taiyar karte hain.',
    "Don't panic. Let's get your complaint ready in a minute.",
    'घाबरू नका. एका मिनिटात तक्रार तयार करूया.',
  ),
  q1: e('क्या उसने OTP, PIN या पैसे माँगे?', 'Kya usne OTP, PIN ya paise maange?', 'Did they ask for an OTP, PIN or money?', 'त्यांनी OTP, PIN किंवा पैसे मागितले का?'),
  q2: e(
    'क्या उसने कोई ऐप डाउनलोड करने, लिंक खोलने, या वीडियो कॉल पर रहने को कहा?',
    'Kya usne koi app download karne, link kholne, ya video call pe rehne ko kaha?',
    'Did they ask you to download an app, open a link, or stay on a video call?',
    'त्यांनी एखादं ॲप डाउनलोड करायला, लिंक उघडायला, किंवा व्हिडिओ कॉलवर राहायला सांगितलं का?',
  ),
  yes: e('हाँ', 'Haan', 'Yes', 'हो'),
  no: e('नहीं', 'Nahi', 'No', 'नाही'),
  aiChecked: e('AI ने भी जाँचा', 'AI ne bhi jaancha', 'Also checked by AI', 'AI नेही तपासलं'),

  // ----- verdict -----
  fraudTitle: e('यह फ्रॉड है', 'Yeh fraud hai', 'This is a fraud', 'हा फ्रॉड आहे'),
  fraudLine: e(
    'अभी कॉल काट दीजिए। OTP या PIN किसी को मत बताइए।',
    'Abhi call kaat dijiye. OTP ya PIN kisi ko mat batayiye.',
    'Hang up now. Never tell anyone your OTP or PIN.',
    'आत्ताच कॉल कट करा. OTP किंवा PIN कोणालाही सांगू नका.',
  ),
  unsureTitle: e('पक्का नहीं कह सकते', 'Pakka nahi keh sakte', "We can't be sure", 'नक्की सांगता येत नाही'),
  unsureLine: e(
    'कॉल काटकर, कार्ड या बिल पर लिखे ऑफ़िशियल नंबर पर ख़ुद कॉल करके पूछिए।',
    'Call kaat kar, card ya bill pe likhe official number pe khud call karke poochiye.',
    'Hang up, then call the official number printed on your card or bill and ask them yourself.',
    'कॉल कट करा, आणि कार्ड किंवा बिलावरच्या अधिकृत नंबरवर स्वतः फोन करून विचारा.',
  ),
  reason_digital_arrest: e(
    'पुलिस या CBI कभी वीडियो कॉल पर अरेस्ट नहीं करती। डिजिटल अरेस्ट जैसी कोई चीज़ नहीं होती।',
    'Police ya CBI kabhi video call pe arrest nahi karti. Digital arrest jaisi koi cheez nahi hoti.',
    'Police or CBI never arrest anyone on a video call. There is no such thing as a digital arrest.',
    'पोलीस किंवा CBI कधीच व्हिडिओ कॉलवर अटक करत नाहीत. डिजिटल अरेस्ट असं काहीच नसतं.',
  ),
  reason_bank_otp_kyc: e(
    'बैंक कभी फ़ोन पर OTP, PIN या KYC नहीं माँगता।',
    'Bank kabhi phone pe OTP, PIN ya KYC nahi maangta.',
    'A bank never asks for your OTP, PIN or KYC over the phone.',
    'बँक कधीच फोनवर OTP, PIN किंवा KYC मागत नाही.',
  ),
  reason_electricity_cut: e(
    'बिजली विभाग पर्सनल नंबर से कॉल करके तुरंत पैसे नहीं माँगता।',
    'Bijli vibhag personal number se call karke turant paise nahi maangta.',
    'The electricity board never calls from a personal number demanding instant payment.',
    'वीज विभाग खासगी नंबरवरून कॉल करून लगेच पैसे मागत नाही.',
  ),
  reason_courier_customs: e(
    'कूरियर या कस्टम वाले फ़ोन पर पैसे या आधार डिटेल्स नहीं माँगते।',
    'Courier ya customs wale phone pe paise ya Aadhaar details nahi maangte.',
    'Courier or customs staff never ask for money or Aadhaar details over the phone.',
    'कुरिअर किंवा कस्टमवाले फोनवर पैसे किंवा आधारची माहिती मागत नाहीत.',
  ),
  reason_investment_or_job: e(
    'लाइक या टास्क करके कमाई वाली नौकरी फ्रॉड होती है।',
    'Like ya task karke kamaai wali naukri fraud hoti hai.',
    'Jobs that pay you to like videos or do tasks are frauds.',
    'लाइक किंवा टास्क करून कमाईची नोकरी फ्रॉड असते.',
  ),
  reason_wrong_transfer_refund: e(
    'गलती से पैसे भेजने की कहानी अक्सर फ्रॉड होती है। वापस भेजने से पहले बैंक से पूछिए।',
    'Galti se paise bhejne ki kahani aksar fraud hoti hai. Wapas bhejne se pehle bank se poochiye.',
    '"I sent you money by mistake" is a common fraud story. Ask your bank before sending anything back.',
    'चुकून पैसे पाठवल्याची गोष्ट बहुतेक वेळा फ्रॉड असते. परत पाठवण्याआधी बँकेला विचारा.',
  ),
  reason_relative_emergency: e(
    'घर के किसी के नाम पर पैसे माँगे तो पहले उन्हें ख़ुद कॉल कीजिए।',
    'Ghar ke kisi ke naam pe paise maange to pehle unhe khud call kijiye.',
    "If someone asks for money in a family member's name, call that person yourself first.",
    'घरच्या कोणाच्या नावाने पैसे मागितले तर आधी त्यांना स्वतः फोन करा.',
  ),
  reason_other: e(
    'अनजान कॉल पर OTP, PIN या पैसे कभी मत दीजिए।',
    'Anjaan call pe OTP, PIN ya paise kabhi mat dijiye.',
    'Never give an OTP, PIN or money to an unknown caller.',
    'अनोळखी कॉलवर OTP, PIN किंवा पैसे कधीच देऊ नका.',
  ),
  reportFromVerdict: e('पैसे भेज दिए? रिपोर्ट करें', 'Paise bhej diye? Report karein', 'Already sent money? Report it', 'पैसे पाठवले? तक्रार करा'),
  okBtn: e('ठीक है', 'Theek hai', 'Okay', 'ठीक आहे'),

  // ----- scam type names (card) -----
  scam_digital_arrest: e('डिजिटल अरेस्ट / पुलिस', 'Digital arrest / police', 'Digital arrest / fake police', 'डिजिटल अरेस्ट / पोलीस'),
  scam_bank_otp_kyc: e('बैंक / OTP / KYC', 'Bank / OTP / KYC', 'Bank / OTP / KYC', 'बँक / OTP / KYC'),
  scam_electricity_cut: e('बिजली बिल', 'Bijli bill', 'Electricity bill', 'वीज बिल'),
  scam_courier_customs: e('कूरियर / कस्टम', 'Courier / customs', 'Courier / customs', 'कुरिअर / कस्टम'),
  scam_investment_or_job: e('निवेश / नौकरी', 'Investment / naukri', 'Investment / job', 'गुंतवणूक / नोकरी'),
  scam_wrong_transfer_refund: e('गलती से पैसे / रिफ़ंड', 'Galti se paise / refund', 'Wrong transfer / refund', 'चुकून पैसे / रिफंड'),
  scam_relative_emergency: e('रिश्तेदार की इमरजेंसी', 'Rishtedaar ki emergency', 'Relative in trouble', 'नातेवाईकाची इमर्जन्सी'),
  scam_other: e('दूसरा फ्रॉड', 'Doosra fraud', 'Other fraud', 'इतर फ्रॉड'),

  // ----- report flow -----
  askAmount: e('कितने पैसे गए?', 'Kitne paise gaye?', 'How much money did you lose?', 'किती पैसे गेले?'),
  askTime: e(
    'कब भेजे? जैसे दस मिनट पहले, या आज सुबह।',
    'Kab bheje? Jaise das minute pehle, ya aaj subah.',
    'When did you send it? For example, ten minutes ago, or this morning.',
    'कधी पाठवले? उदाहरणार्थ दहा मिनिटांपूर्वी, किंवा आज सकाळी.',
  ),
  askApp: e(
    'कौन से ऐप से भेजे? PhonePe, Google Pay, Paytm या बैंक ऐप?',
    'Kaunse app se bheje? PhonePe, Google Pay, Paytm ya bank app?',
    'Which app did you use? PhonePe, Google Pay, Paytm or your bank app?',
    'कोणत्या ॲपने पाठवले? PhonePe, Google Pay, Paytm की बँक ॲप?',
  ),
  askUtr: e(
    'SMS में 12 अंकों का UTR नंबर आया होगा। उसे धीरे-धीरे पढ़कर सुनाइए।',
    'SMS mein 12 digit ka UTR number aaya hoga. Use dheere dheere padh kar sunaiye.',
    'Your SMS will have a 12-digit UTR number. Please read it out slowly.',
    'SMS मध्ये 12 अंकी UTR नंबर आला असेल. तो हळूहळू वाचून सांगा.',
  ),
  askCaller: e('जिसने कॉल किया, उसका नंबर बोलिए।', 'Jisne call kiya, uska number boliye.', 'Tell me the number that called you.', 'ज्यांनी कॉल केला, त्यांचा नंबर सांगा.'),
  confirmValue: e('{text}। सही है?', '{text}. Sahi hai?', '{text}. Is that right?', '{text}. बरोबर आहे?'),
  skipOk: e('कोई बात नहीं, बाद में SMS से देख लीजिए।', 'Koi baat nahi, baad mein SMS se dekh lijiye.', 'No problem, you can check the SMS later.', 'काही हरकत नाही, नंतर SMS मध्ये बघा.'),
  rupees: e('रुपये', 'rupaye', 'rupees', 'रुपये'),
  tNow: e('अभी', 'Abhi', 'Just now', 'आत्ताच'),
  tHalf: e('आधा घंटा पहले', 'Aadha ghanta pehle', 'Half an hour ago', 'अर्धा तास आधी'),
  tHours: e('1-2 घंटे पहले', '1-2 ghante pehle', '1-2 hours ago', '1-2 तासांपूर्वी'),
  tMorning: e('आज सुबह', 'Aaj subah', 'This morning', 'आज सकाळी'),
  tYesterday: e('कल', 'Kal', 'Yesterday', 'काल'),
  appBank: e('बैंक ऐप', 'Bank app', 'Bank app', 'बँक ॲप'),
  appOther: e('कोई और', 'Koi aur', 'Other', 'इतर'),
  skipBtn: e('पता नहीं', 'Pata nahi', "Don't know", 'माहित नाही'),
  numberHere: e('यहाँ नंबर लिखिए या SMS पेस्ट कीजिए', 'Yahan number likhiye ya SMS paste kijiye', 'Type the number or paste the SMS', 'इथे नंबर लिहा किंवा SMS पेस्ट करा'),

  // ----- complaint card -----
  cardTitle: e('कंप्लेंट तैयार है', 'Complaint taiyar hai', 'Your complaint is ready', 'तक्रार तयार आहे'),
  cardSpeech: e(
    'कंप्लेंट तैयार है। अभी 1930 पर कॉल कीजिए और यह डिटेल्स बताइए। अपने बैंक को भी तुरंत कॉल कीजिए।',
    'Complaint taiyar hai. Abhi 1930 pe call kijiye aur yeh details batayiye. Apne bank ko bhi turant call kijiye.',
    'Your complaint is ready. Call 1930 now and give them these details. Call your bank right away too.',
    'तक्रार तयार आहे. आत्ताच 1930 वर फोन करा आणि ही माहिती सांगा. तुमच्या बँकेलाही लगेच फोन करा.',
    'कंप्लेंट तैयार है। अभी 1 9 3 0 पर कॉल कीजिए और यह डिटेल्स बताइए। अपने बैंक को भी तुरंत कॉल कीजिए।',
    'तक्रार तयार आहे. आत्ताच 1 9 3 0 वर फोन करा आणि ही माहिती सांगा. तुमच्या बँकेलाही लगेच फोन करा.',
  ),
  lblScam: e('फ्रॉड का प्रकार', 'Fraud ka type', 'Type of fraud', 'फ्रॉडचा प्रकार'),
  lblAmount: e('रकम', 'Rakam', 'Amount', 'रक्कम'),
  lblTime: e('तारीख़ और समय', 'Taareekh aur samay', 'Date and time', 'तारीख आणि वेळ'),
  lblApp: e('पेमेंट ऐप', 'Payment app', 'Payment app', 'पेमेंट ॲप'),
  lblUtr: e('UTR नंबर', 'UTR number', 'UTR number', 'UTR नंबर'),
  lblCaller: e('कॉल करने वाले का नंबर', 'Call karne wale ka number', "Caller's number", 'कॉल करणाऱ्याचा नंबर'),
  notProvided: e('नहीं दिया', 'Nahi diya', 'Not provided', 'दिला नाही'),
  forOperator: e('1930 ऑपरेटर के लिए (अंग्रेज़ी में)', '1930 operator ke liye (English mein)', 'For the 1930 operator', '1930 ऑपरेटरसाठी (इंग्रजीत)'),
  call1930: e('1930 पर कॉल करें', '1930 pe call karein', 'Call 1930', '1930 वर कॉल करा'),
  copyComplaint: e('कंप्लेंट कॉपी करें', 'Complaint copy karein', 'Copy complaint', 'तक्रार कॉपी करा'),
  copied: e('कॉपी हो गया', 'Copy ho gaya', 'Copied', 'कॉपी झालं'),
  openPortal: e('cybercrime.gov.in खोलें', 'cybercrime.gov.in kholein', 'Open cybercrime.gov.in', 'cybercrime.gov.in उघडा'),
  whatsappFamily: e('घर वालों को WhatsApp करें', 'Ghar walon ko WhatsApp karein', 'WhatsApp my family', 'घरच्यांना WhatsApp करा'),
  waMessage: e(
    'मेरे साथ साइबर फ्रॉड हुआ है। 1930 पर कंप्लेंट करनी है। डिटेल्स नीचे हैं:',
    'Mere saath cyber fraud hua hai. 1930 pe complaint karni hai. Details neeche hain:',
    'I have been hit by a cyber fraud and am reporting it to 1930. Details below:',
    'माझ्यासोबत सायबर फ्रॉड झाला आहे. 1930 वर तक्रार करायची आहे. माहिती खाली आहे:',
  ),
  footer: e(
    'Ruko ख़ुद कंप्लेंट फ़ाइल नहीं करता। यह डिटेल्स 1930 या cybercrime.gov.in पर दीजिए।',
    'Ruko khud complaint file nahi karta. Yeh details 1930 ya cybercrime.gov.in par dijiye.',
    'Ruko does not file the complaint for you. Give these details to 1930 or cybercrime.gov.in.',
    'Ruko स्वतः तक्रार दाखल करत नाही. ही माहिती 1930 किंवा cybercrime.gov.in वर द्या.',
  ),

  // ----- shell -----
  help1930: e('मदद: 1930', 'Madad: 1930', 'Help: 1930', 'मदत: 1930'),
  startOver: e('शुरू से', 'Shuru se', 'Start over', 'पुन्हा सुरुवात'),

  // ----- wide-screen side panel -----
  sideLead: e(
    'अजीब कॉल आया? बोलकर पूछिए। Ruko बताएगा कि यह फ्रॉड तो नहीं।',
    'Ajeeb call aaya? Bolkar poochiye. Ruko batayega ki yeh fraud toh nahi.',
    'Got a strange call? Just say what happened. Ruko tells you if it looks like a scam.',
    'विचित्र कॉल आला? बोलून विचारा. हा फ्रॉड तर नाही ना, ते Ruko सांगेल.',
  ),
  how1: e(
    'बटन दबाइए और बोलिए क्या हुआ: हिंदी, Hinglish, English या मराठी में।',
    'Button dabaiye aur boliye kya hua: Hindi, Hinglish, English ya Marathi mein.',
    'Tap once and say what happened, in Hindi, Hinglish, English or Marathi.',
    'बटण दाबा आणि काय झालं ते सांगा: हिंदी, Hinglish, English किंवा मराठीत.',
  ),
  how2: e(
    'Ruko बताता है: "यह फ्रॉड है" या "पक्का नहीं कह सकते"। वह कभी "सुरक्षित" नहीं कहता।',
    'Ruko batata hai: "Yeh fraud hai" ya "Pakka nahi keh sakte". Woh kabhi "safe" nahi kehta.',
    'Ruko says "This is a fraud" or "We can\'t be sure". It never says "safe".',
    'Ruko सांगतो: "हा फ्रॉड आहे" किंवा "नक्की सांगता येत नाही". तो कधीही "सुरक्षित" म्हणत नाही.',
  ),
  how3: e(
    'पैसे चले गए? पाँच छोटे सवाल, और 1930 के लिए कंप्लेंट तैयार।',
    'Paise chale gaye? Paanch chhote sawaal, aur 1930 ke liye complaint taiyar.',
    'Already paid? Five short questions and your complaint for 1930 is ready.',
    'पैसे गेले? पाच छोटे प्रश्न, आणि 1930 साठी तक्रार तयार.',
  ),
  privacyNote: e(
    'कोई अकाउंट नहीं, कॉल की कोई रिकॉर्डिंग नहीं। सेव की गई कंप्लेंट इसी डिवाइस में रहती हैं।',
    'Koi account nahi, call ki koi recording nahi. Save ki gayi complaints isi device mein rehti hain.',
    'No account and no call recording. Saved complaints stay on this device.',
    'अकाउंट नाही, कॉलचं रेकॉर्डिंग नाही. सेव्ह केलेल्या तक्रारी याच डिव्हाइसमध्ये राहतात.',
  ),

  // ----- demo -----
  demoTitle: e('एक कहानी चुनिए', 'Ek kahani chuniye', 'Pick a story', 'एक गोष्ट निवडा'),
  demo1: e('बैंक का OTP कॉल (हिंदी)', 'Bank ka OTP call (Hindi)', 'Bank OTP call (Hindi)', 'बँकेचा OTP कॉल (हिंदी)'),
  demo2: e('डिजिटल अरेस्ट (Hinglish)', 'Digital arrest (Hinglish)', 'Digital arrest (Hinglish)', 'डिजिटल अरेस्ट (Hinglish)'),
  demo3: e('बिजली बिल, पैसे चले गए (मराठी)', 'Bijli bill, paise chale gaye (Marathi)', 'Electricity bill, money sent (Marathi)', 'वीज बिल, पैसे गेले (मराठी)'),

  // ----- settings -----
  language: e('भाषा', 'Bhasha', 'Language', 'भाषा'),
  family: e('घर का एक सदस्य', 'Ghar ka ek sadasya', 'A family member', 'घरचा एक सदस्य'),
  familyName: e('नाम', 'Naam', 'Name', 'नाव'),
  familyPhone: e('WhatsApp नंबर (10 अंक)', 'WhatsApp number (10 digit)', 'WhatsApp number (10 digits)', 'WhatsApp नंबर (10 अंकी)'),
  save: e('सेव करें', 'Save karein', 'Save', 'सेव्ह करा'),
  saved: e('सेव हो गया', 'Save ho gaya', 'Saved', 'सेव्ह झालं'),
  phoneInvalid: e('10 अंकों का सही मोबाइल नंबर लिखिए', '10 digit ka sahi mobile number likhiye', 'Enter a valid 10-digit mobile number', '10 अंकी बरोबर मोबाइल नंबर लिहा'),
  history: e('पुरानी कंप्लेंट', 'Purani complaints', 'Past complaints', 'जुन्या तक्रारी'),
  noHistory: e('अभी कोई कंप्लेंट नहीं', 'Abhi koi complaint nahi', 'No complaints yet', 'अजून कोणतीही तक्रार नाही'),
  clearAll: e('सब मिटाएँ', 'Sab mitaayein', 'Delete all', 'सगळं पुसा'),
  clearConfirm: e('पक्का? हाँ, सब मिटाएँ', 'Pakka? Haan, sab mitaayein', 'Sure? Yes, delete all', 'नक्की? हो, सगळं पुसा'),
  copyBtn: e('कॉपी', 'Copy', 'Copy', 'कॉपी'),
  aiStatus: e('AI जाँच', 'AI jaanch', 'AI check', 'AI तपासणी'),
  aiOn: e('चालू: नियम + Claude', 'Chalu: niyam + Claude', 'On: rules + Claude', 'चालू: नियम + Claude'),
  aiOff: e('बंद: सिर्फ़ नियम (कोई key नहीं)', 'Band: sirf niyam (koi key nahi)', 'Off: rules only (no key)', 'बंद: फक्त नियम (key नाही)'),
} satisfies Record<string, Record<LangId, Line>>

export type Key = keyof typeof T

/** Line in `lang`, with {text} filled in. A Line fills display and speech separately (₹15,000 vs "पंद्रह हज़ार रुपये"). */
export function t(key: Key, lang: LangId, text: string | Line = ''): Line {
  const { display, speech } = T[key][lang]
  const d = typeof text === 'string' ? text : text.display
  const s = typeof text === 'string' ? text : text.speech
  // Replacer fn so "$&" in user text stays literal.
  return { display: display.replace('{text}', () => d), speech: speech.replace('{text}', () => s) }
}

const LOCALE: Record<LangId, string> = { hi: 'hi-IN', hinglish: 'en-IN', en: 'en-IN', mr: 'mr-IN' }
const wordsLang = (lang: LangId) => (lang === 'en' ? 'en' : lang === 'mr' ? 'mr' : 'hi')

export const inr = (n: number) => '₹' + n.toLocaleString('en-IN')
export const fmtTime = (iso: string, lang: LangId) =>
  new Date(iso).toLocaleString(LOCALE[lang], { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })

export function appLine(app: AppName, lang: LangId): Line {
  if (app === 'Bank app') return t('appBank', lang)
  if (app === 'Other') return t('appOther', lang)
  return L(app)
}

/** A complaint field as shown and as spoken: amounts in words, numbers digit by digit. */
export function valueLine(field: 'amount' | 'time' | 'app' | 'utr' | 'caller', v: unknown, lang: LangId): Line {
  if (v === null || v === undefined) return t('notProvided', lang)
  switch (field) {
    case 'amount':
      return L(inr(v as number), amountWords(v as number, wordsLang(lang)) + ' ' + t('rupees', lang).speech)
    case 'time': // spoken with the full month: TTS mangles "नव॰"
      return L(
        fmtTime(v as string, lang),
        new Date(v as string).toLocaleString(LOCALE[lang], { day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' }),
      )
    case 'app':
      return appLine(v as AppName, lang)
    case 'utr':
      return L(groupedDigits(v as string, 4), spokenDigits(v as string, 4))
    case 'caller':
      return L(groupedDigits(v as string, 5), spokenDigits(v as string, 5))
  }
}

const SCAM_EN: Record<ScamType, string> = {
  digital_arrest: 'a police or CBI officer (a "digital arrest" scam)',
  bank_otp_kyc: 'a bank official asking for KYC details or an OTP',
  electricity_cut: 'an electricity board official threatening to cut my power',
  courier_customs: 'a courier or customs official',
  investment_or_job: 'an investment or online job agent',
  wrong_transfer_refund: 'someone who said they had sent me money by mistake',
  relative_emergency: 'a relative or friend in an emergency',
  other: 'an official or someone I know',
}

/** English summary for the 1930 operator. Never claims the complaint is filed. */
export function summary(c: Complaint): string {
  const d = new Date(c.time)
  const date = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
  const time = d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })
  const app = c.app === 'Bank app' ? 'my bank app' : c.app === 'Other' ? 'a payment app' : c.app
  return (
    `Cyber fraud complaint. On ${date} at about ${time}, I received a call from ${c.caller ? '+91 ' + groupedDigits(c.caller, 5) : 'an unknown number'} ` +
    `from a person claiming to be ${SCAM_EN[c.scamType]}. I transferred Rs ${c.amount.toLocaleString('en-IN')} using ${app}. ` +
    `UTR / transaction ID: ${c.utr ?? 'not available'}. Please put this transaction on hold.`
  )
}
