import { speechService } from './speechService';

interface USSDSession {
  id: string;
  phoneNumber: string;
  currentMenu: string;
  sessionData: Record<string, any>;
  language: string;
  status: 'active' | 'ended';
}

class USSDService {
  private sessions: Map<string, USSDSession> = new Map();
  private currentSession: USSDSession | null = null;

  // USSD Menu Structure
  private menus = {
    'main': {
      'en': {
        text: 'Welcome to MediTech\n1. Book Appointment\n2. Check Prescription\n3. Emergency\n4. Language\n0. Exit',
        options: {
          '1': 'appointment',
          '2': 'prescription', 
          '3': 'emergency',
          '4': 'language',
          '0': 'exit'
        }
      },
      'hi': {
        text: 'मेडीटेक में आपका स्वागत है\n1. अपॉइंटमेंट बुक करें\n2. दवा की जांच करें\n3. आपातकाल\n4. भाषा\n0. बाहर निकलें',
        options: {
          '1': 'appointment',
          '2': 'prescription',
          '3': 'emergency', 
          '4': 'language',
          '0': 'exit'
        }
      }
    },
    'appointment': {
      'en': {
        text: 'Book Appointment\n1. General Doctor\n2. Specialist\n3. Emergency\n9. Back\n0. Main Menu',
        options: {
          '1': 'book_general',
          '2': 'book_specialist',
          '3': 'book_emergency',
          '9': 'main',
          '0': 'main'
        }
      },
      'hi': {
        text: 'अपॉइंटमेंट बुक करें\n1. सामान्य डॉक्टर\n2. विशेषज्ञ\n3. आपातकाल\n9. वापस\n0. मुख्य मेनू',
        options: {
          '1': 'book_general',
          '2': 'book_specialist', 
          '3': 'book_emergency',
          '9': 'main',
          '0': 'main'
        }
      }
    },
    'prescription': {
      'en': {
        text: 'Prescription Status\n1. Check Status\n2. Ready for Pickup\n3. Refill Request\n9. Back\n0. Main Menu',
        options: {
          '1': 'check_status',
          '2': 'ready_pickup',
          '3': 'refill_request',
          '9': 'main',
          '0': 'main'
        }
      },
      'hi': {
        text: 'दवा की स्थिति\n1. स्थिति जांचें\n2. लेने के लिए तैयार\n3. दोबारा भरने का अनुरोध\n9. वापस\n0. मुख्य मेनू',
        options: {
          '1': 'check_status',
          '2': 'ready_pickup',
          '3': 'refill_request',
          '9': 'main',
          '0': 'main'
        }
      }
    },
    'emergency': {
      'en': {
        text: 'Emergency Services\n1. Call Ambulance\n2. Doctor on Call\n3. Nearest Hospital\n9. Back\n0. Main Menu',
        options: {
          '1': 'call_ambulance',
          '2': 'doctor_call',
          '3': 'nearest_hospital',
          '9': 'main',
          '0': 'main'
        }
      },
      'hi': {
        text: 'आपातकालीन सेवाएं\n1. एम्बुलेंस बुलाएं\n2. डॉक्टर कॉल पर\n3. निकटतम अस्पताल\n9. वापस\n0. मुख्य मेनू',
        options: {
          '1': 'call_ambulance',
          '2': 'doctor_call',
          '3': 'nearest_hospital',
          '9': 'main',
          '0': 'main'
        }
      }
    },
    'language': {
      'en': {
        text: 'Select Language\n1. English\n2. हिंदी\n3. தமிழ்\n4. മലയാളം\n5. ਪੰਜਾਬੀ\n9. Back',
        options: {
          '1': 'set_lang_en',
          '2': 'set_lang_hi',
          '3': 'set_lang_ta',
          '4': 'set_lang_ml',
          '5': 'set_lang_pa',
          '9': 'main'
        }
      }
    }
  };

  // Initialize USSD session
  async initializeSession(phoneNumber: string, language: string = 'en'): Promise<USSDSession> {
    const session: USSDSession = {
      id: this.generateSessionId(),
      phoneNumber,
      currentMenu: 'main',
      sessionData: {},
      language,
      status: 'active'
    };

    this.sessions.set(session.id, session);
    this.currentSession = session;
    
    return session;
  }

