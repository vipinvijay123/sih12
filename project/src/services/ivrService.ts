import { IVRCall, IVRStep, IVROption } from '../types';
import { speechService } from './speechService';

class IVRService {
  private calls: Map<string, IVRCall> = new Map();
  private currentCall: IVRCall | null = null;

  // LPG-style booking system simulation
  async initiateCall(phoneNumber: string, purpose: IVRCall['purpose'], language: string): Promise<IVRCall> {
    const call: IVRCall = {
      id: this.generateCallId(),
      phoneNumber,
      purpose,
      status: 'initiated',
      language,
      steps: this.generateIVRSteps(purpose, language),
      currentStep: 0
    };

    this.calls.set(call.id, call);
    this.currentCall = call;

    // Start the IVR flow
    setTimeout(() => {
      this.updateCallStatus(call.id, 'in_progress');
      this.startIVRFlow(call);
    }, 1000);

    return call;
  }

  private generateIVRSteps(purpose: IVRCall['purpose'], language: string): IVRStep[] {
    const steps: Record<string, IVRStep[]> = {
      'appointment': [
        {
          id: 'welcome',
          message: this.getLocalizedMessage('welcome', language),
          options: [
            { key: '1', label: 'Continue in English', action: 'setLanguage_en' },
            { key: '2', label: 'हिंदी में जारी रखें', action: 'setLanguage_hi' },
            { key: '3', label: 'தமிழில் தொடரவும்', action: 'setLanguage_ta' },
            { key: '4', label: 'മലയാളത്തിൽ തുടരുക', action: 'setLanguage_ml' },
            { key: '5', label: 'ਪੰਜਾਬੀ ਵਿੱਚ ਜਾਰੀ ਰੱਖੋ', action: 'setLanguage_pa' }
          ],
          completed: false
        },
        {
          id: 'appointment_type',
          message: this.getLocalizedMessage('appointmentType', language),
          options: [
            { key: '1', label: 'General Consultation', action: 'selectType_general' },
            { key: '2', label: 'Specialist Consultation', action: 'selectType_specialist' },
            { key: '3', label: 'Emergency', action: 'selectType_emergency' }
          ],
          completed: false
        },
        {
          id: 'doctor_selection',
          message: this.getLocalizedMessage('selectDoctor', language),
          options: [
            { key: '1', label: 'Dr. Sharma (General)', action: 'selectDoctor_sharma' },
            { key: '2', label: 'Dr. Patel (Cardiologist)', action: 'selectDoctor_patel' },
            { key: '3', label: 'Dr. Kumar (Pediatrician)', action: 'selectDoctor_kumar' }
          ],
          completed: false
        },
        {
          id: 'time_slot',
          message: this.getLocalizedMessage('selectTime', language),
          options: [
            { key: '1', label: 'Morning (9 AM - 12 PM)', action: 'selectTime_morning' },
            { key: '2', label: 'Afternoon (2 PM - 5 PM)', action: 'selectTime_afternoon' },
            { key: '3', label: 'Evening (6 PM - 8 PM)', action: 'selectTime_evening' }
          ],
          completed: false
        },
        {
          id: 'confirmation',
          message: this.getLocalizedMessage('confirmBooking', language),
          options: [
            { key: '1', label: 'Confirm Appointment', action: 'confirm' },
            { key: '2', label: 'Modify Appointment', action: 'modify' },
            { key: '3', label: 'Cancel', action: 'cancel' }
          ],
          completed: false
        }
      ],
      'prescription': [
        {
          id: 'welcome',
          message: this.getLocalizedMessage('prescriptionWelcome', language),
          options: [
            { key: '1', label: 'Check Status', action: 'checkStatus' },
            { key: '2', label: 'Ready for Pickup', action: 'readyPickup' },
            { key: '3', label: 'Speak to Pharmacist', action: 'speakPharmacist' }
          ],
          completed: false
        }
      ],
      'emergency': [
        {
          id: 'emergency',
          message: this.getLocalizedMessage('emergency', language),
          options: [
            { key: '1', label: 'Ambulance', action: 'callAmbulance' },
            { key: '2', label: 'Doctor on Call', action: 'doctorCall' },
            { key: '3', label: 'Nearest Hospital', action: 'nearestHospital' }
          ],
          completed: false
        }
      ]
    };

    return steps[purpose] || steps['appointment'];
  }

