import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Globe, ChevronDown } from 'lucide-react';
import { LanguageOption } from '../types';
import { speechService } from '../services/speechService';
import VoiceEnabledButton from './VoiceEnabledButton';

const languages: LanguageOption[] = [
  { code: 'en', name: 'English', nativeName: 'English', flag: '🇺🇸' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिंदी', flag: '🇮🇳' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', flag: '🇮🇳' },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', flag: '🇮🇳' },
  { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', flag: '🇮🇳' }
];

interface LanguageSwitchProps {
  variant?: 'dropdown' | 'buttons';
  showFlags?: boolean;
  className?: string;
}

const LanguageSwitch: React.FC<LanguageSwitchProps> = ({ 
  variant = 'dropdown', 
  showFlags = true,
  className = '' 
}) => {
  const { i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  const handleLanguageChange = async (langCode: string) => {
    const selectedLanguage = languages.find(lang => lang.code === langCode);
    if (selectedLanguage) {
      // Change the language
      await i18n.changeLanguage(langCode);
      
      // Update speech service language
      speechService.setLanguage(langCode);
      
      // Announce the language change
      await speechService.announceLanguageChange(selectedLanguage.nativeName, langCode);
      
      // Close dropdown
      setIsOpen(false);
    }
  };

  const currentLanguage = languages.find(lang => lang.code === i18n.language) || languages[0];

  if (variant === 'buttons') {
    return (
      <div className={`flex flex-wrap gap-2 ${className}`}>
        {languages.map((language) => (
          <VoiceEnabledButton
            key={language.code}
            onClick={() => handleLanguageChange(language.code)}
            variant={i18n.language === language.code ? 'primary' : 'secondary'}
            size="sm"
            voiceLabel={`Switch to ${language.name}`}
            className="flex-shrink-0"
          >
            {showFlags && <span className="mr-1">{language.flag}</span>}
            <span className="hidden sm:inline">{language.nativeName}</span>
            <span className="sm:hidden">{language.code.toUpperCase()}</span>
          </VoiceEnabledButton>
        ))}
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      <VoiceEnabledButton
        onClick={() => setIsOpen(!isOpen)}
        variant="secondary"
        size="md"
        voiceLabel="Language options"
        className="flex items-center space-x-2 min-w-[140px]"
      >
        <Globe size={18} />
        {showFlags && <span>{currentLanguage.flag}</span>}
        <span className="hidden sm:inline">{currentLanguage.nativeName}</span>
        <span className="sm:hidden">{currentLanguage.code.toUpperCase()}</span>
        <ChevronDown size={16} className={`transform transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </VoiceEnabledButton>
      
      {isOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 z-40" 
            onClick={() => setIsOpen(false)}
          />
          
          {/* Dropdown */}
          <div className="absolute right-0 top-full mt-2 w-56 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 z-50 overflow-hidden">
            {languages.map((language, index) => (
              <VoiceEnabledButton
                key={language.code}
                onClick={() => handleLanguageChange(language.code)}
                variant="secondary"
                className={`
                  w-full text-left px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 
                  transition-colors border-0 rounded-none
                  ${i18n.language === language.code 
                    ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400' 
                    : 'text-gray-700 dark:text-gray-200 bg-transparent hover:bg-gray-100 dark:hover:bg-gray-700'
                  }
                  ${index === 0 ? 'rounded-t-xl' : ''}
                  ${index === languages.length - 1 ? 'rounded-b-xl' : ''}
                `}
                voiceLabel={`Switch to ${language.name}`}
              >
                <div className="flex items-center space-x-3">
                  {showFlags && <span className="text-xl">{language.flag}</span>}
                  <div>
                    <div className="font-medium">{language.nativeName}</div>
                    <div className="text-sm opacity-70">{language.name}</div>
                  </div>
                  {i18n.language === language.code && (
                    <div className="ml-auto">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    </div>
                  )}
                </div>
              </VoiceEnabledButton>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default LanguageSwitch;