  // Process USSD input
  async processInput(sessionId: string, input: string): Promise<string> {
    const session = this.sessions.get(sessionId);
    if (!session || session.status !== 'active') {
      return 'Session expired. Please dial *123# again.';
    }

    const currentMenu = this.menus[session.currentMenu as keyof typeof this.menus];
    if (!currentMenu) {
      return 'Invalid menu. Returning to main menu.';
    }

    const menuData = currentMenu[session.language as keyof typeof currentMenu] || currentMenu['en'];
    const nextAction = menuData.options[input as keyof typeof menuData.options];

    if (!nextAction) {
      return `${menuData.text}\n\nInvalid option. Please try again.`;
    }

    // Handle special actions
    if (nextAction === 'exit') {
      session.status = 'ended';
      return 'Thank you for using MediTech USSD service. Stay healthy!';
    }

    if (nextAction.startsWith('set_lang_')) {
      const newLang = nextAction.split('_')[2];
      session.language = newLang;
      session.currentMenu = 'main';
      return this.getMenuText(session);
    }

    if (nextAction.startsWith('book_') || nextAction.startsWith('call_') || nextAction.startsWith('check_')) {
      return await this.handleAction(session, nextAction);
    }

    // Navigate to next menu
    session.currentMenu = nextAction;
    return this.getMenuText(session);
  }

  // Get menu text for current session
  private getMenuText(session: USSDSession): string {
    const currentMenu = this.menus[session.currentMenu as keyof typeof this.menus];
    if (!currentMenu) return 'Error loading menu';
    
    const menuData = currentMenu[session.language as keyof typeof currentMenu] || currentMenu['en'];
    return menuData.text;
  }

  // Handle specific actions
  private async handleAction(session: USSDSession, action: string): Promise<string> {
    const messages = {
      'en': {
        'book_general': 'Booking appointment with general doctor...\nYou will receive SMS confirmation shortly.\nThank you!',
        'book_specialist': 'Booking appointment with specialist...\nYou will receive SMS confirmation shortly.\nThank you!',
        'book_emergency': 'Emergency appointment booked!\nDoctor will call you within 5 minutes.\nStay calm!',
        'call_ambulance': 'Ambulance dispatched to your location.\nETA: 15 minutes\nEmergency contact: 108',
        'doctor_call': 'Doctor will call you within 2 minutes.\nPlease keep your phone ready.',
        'nearest_hospital': 'Nearest Hospital: City General Hospital\nDistance: 2.5 km\nContact: +91-123-456-7890',
        'check_status': 'Your prescription is ready for pickup.\nPharmacy: MediPlus, Main Street\nContact: +91-987-654-3210',
        'ready_pickup': 'Prescription ready! Please collect within 7 days.\nBring ID proof.',
        'refill_request': 'Refill request submitted.\nDoctor will review and approve within 24 hours.'
      },
      'hi': {
        'book_general': 'सामान्य डॉक्टर के साथ अपॉइंटमेंट बुक की जा रही है...\nआपको जल्द ही SMS पुष्टि मिलेगी।\nधन्यवाद!',
        'book_specialist': 'विशेषज्ञ के साथ अपॉइंटमेंट बुक की जा रही है...\nआपको जल्द ही SMS पुष्टि मिलेगी।\nधन्यवाद!',
        'book_emergency': 'आपातकालीन अपॉइंटमेंट बुक हो गई!\nडॉक्टर 5 मिनट में आपको कॉल करेंगे।\nशांत रहें!',
        'call_ambulance': 'एम्बुलेंस आपके स्थान पर भेजी गई है।\nETA: 15 मिनट\nआपातकालीन संपर्क: 108',
        'doctor_call': 'डॉक्टर 2 मिनट में आपको कॉल करेंगे।\nकृपया अपना फोन तैयार रखें।',
        'nearest_hospital': 'निकटतम अस्पताल: सिटी जनरल अस्पताल\nदूरी: 2.5 किमी\nसंपर्क: +91-123-456-7890',
        'check_status': 'आपकी दवा लेने के लिए तैयार है।\nफार्मेसी: मेडीप्लस, मेन स्ट्रीट\nसंपर्क: +91-987-654-3210',
        'ready_pickup': 'दवा तैयार है! कृपया 7 दिनों के भीतर लें।\nID प्रूफ लाएं।',
        'refill_request': 'दोबारा भरने का अनुरोध जमा किया गया।\nडॉक्टर 24 घंटे में समीक्षा करके अनुमोदन देंगे।'
      }
    };

    const langMessages = messages[session.language as keyof typeof messages] || messages['en'];
    const message = langMessages[action as keyof typeof langMessages] || 'Action completed successfully.';
    
    // End session after action
    session.status = 'ended';
    return message;
  }

  // Generate session ID
  private generateSessionId(): string {
    return `ussd_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Get current session
  getCurrentSession(): USSDSession | null {
    return this.currentSession;
  }

  // End session
  endSession(sessionId: string): void {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.status = 'ended';
    }
  }

  // Simulate USSD dial
  async simulateUSSDDial(phoneNumber: string, code: string = '*123#'): Promise<string> {
    console.log(`USSD Dial: ${code} from ${phoneNumber}`);
    
    const session = await this.initializeSession(phoneNumber);
    return this.getMenuText(session);
  }
}

export const ussdService = new USSDService();