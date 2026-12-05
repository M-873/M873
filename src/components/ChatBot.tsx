import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { MessageCircle, X, Send, Mic, MicOff, Volume2, VolumeX } from 'lucide-react';
import { DatasetParser } from '@/utils/datasetParser';
import { AIService } from '@/utils/aiService';
import {
  getSpeechRecognitionCtor,
  speakText,
  stopSpeaking,
  SpeechRecognitionInstance,
  VoiceLang,
} from '@/utils/voiceAssistant';

interface Message {
  id: string;
  content: string;
  isUser: boolean;
  timestamp: Date;
}

const ROBOT_PROMPT = "What do you want? Ask me anything!";

const MiniRobotIcon = ({ facingLeft }: { facingLeft: boolean }) => (
  <svg
    viewBox="0 0 80 96"
    className={`w-20 h-24 drop-shadow-[0_0_14px_rgba(0,229,255,0.55)] transition-transform duration-300 ${
      facingLeft ? "-scale-x-100" : "scale-x-100"
    }`}
    aria-hidden="true"
  >
    {/* Antenna */}
    <line x1="40" y1="6" x2="40" y2="16" stroke="#00e5ff" strokeWidth="3" strokeLinecap="round" />
    <circle cx="40" cy="5" r="4" fill="#00e5ff" className="animate-pulse" />
    {/* Ears */}
    <rect x="11" y="29" width="6" height="14" rx="3" fill="#0ea5e9" />
    <rect x="63" y="29" width="6" height="14" rx="3" fill="#0ea5e9" />
    {/* Head */}
    <rect x="17" y="16" width="46" height="36" rx="12" fill="#0b1220" stroke="#00e5ff" strokeWidth="2.4" />
    {/* Visor */}
    <rect x="23" y="23" width="34" height="17" rx="6" fill="#070b12" stroke="#00e5ff" strokeOpacity="0.5" strokeWidth="1.4" />
    {/* Glowing Eyes */}
    <circle cx="32" cy="31.5" r="3.6" fill="#00e5ff" />
    <circle cx="48" cy="31.5" r="3.6" fill="#00e5ff" />
    {/* Smile LED */}
    <path d="M33 45 Q40 49 47 45" fill="none" stroke="#00e5ff" strokeWidth="2.2" strokeLinecap="round" />
    {/* Arms */}
    <rect x="11" y="55" width="7" height="17" rx="3.5" fill="#0ea5e9" className="animate-robot-leg-r" />
    <rect x="62" y="55" width="7" height="17" rx="3.5" fill="#0ea5e9" className="animate-robot-leg-l" />
    {/* Torso */}
    <rect x="21" y="53" width="38" height="20" rx="6" fill="#0b1220" stroke="#00e5ff" strokeWidth="2.2" />
    <circle cx="40" cy="63" r="3" fill="#10b981" className="animate-pulse" />
    {/* Animated Walking Legs */}
    <rect x="28" y="73" width="7" height="16" rx="3.5" fill="#00e5ff" className="animate-robot-leg-l" />
    <rect x="45" y="73" width="7" height="16" rx="3.5" fill="#00e5ff" className="animate-robot-leg-r" />
  </svg>
);

