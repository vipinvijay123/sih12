import { useState, useCallback, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { speechService } from '../services/speechService';
import { VoiceCommand } from '../types';

export const useVoiceCommands = (commands: VoiceCommand[] = []) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const { t, i18n } = useTranslation();

  useEffect(() => {
    speechService.setLanguage(i18n.language);
  }, [i18n.language]);

  const startListening = useCallback(async () => {
    if (!speechService.isSupported()) {
      setError('Voice recognition not supported on this device');
      return;
    }

    try {
      setIsListening(true);
      setError(null);
      
      const result = await speechService.startListening();
      setTranscript(result);
      
      // Process voice command
      const matchedCommand = commands.find(cmd => {
        return cmd.languages.includes(i18n.language) && 
               result.toLowerCase().includes(cmd.command.toLowerCase());
      });

      if (matchedCommand) {
        matchedCommand.action();
      } else {
        // Provide voice feedback
        await speechService.speak(t('voice.tryAgain'), i18n.language);
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsListening(false);
    }
  }, [commands, i18n.language, t]);

  const stopListening = useCallback(() => {
    speechService.stopListening();
    setIsListening(false);
  }, []);

  const speak = useCallback(async (text: string) => {
    try {
      await speechService.speak(text, i18n.language);
    } catch (err) {
      console.error('Speech synthesis error:', err);
    }
  }, [i18n.language]);

  return {
    isListening,
    transcript,
    error,
    startListening,
    stopListening,
    speak,
    isSupported: speechService.isSupported()
  };
};