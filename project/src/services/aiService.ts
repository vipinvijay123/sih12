import OpenAI from 'openai';

class AIService {
  private openai: OpenAI | null = null;
  private isInitialized = false;

  constructor() {
    this.initializeOpenAI();
  }

  private initializeOpenAI() {
    const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
    if (apiKey) {
      this.openai = new OpenAI({
        apiKey,
        dangerouslyAllowBrowser: true
      });
      this.isInitialized = true;
    }
  }

  async getChatResponse(message: string, language: string = 'en', userRole: string = 'patient'): Promise<string> {
    if (!this.isInitialized || !this.openai) {
      return this.getFallbackResponse(message, language);
    }

    try {
      const systemPrompt = this.getSystemPrompt(language, userRole);
      
      const completion = await this.openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: message }
        ],
        max_tokens: 200,
        temperature: 0.7,
      });

      return completion.choices[0]?.message?.content || this.getFallbackResponse(message, language);
    } catch (error) {
      console.error('AI Service Error:', error);
      return this.getFallbackResponse(message, language);
    }
  }

  private getSystemPrompt(language: string, userRole: string): string {
    const prompts: Record<string, Record<string, string>> = {
      'en': {
        'patient': 'You are a helpful medical AI assistant for rural healthcare in India. Provide simple, clear health advice for patients. Always recommend consulting a doctor for serious concerns. Keep responses under 150 words. Be empathetic and culturally sensitive.',
        'doctor': 'You are an AI assistant helping doctors in rural India. Provide clinical insights, differential diagnoses, and treatment suggestions. Keep responses professional and evidence-based.',
        'health_worker': 'You are an AI assistant for health workers in rural India. Help with patient triage, basic health education, and community health guidance.',
        'pharmacist': 'You are an AI assistant for pharmacists in rural India. Help with drug interactions, dosage calculations, and medication counseling.'
      },
      'hi': {
        'patient': 'आप भारत में ग्रामीण स्वास्थ्य सेवा के लिए एक सहायक चिकित्सा AI सहायक हैं। मरीजों के लिए सरल, स्पष्ट स्वास्थ्य सलाह दें। गंभीर चिंताओं के लिए हमेशा डॉक्टर से सलाह लेने की सिफारिश करें।',
        'doctor': 'आप भारत के ग्रामीण डॉक्टरों की मदद करने वाले AI सहायक हैं। नैदानिक अंतर्दृष्टि और उपचार सुझाव प्रदान करें।',
        'health_worker': 'आप भारत के ग्रामीण स्वास्थ्य कर्मियों के लिए AI सहायक हैं। रोगी ट्राइएज और स्वास्थ्य शिक्षा में मदद करें।',
        'pharmacist': 'आप भारत के ग्रामीण फार्मासिस्टों के लिए AI सहायक हैं। दवा परस्पर क्रिया और खुराक की गणना में मदद करें।'
      }
    };

    const langPrompts = prompts[language] || prompts['en'];
    return langPrompts[userRole] || langPrompts['patient'];
  }

  private getFallbackResponse(message: string, language: string): string {
    const fallbacks: Record<string, string[]> = {
      'en': [
        'I understand your concern. Please consult with a doctor for proper medical advice.',
        'For your health concern, I recommend speaking with a healthcare professional.',
        'Thank you for your question. A doctor can provide the best guidance for your situation.',
        'Your health is important. Please visit the nearest healthcare center for proper consultation.'
      ],
      'hi': [
        'मैं आपकी चिंता समझता हूं। कृपया उचित चिकित्सा सलाह के लिए डॉक्टर से सलाह लें।',
        'आपकी स्वास्थ्य चिंता के लिए, मैं एक स्वास्थ्य पेशेवर से बात करने की सलाह देता हूं।',
        'आपका स्वास्थ्य महत्वपूर्ण है। कृपया उचित परामर्श के लिए निकटतम स्वास्थ्य केंद्र पर जाएं।'
      ],
      'ta': [
        'உங்கள் கவலையை நான் புரிந்துகொள்கிறேன். சரியான மருத்துவ ஆலோசனைக்கு மருத்துவரை அணுகவும்।',
        'உங்கள் ஆரோగ்யம் முக்கியம். சரியான ஆலோசனைக்கு அருகிலுள்ள சுகாதார மையத்தைப் பார்வையிடவும்।'
      ],
      'ml': [
        'നിങ്ങളുടെ ആശങ്ക ഞാൻ മനസ്സിലാക്കുന്നു. ശരിയായ മെഡിക്കൽ ഉപദേശത്തിനായി ഒരു ഡോക്ടറെ സമീപിക്കുക।',
        'നിങ്ങളുടെ ആരോഗ്യം പ്രധാനമാണ്. ശരിയായ കൺസൾട്ടേഷനായി അടുത്തുള്ള ആരോഗ്യ കേന്ദ്രം സന്ദർശിക്കുക.'
      ],
      'pa': [
        'ਮੈਂ ਤੁਹਾਡੀ ਚਿੰਤਾ ਸਮਝਦਾ ਹਾਂ। ਕਿਰਪਾ ਕਰਕੇ ਸਹੀ ਮੈਡੀਕਲ ਸਲਾਹ ਲਈ ਡਾਕਟਰ ਨਾਲ ਸਲਾਹ ਕਰੋ।',
        'ਤੁਹਾਡੀ ਸਿਹਤ ਮਹੱਤਵਪੂਰਨ ਹੈ। ਸਹੀ ਸਲਾਹ ਲਈ ਨਜ਼ਦੀਕੀ ਸਿਹਤ ਕੇਂਦਰ ਜਾਓ।'
      ]
    };

    const responses = fallbacks[language] || fallbacks['en'];
    return responses[Math.floor(Math.random() * responses.length)];
  }

  isAvailable(): boolean {
    return this.isInitialized;
  }

  // Symptom checker functionality
  async checkSymptoms(symptoms: string[], language: string = 'en'): Promise<string> {
    const symptomsText = symptoms.join(', ');
    const message = `I have these symptoms: ${symptomsText}. What could this be?`;
    return this.getChatResponse(message, language, 'patient');
  }

  // Drug interaction checker
  async checkDrugInteractions(medicines: string[], language: string = 'en'): Promise<string> {
    const medicinesText = medicines.join(', ');
    const message = `Are there any interactions between these medicines: ${medicinesText}?`;
    return this.getChatResponse(message, language, 'pharmacist');
  }
}

export const aiService = new AIService();