  private getLocalizedMessage(key: string, language: string): string {
    const messages: Record<string, Record<string, string>> = {
      'en': {
        welcome: 'Welcome to MediTech appointment booking. Please select your preferred language.',
        appointmentType: 'Please select the type of consultation you need.',
        selectDoctor: 'Please select your preferred doctor.',
        selectTime: 'Please select your preferred time slot.',
        confirmBooking: 'Please confirm your appointment details.',
        prescriptionWelcome: 'Welcome to MediTech prescription service.',
        emergency: 'This is MediTech emergency service. How can we help you?'
      },
      'hi': {
        welcome: 'मेडीटेक अपॉइंटमेंट बुकिंग में आपका स्वागत है। कृपया अपनी पसंदीदा भाषा चुनें।',
        appointmentType: 'कृपया आपको जिस प्रकार के परामर्श की आवश्यकता है उसे चुनें।',
        selectDoctor: 'कृपया अपने पसंदीदा डॉक्टर को चुनें।',
        selectTime: 'कृपया अपना पसंदीदा समय स्लॉट चुनें।',
        confirmBooking: 'कृपया अपनी अपॉइंटमेंट का विवरण पुष्ट करें।',
        prescriptionWelcome: 'मेडीटेक प्रिस्क्रिप्शन सेवा में आपका स्वागत है।',
        emergency: 'यह मेडीटेक आपातकालीन सेवा है। हम आपकी कैसे मदद कर सकते हैं?'
      }
    };

    return messages[language]?.[key] || messages['en'][key] || key;
  }

  private async startIVRFlow(call: IVRCall) {
    console.log(`Starting IVR flow for call ${call.id}`);
    
    // Welcome message with voice
    await speechService.speakIVRPrompt('welcome', {}, call.language);
    
    // Process each step
    for (let i = 0; i < call.steps.length; i++) {
      const step = call.steps[i];
      console.log(`IVR Step ${i + 1}: ${step.message}`);
      
      // Speak the step message
      await speechService.speak(step.message, call.language);
      
      // Wait for user input (simulated)
      const userInput = await this.waitForUserInput(step);
      step.input = userInput;
      step.completed = true;
      
      // Process the input
      await this.processStepInput(call, step, userInput);
      
      // Update current step
      call.currentStep = i + 1;
      this.calls.set(call.id, call);
    }
    
    // Complete the call
    await speechService.speakIVRPrompt('thankYou', {}, call.language);
    this.updateCallStatus(call.id, 'completed');
  }

  private async waitForUserInput(step: IVRStep): Promise<string> {
    // Simulate user input - in real implementation, this would wait for DTMF or voice input
    return new Promise((resolve) => {
      setTimeout(() => {
        const randomOption = step.options[Math.floor(Math.random() * step.options.length)];
        resolve(randomOption.key);
      }, 3000);
    });
  }

  private async processStepInput(call: IVRCall, step: IVRStep, input: string) {
    const selectedOption = step.options.find(opt => opt.key === input);
    if (selectedOption) {
      console.log(`User selected: ${selectedOption.label}`);
      
      // Confirm selection with voice
      const confirmationMessage = `You selected ${selectedOption.label}`;
      await speechService.speak(confirmationMessage, call.language);
      
      // Process the action
      await this.executeAction(selectedOption.action, call);
    }
  }

  private async executeAction(action: string, call: IVRCall) {
    console.log(`Executing action: ${action}`);
    
    if (action.startsWith('setLanguage_')) {
      const newLang = action.split('_')[1];
      call.language = newLang;
      await speechService.announceLanguageChange('selected language', newLang);
    } else if (action.startsWith('selectType_')) {
      const type = action.split('_')[1];
      console.log(`Appointment type selected: ${type}`);
    } else if (action.startsWith('selectDoctor_')) {
      const doctor = action.split('_')[1];
      console.log(`Doctor selected: ${doctor}`);
    } else if (action.startsWith('selectTime_')) {
      const time = action.split('_')[1];
      console.log(`Time slot selected: ${time}`);
    } else if (action === 'confirm') {
      await speechService.speak('Your appointment has been confirmed. You will receive an SMS confirmation.', call.language);
    }
  }

  private updateCallStatus(callId: string, status: IVRCall['status']) {
    const call = this.calls.get(callId);
    if (call) {
      call.status = status;
      this.calls.set(callId, call);
    }
  }

  private generateCallId(): string {
    return `call_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Public methods
  getCall(callId: string): IVRCall | undefined {
    return this.calls.get(callId);
  }

  getCurrentCall(): IVRCall | null {
    return this.currentCall;
  }

  endCall(callId: string) {
    const call = this.calls.get(callId);
    if (call) {
      this.updateCallStatus(callId, 'completed');
      if (this.currentCall?.id === callId) {
        this.currentCall = null;
      }
    }
  }

  // LPG-style booking simulation
  async simulateLPGBooking(phoneNumber: string, language: string): Promise<void> {
    console.log(`Starting LPG-style booking for ${phoneNumber} in ${language}`);
    
    const call = await this.initiateCall(phoneNumber, 'appointment', language);
    
    // Enhanced LPG-style flow with voice prompts
    const lpgFlow = [
      'Welcome to MediTech automated booking system',
      'Your call is important to us',
      'Please stay on the line while we connect you',
      'Press 1 for appointment booking',
      'Press 2 for prescription status',
      'Press 3 for emergency services',
      'Press 0 to speak to our customer care executive'
    ];

    for (const message of lpgFlow) {
      console.log(`IVR: ${message}`);
      await speechService.speak(message, language);
      await this.delay(2000);
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

export const ivrService = new IVRService();