const ChatBot = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [showBubble, setShowBubble] = useState(true);
  const [typedText, setTypedText] = useState("");
  const [isHovered, setIsHovered] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [voiceLang, setVoiceLang] = useState<VoiceLang>('en-US');
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const initialPos = {
    x: typeof window !== "undefined" ? Math.max(24, window.innerWidth - 280) : 300,
    y: typeof window !== "undefined" ? Math.max(96, window.innerHeight - 180) : 300,
  };
  const [pos, setPos] = useState(initialPos);
  const posRef = useRef(initialPos);
  const [facingLeft, setFacingLeft] = useState(true);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const aiServiceRef = useRef<AIService | null>(null);

  useEffect(() => {
    // Initialize AI service with dataset
    const datasetContent = `M873 CHATBOT DATASET
Owner: Md. Mahfuzul Islam
Site: https://m-873.github.io/M873

Q1 (EN): What is M873?
A:
M873 is an easy AI platform for learning and building projects. You can explore AI, practice development, and create smart solutions with simple tools.

Q2 (EN): Who created M873?
A:
M873 was created by Md. Mahfuzul Islam, an Electrical & Electronic Engineering graduate from Northern University, Bangladesh.

Q3 (EN): Where is M873 based?
A:
M873 is operated from Dhaka, Bangladesh.

Q4 (EN): What are the main features of M873?
A:
M873 offers Modern Design with clean and intuitive interface, Secure Access with protected dashboard features, and Future Ready upcoming features in development.

Q5 (EN): How can I get started with M873?
A:
You can click the "Get Started" button on the homepage or navigate to the dashboard to explore the platform features.

Q6 (EN): Is M873 free to use?
A:
Yes, M873 is currently free to use for learning and development purposes.

Q7 (EN): What programming languages does M873 support?
A:
M873 supports multiple programming languages including JavaScript, TypeScript, Python, and more.

Q8 (EN): Can I deploy my projects on M873?
A:
M873 provides deployment capabilities for your AI projects and applications.

Q9 (EN): What is the goal of M873?
A:
The ultimate goal is to simplify daily operations and make life easier through intelligent automation and AI solutions.

Q10 (EN): How do I contact support?
A:
You can reach out through the contact information provided on the website or use this chatbot for assistance.`;

    const datasetParser = new DatasetParser(datasetContent);
    aiServiceRef.current = new AIService(datasetParser);
  }, []);

  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && scrollContainerRef.current) {
      // Initial scroll
      scrollToBottom();

      // Observe changes in the container for various DOM updates
      const observer = new MutationObserver(() => {
        scrollToBottom();
      });

      observer.observe(scrollContainerRef.current, {
        childList: true,
        subtree: true,
        characterData: true
      });

      return () => observer.disconnect();
    }
  }, [isOpen, messages]); // Added messages dependency

  const scrollToBottom = () => {
    // requestAnimationFrame ensures the scroll happens AFTER the browser has finished layout
    requestAnimationFrame(() => {
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTo({
          top: scrollContainerRef.current.scrollHeight,
          behavior: 'auto'
        });
      }
      messagesEndRef.current?.scrollIntoView({ behavior: 'auto', block: 'end' });
    });
  };

  const submitMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || !aiServiceRef.current) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: trimmed,
      isUser: true,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await aiServiceRef.current.generateResponse(trimmed);

      if (!response) {
        throw new Error('No response received from AI service');
      }

      const botText = response.content || "I'm sorry, I couldn't generate a response.";
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: botText,
        isUser: false,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, botMessage]);

      if (voiceEnabled) {
        speakText(botText, response.language);
      }

      if (response.action) {
        if (response.action.type === 'navigate') {
          setTimeout(() => {
            setIsOpen(false);
            navigate(response.action!.target);
          }, 650);
        } else if (response.action.type === 'external' && /^https?:\/\//i.test(response.action.target)) {
          window.open(response.action.target, '_blank', 'noopener,noreferrer');
        }
      }
    } catch (error) {
      console.error('Error generating response:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: "I'm sorry, I encountered an error. Please try again.",
        isUser: false,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async () => {
    await submitMessage(inputValue);
  };

  const toggleVoiceListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const RecognitionCtor = getSpeechRecognitionCtor();
    if (!RecognitionCtor) {
      setMessages(prev => [
        ...prev,
        {
          id: Date.now().toString(),
          content: "Voice recognition is not supported in this browser. Please use Chrome or Edge.",
          isUser: false,
          timestamp: new Date(),
        },
      ]);
      return;
    }

    stopSpeaking();
    const recognition = new RecognitionCtor();
    recognition.lang = voiceLang;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.continuous = false;

    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript;
      if (transcript) {
        void submitMessage(transcript);
      }
    };

    recognition.onerror = () => {
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    setIsListening(true);
    recognition.start();
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  useEffect(() => {
    if (isOpen || !showBubble) return;

    let index = 0;
    let timer: number | undefined;
    let cancelled = false;
    setTypedText("");

    const step = () => {
      if (cancelled) return;
      index += 1;
      setTypedText(ROBOT_PROMPT.slice(0, index));

      if (index < ROBOT_PROMPT.length) {
        timer = window.setTimeout(step, 55);
      } else {
        timer = window.setTimeout(() => {
          if (cancelled) return;
          index = 0;
          setTypedText("");
          timer = window.setTimeout(step, 300);
        }, 3500);
      }
    };

    timer = window.setTimeout(step, 200);

    return () => {
      cancelled = true;
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [isOpen, showBubble]);

  useEffect(() => {
    if (isOpen || isHovered) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const pickTarget = () => {
      const maxX = Math.max(40, window.innerWidth - 270);
      const maxY = Math.max(120, window.innerHeight - 170);
      return {
        x: 24 + Math.random() * (maxX - 24),
        y: 96 + Math.random() * (maxY - 96),
      };
    };

    let target = pickTarget();
    let frameId = 0;
    const speed = 1.15;

    const move = () => {
      const prev = posRef.current;
      const dx = target.x - prev.x;
      const dy = target.y - prev.y;
      const dist = Math.hypot(dx, dy);

      if (dist < 8) {
        target = pickTarget();
      } else {
        if (Math.abs(dx) > 0.25) {
          setFacingLeft(dx < 0);
        }
        const next = {
          x: prev.x + (dx / dist) * speed,
          y: prev.y + (dy / dist) * speed,
        };
        posRef.current = next;
        setPos(next);
      }

      frameId = requestAnimationFrame(move);
    };

    frameId = requestAnimationFrame(move);
    return () => cancelAnimationFrame(frameId);
  }, [isOpen, isHovered]);

  return (
    <>
      {/* Free-roaming Boxless Mini Robot Assistant + Speech Bubble */}
      <div
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        style={{
          left: `${pos.x}px`,
          top: `${pos.y}px`,
        }}
        className="fixed z-50 flex flex-col items-center gap-1.5 select-none"
      >
        {!isOpen && showBubble && (
          <div className="relative flex items-center gap-2 min-w-[235px] max-w-[250px] px-3.5 py-2.5 rounded-xl hud-card border-primary/50 animate-hud-enter shadow-[0_0_20px_hsl(188_95%_50%/0.25)]">
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              className="text-left text-xs font-mono leading-snug text-foreground hover:text-primary transition-colors flex-1"
            >
              <span className="block text-[10px] text-primary tracking-widest uppercase mb-0.5">
                M873 // MINI_BOT
              </span>
              <span>
                {typedText}
                <span className="text-primary animate-dot-blink">_</span>
              </span>
            </button>
            <button
              type="button"
              onClick={() => setShowBubble(false)}
              aria-label="Hide robot message"
              className="text-muted-foreground hover:text-foreground p-0.5 self-start"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? "Close M873 Assistant" : "Open M873 Assistant"}
          className="bg-transparent border-0 p-0 cursor-pointer focus:outline-none animate-robot-float transition-transform duration-200 hover:scale-110"
        >
          <MiniRobotIcon facingLeft={facingLeft} />
        </button>
      </div>

      {/* Chat Window anchored near the robot's current position */}
      {isOpen && (() => {
        const vw = typeof window !== "undefined" ? window.innerWidth : 1024;
        const vh = typeof window !== "undefined" ? window.innerHeight : 768;
        const chatLeft = Math.min(Math.max(16, pos.x - 120), Math.max(16, vw - 336));
        const openAbove = pos.y > vh / 2;
        const rawTop = openAbove ? pos.y - 396 : pos.y + 10;
        const chatTop = Math.min(Math.max(80, rawTop), Math.max(80, vh - 404));

        return (
          <Card
            style={{ left: `${chatLeft}px`, top: `${chatTop}px` }}
            className="fixed w-80 h-96 z-50 flex flex-col overflow-hidden hud-card border-primary/40 animate-hud-enter"
          >
          <CardHeader className="py-3 px-4 border-b border-primary/20 bg-secondary/40 flex-shrink-0">
            <CardTitle className="text-xs font-mono tracking-widest uppercase text-primary flex items-center justify-between gap-2">
              <span className="flex items-center gap-2">
                <MessageCircle className="w-4 h-4" />
                M873 // NEURAL_BOT
              </span>
              <span className="flex items-center gap-1.5 text-[10px]">
                <button
                  type="button"
                  onClick={() => setVoiceLang(prev => (prev === 'en-US' ? 'bn-BD' : 'en-US'))}
                  title="Switch voice recognition language (English / Bangla)"
                  className="px-1.5 py-0.5 rounded border border-primary/40 text-primary hover:bg-primary/15"
                >
                  {voiceLang === 'en-US' ? 'EN' : 'বাংলা'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = !voiceEnabled;
                    setVoiceEnabled(next);
                    if (!next) stopSpeaking();
                  }}
                  aria-label={voiceEnabled ? "Mute voice replies" : "Enable voice replies"}
                  className="text-primary hover:text-foreground p-0.5"
                >
                  {voiceEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5 text-muted-foreground" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopSpeaking();
                    setIsOpen(false);
                  }}
                  aria-label="Close chat"
                  className="text-muted-foreground hover:text-foreground p-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            </CardTitle>
          </CardHeader>

          <CardContent className="flex-1 min-h-0 p-0 flex flex-col overflow-hidden">
            {/* Messages */}
            <div
              ref={scrollContainerRef}
              className="flex-1 overflow-y-auto p-4 space-y-3 min-h-0"
            >
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.isUser ? 'justify-end' : 'justify-start'}`}
                >
                  {message.content && (
                    <div
                      className={`max-w-[85%] rounded-lg px-3 py-2 text-sm break-words ${message.isUser
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground'
                        }`}
                    >
                      {message.content.split('\n').map((line, index) => (
                        <div key={index}>{line}</div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-muted text-primary rounded-lg px-3 py-2 text-xs font-mono flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: "300ms" }} />
                    <span className="ml-1">PROCESSING</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="border-t p-3">
              <div className="flex gap-2">
                <Input
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleKeyPress}
                  placeholder={isListening ? (voiceLang === 'bn-BD' ? "Listening (Bangla)..." : "Listening (English)...") : "Ask or speak to M873..."}
                  className="flex-1 text-sm font-mono bg-background/60 border-primary/25 focus-visible:ring-primary"
                  disabled={isLoading}
                />
                <Button
                  type="button"
                  onClick={toggleVoiceListening}
                  size="icon"
                  variant={isListening ? "destructive" : "outline"}
                  aria-label={isListening ? "Stop voice input" : "Start voice input"}
                  className={`w-8 h-8 border-primary/35 ${isListening ? "animate-pulse" : ""}`}
                  disabled={isLoading}
                >
                  {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4 text-primary" />}
                </Button>
                <Button
                  onClick={handleSendMessage}
                  size="icon"
                  className="w-8 h-8"
                  disabled={isLoading || !inputValue.trim()}
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
        );
      })()}
    </>
  );
};

export default ChatBot;