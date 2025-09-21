import { LanguageOption } from '../types';

class SpeechService {
  private recognition: SpeechRecognition | null = null;
  private synthesis: SpeechSynthesis;
  private isListening = false;
  private currentLanguage = 'en-US';
  private voices: SpeechSynthesisVoice[] = [];

  private languageMap: Record<string, string> = {
    'en': 'en-US',
    'hi': 'hi-IN',
    'ta': 'ta-IN',
    'ml': 'ml-IN',
    'pa': 'pa-IN'
  };

  constructor() {
    this.synthesis = window.speechSynthesis;
    this.initSpeechRecognition();
    this.loadVoices();
  }

  private initSpeechRecognition() {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      this.recognition = new SpeechRecognition();
      
      this.recognition.continuous = false;
      this.recognition.interimResults = false;
      this.recognition.maxAlternatives = 1;
      this.recognition.lang = this.currentLanguage;
    }
  }

  private loadVoices() {
    const loadVoicesWhenAvailable = () => {
      this.voices = this.synthesis.getVoices();
      if (this.voices.length === 0) {
        setTimeout(loadVoicesWhenAvailable, 100);
      }
    };
    
    if (this.synthesis.onvoiceschanged !== undefined) {
      this.synthesis.onvoiceschanged = loadVoicesWhenAvailable;
    }
    loadVoicesWhenAvailable();
  }

  setLanguage(languageCode: string) {
    this.currentLanguage = this.languageMap[languageCode] || 'en-US';
    if (this.recognition) {
      this.recognition.lang = this.currentLanguage;
    }
  }

  startListening(): Promise<string> {
    return new Promise((resolve, reject) => {
      if (!this.recognition) {
        reject(new Error('Speech recognition not supported'));
        return;
      }

      if (this.isListening) {
        reject(new Error('Already listening'));
        return;
      }

      this.isListening = true;

      this.recognition.onresult = (event) => {
        const result = event.results[0][0].transcript;
        this.isListening = false;
        resolve(result);
      };

      this.recognition.onerror = (event) => {
        this.isListening = false;
        reject(new Error(`Speech recognition error: ${event.error}`));
      };

      this.recognition.onend = () => {
        this.isListening = false;
      };

      this.recognition.start();
    });
  }

  stopListening() {
    if (this.recognition && this.isListening) {
      this.recognition.stop();
      this.isListening = false;
    }
  }

  speak(text: string, lang: string = 'en'): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.synthesis) {
        reject(new Error('Speech synthesis not supported'));
        return;
      }

      // Cancel any ongoing speech
      this.synthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      
      // Find appropriate voice for the language
      const targetLang = this.languageMap[lang] || 'en-US';
      const voice = this.voices.find(v => 
        v.lang.startsWith(targetLang) || v.lang.startsWith(lang)
      );
      
      if (voice) {
        utterance.voice = voice;
      }
      
      utterance.lang = targetLang;
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.volume = 1;

      utterance.onend = () => resolve();
      utterance.onerror = (event) => reject(new Error(`Speech synthesis error: ${event.error}`));

      this.synthesis.speak(utterance);
    });
  }

  isSupported(): boolean {
    return !!(this.recognition && this.synthesis);
  }

  getIsListening(): boolean {
    return this.isListening;
  }

  // Enhanced button press announcement
  announceButtonPress(buttonText: string, lang: string = 'en'): Promise<void> {
    // Clean text but preserve important symbols
    const cleanText = buttonText
      .replace(/[^\w\s\-]/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    
    if (!cleanText) return Promise.resolve();
    
    return this.speak(cleanText, lang);
  }

  // Language change announcement
  announceLanguageChange(languageName: string, lang: string = 'en'): Promise<void> {
    const messages = {
      'en': `Language changed to ${languageName}`,
      'hi': `भाषा बदलकर ${languageName} कर दी गई`,
      'ta': `மொழி ${languageName} ஆக மாற்றப்பட்டது`,
      'ml': `ഭാഷ ${languageName} ആയി മാറ്റി`,
      'pa': `ਭਾਸ਼ਾ ${languageName} ਵਿੱਚ ਬਦਲ ਦਿੱਤੀ ਗਈ`
    };
    
    const message = messages[lang as keyof typeof messages] || messages['en'];
    return this.speak(message, lang);
  }

  // IVR-style voice prompts
  speakIVRPrompt(promptKey: string, options: any = {}, lang: string = 'en'): Promise<void> {
    const prompts = {
      'en': {
        welcome: 'Welcome to MediTech. Your health is our priority.',
        selectLanguage: 'Press 1 for English, 2 for Hindi, 3 for Tamil, 4 for Malayalam, 5 for Punjabi',
        mainMenu: 'Press 1 to book appointment, 2 to check prescription, 3 for emergency, 9 to speak to operator',
        confirmBooking: 'Press 1 to confirm your appointment, 2 to reschedule, 3 to cancel',
        thankYou: 'Thank you for using MediTech. Stay healthy!'
      },
      'hi': {
        welcome: 'मेडीटेक में आपका स्वागत है। आपका स्वास्थ्य हमारी प्राथमिकता है।',
        selectLanguage: 'अंग्रेजी के लिए 1, हिंदी के लिए 2, तमिल के लिए 3, मलयालम के लिए 4, पंजाबी के लिए 5 दबाएं',
        mainMenu: 'अपॉइंटमेंट बुक करने के लिए 1, दवा की जांच के लिए 2, आपातकाल के लिए 3, ऑपरेटर से बात करने के लिए 9 दबाएं',
        confirmBooking: 'अपॉइंटमेंट की पुष्टि के लिए 1, दोबारा शेड्यूल के लिए 2, रद्द करने के लिए 3 दबाएं',
        thankYou: 'मेडीटेक का उपयोग करने के लिए धन्यवाद। स्वस्थ रहें!'
      }
    };
    
    const langPrompts = prompts[lang as keyof typeof prompts] || prompts['en'];
    const message = langPrompts[promptKey as keyof typeof langPrompts] || promptKey;
    
    return this.speak(message, lang);
  }
  // Test voice functionality
  async testVoice(lang: string = 'en'): Promise<boolean> {
    try {
      await this.speak('Voice test successful', lang);
      return true;
    } catch (error) {
      console.error('Voice test failed:', error);
      return false;
    }
  }

  // Get available voices for language
  getAvailableVoices(lang: string = 'en'): SpeechSynthesisVoice[] {
    const targetLang = this.languageMap[lang] || 'en-US';
    return this.voices.filter(voice => 
      voice.lang.startsWith(targetLang) || voice.lang.startsWith(lang)
    );
  }

  // Check if language is supported
  isLanguageSupported(lang: string): boolean {
    const targetLang = this.languageMap[lang] || lang;
    return this.voices.some(voice => 
      voice.lang.startsWith(targetLang) || voice.lang.startsWith(lang)
    );
  }
}

export const speechService = new SpeechService();