import type { LangId } from './languages'

export type Line = { display: string; speech: string }

const L = (display: string, speech = display): Line => ({ display, speech })

// Every user-facing line. Hinglish: Roman display, Devanagari speech (for the hi-IN voice).
export const T = {
  tagline: {
    hi: L('रुको। पहले पूछो।'),
    hinglish: L('Ruko. Pehle poocho.', 'रुको। पहले पूछो।'),
    en: L('Stop. Ask first.'),
    mr: L('थांबा. आधी विचारा.'),
  },
  micLabel: {
    hi: L('रुको, बोलिए क्या हुआ'),
    hinglish: L('Ruko, boliye kya hua', 'रुको, बोलिए क्या हुआ'),
    en: L('Tap and tell me what happened'),
    mr: L('थांबा, काय झालं ते सांगा'),
  },
  listening: {
    hi: L('सुन रहा हूँ...'),
    hinglish: L('Sun raha hoon...', 'सुन रहा हूँ...'),
    en: L('Listening...'),
    mr: L('ऐकत आहे...'),
  },
  thinking: {
    hi: L('समझ रहा हूँ...'),
    hinglish: L('Samajh raha hoon...', 'समझ रहा हूँ...'),
    en: L('Thinking...'),
    mr: L('समजून घेत आहे...'),
  },
  speaking: {
    hi: L('बोल रहा हूँ...'),
    hinglish: L('Bol raha hoon...', 'बोल रहा हूँ...'),
    en: L('Speaking...'),
    mr: L('बोलत आहे...'),
  },
  echo: {
    hi: L('आपने कहा: {text}'),
    hinglish: L('Aapne kaha: {text}', 'आपने कहा: {text}'),
    en: L('You said: {text}'),
    mr: L('तुम्ही म्हणालात: {text}'),
  },
  report: {
    hi: L('पैसे भेज दिए? तुरंत रिपोर्ट करें'),
    hinglish: L('Paise bhej diye? Turant report karein', 'पैसे भेज दिए? तुरंत रिपोर्ट करें'),
    en: L('Already sent money? Report it now'),
    mr: L('पैसे पाठवले? लगेच तक्रार करा'),
  },
  comingSoon: {
    hi: L('यह स्टेप 3 में आएगा।'),
    hinglish: L('Yeh step 3 mein aayega.', 'यह स्टेप 3 में आएगा।'),
    en: L('Coming in step 3.'),
    mr: L('हे स्टेप 3 मध्ये येईल.'),
  },
  unsupported: {
    hi: L('इस ब्राउज़र में आवाज़ काम नहीं करती। Chrome खोलिए, या नीचे लिखिए।', 'इस ब्राउज़र में आवाज़ काम नहीं करती। क्रोम खोलिए, या नीचे लिखिए।'),
    hinglish: L('Is browser mein awaaz kaam nahi karti. Chrome kholiye, ya neeche likhiye.', 'इस ब्राउज़र में आवाज़ काम नहीं करती। क्रोम खोलिए, या नीचे लिखिए।'),
    en: L("Voice doesn't work in this browser. Open Chrome, or type below."),
    mr: L('या ब्राउझरमध्ये आवाज चालत नाही. Chrome उघडा, किंवा खाली लिहा.', 'या ब्राउझरमध्ये आवाज चालत नाही. क्रोम उघडा, किंवा खाली लिहा.'),
  },
  network: {
    hi: L('इंटरनेट में दिक्कत है। फिर से कोशिश कीजिए, या नीचे लिखिए।'),
    hinglish: L('Internet mein dikkat hai. Phir se koshish kijiye, ya neeche likhiye.', 'इंटरनेट में दिक्कत है। फिर से कोशिश कीजिए, या नीचे लिखिए।'),
    en: L('Internet problem. Try again, or type below.'),
    mr: L('इंटरनेटमध्ये अडचण आहे. पुन्हा प्रयत्न करा, किंवा खाली लिहा.'),
  },
  noSpeech: {
    hi: L('कुछ सुनाई नहीं दिया। माइक दबाकर फिर से बोलिए।'),
    hinglish: L('Kuch sunai nahi diya. Mic dabakar phir se boliye.', 'कुछ सुनाई नहीं दिया। माइक दबाकर फिर से बोलिए।'),
    en: L("I didn't hear anything. Tap the mic and speak again."),
    mr: L('काही ऐकू आलं नाही. माइक दाबून पुन्हा बोला.'),
  },
  typeHere: {
    hi: L('यहाँ लिखिए क्या हुआ'),
    hinglish: L('Yahan likhiye kya hua', 'यहाँ लिखिए क्या हुआ'),
    en: L('Type what happened here'),
    mr: L('काय झालं ते इथे लिहा'),
  },
  send: {
    hi: L('भेजिए'),
    hinglish: L('Bhejiye', 'भेजिए'),
    en: L('Send'),
    mr: L('पाठवा'),
  },
} satisfies Record<string, Record<LangId, Line>>

export type Key = keyof typeof T

/** Line in `lang`, with {text} filled in (replacer fn so "$&" in user text stays literal). */
export function t(key: Key, lang: LangId, text = ''): Line {
  const { display, speech } = T[key][lang]
  return { display: display.replace('{text}', () => text), speech: speech.replace('{text}', () => text) }
}
