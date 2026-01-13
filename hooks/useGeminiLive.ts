import { useEffect, useRef, useState, useCallback } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { GameState } from '../types';
import { MODEL_NAME, SYSTEM_INSTRUCTION } from '../constants';
import { base64ToUint8Array, createPcmBlob, decodeAudioData, arrayBufferToBase64 } from '../utils/audioUtils';

interface UseGeminiLiveProps {
  onTranscript: (text: string, isUser: boolean) => void;
}

export const useGeminiLive = ({ onTranscript }: UseGeminiLiveProps) => {
  const [gameState, setGameState] = useState<GameState>(GameState.IDLE);
  const [volume, setVolume] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  // Refs for persistent objects across renders
  const audioContextRef = useRef<AudioContext | null>(null);
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sessionPromiseRef = useRef<Promise<any> | null>(null);
  const frameIntervalRef = useRef<number | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);

  const cleanup = useCallback(() => {
    if (frameIntervalRef.current) clearInterval(frameIntervalRef.current);
    
    if (processorRef.current) {
        processorRef.current.disconnect();
        processorRef.current.onaudioprocess = null;
    }
    if (sourceRef.current) {
        sourceRef.current.disconnect();
    }
    
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }

    if (audioContextRef.current) audioContextRef.current.close();
    if (inputAudioContextRef.current) inputAudioContextRef.current.close();

    // Reset refs
    sessionPromiseRef.current = null;
    streamRef.current = null;
    setGameState(GameState.IDLE);
    setIsPlaying(false);
  }, []);

  const connect = useCallback(async () => {
    try {
      setGameState(GameState.CONNECTING);

      // 1. Initialize Audio Contexts
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      audioContextRef.current = new AudioContextClass({ sampleRate: 24000 });
      inputAudioContextRef.current = new AudioContextClass({ sampleRate: 16000 });

      // 2. Get Media Stream (Audio + Video)
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 16000,
        },
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: "environment"
        }
      });
      streamRef.current = stream;

      // 3. Initialize Gemini API
      if (!process.env.API_KEY) {
        throw new Error("API_KEY not found in environment variables");
      }
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

      // 4. Setup Audio Input Processing
      const inputCtx = inputAudioContextRef.current;
      const source = inputCtx.createMediaStreamSource(stream);
      sourceRef.current = source;
      
      const processor = inputCtx.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;

      processor.onaudioprocess = (e) => {
        const inputData = e.inputBuffer.getChannelData(0);
        const pcmBlob = createPcmBlob(inputData);
        
        if (sessionPromiseRef.current) {
          sessionPromiseRef.current.then(session => {
            session.sendRealtimeInput({ media: pcmBlob });
          }).catch(err => console.error("Error sending audio:", err));
        }
      };

      source.connect(processor);
      processor.connect(inputCtx.destination);

      // 5. Connect to Live API
      sessionPromiseRef.current = ai.live.connect({
        model: MODEL_NAME,
        config: {
          responseModalities: [Modality.AUDIO],
          systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
          inputAudioTranscription: { model: "gemini-2.5-flash-native-audio-preview-12-2025" }, // Enable input transcription
          outputAudioTranscription: { model: "gemini-2.5-flash-native-audio-preview-12-2025" } // Enable output transcription
        },
        callbacks: {
          onopen: () => {
            console.log("Gemini Live Connected");
            setGameState(GameState.CONNECTED);
            
            // Start video streaming once connected
            startVideoStreaming();
          },
          onmessage: async (message: LiveServerMessage) => {
            // Handle Audio Output
            const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (base64Audio && audioContextRef.current) {
                const ctx = audioContextRef.current;
                const audioData = base64ToUint8Array(base64Audio);
                
                try {
                    const audioBuffer = await decodeAudioData(audioData, ctx, 24000, 1);
                    const bufferSource = ctx.createBufferSource();
                    bufferSource.buffer = audioBuffer;
                    bufferSource.connect(ctx.destination);
                    
                    const currentTime = ctx.currentTime;
                    // Ensure we schedule after the current playhead
                    const startTime = Math.max(nextStartTimeRef.current, currentTime);
                    bufferSource.start(startTime);
                    
                    // Update next start time
                    nextStartTimeRef.current = startTime + audioBuffer.duration;
                    
                    setIsPlaying(true);
                    bufferSource.onended = () => {
                        // Rough check if we are still playing anything
                        if (ctx.currentTime >= nextStartTimeRef.current) {
                           setIsPlaying(false);
                        }
                    };
                    
                    // Simple volume visualizer simulation based on presence of audio
                    setVolume(Math.random() * 0.5 + 0.5); 
                    setTimeout(() => setVolume(0), audioBuffer.duration * 1000);

                } catch (decodeErr) {
                    console.error("Audio decode error:", decodeErr);
                }
            }

            // Handle Transcripts
            if (message.serverContent?.outputTranscription?.text) {
                onTranscript(message.serverContent.outputTranscription.text, false);
            }
            if (message.serverContent?.inputTranscription?.text) {
                onTranscript(message.serverContent.inputTranscription.text, true);
            }

            // Handle Turn Complete (reset some states if needed)
            if (message.serverContent?.turnComplete) {
                // Logic for turn completion if needed
            }
          },
          onclose: (event) => {
            console.log("Gemini Live Closed", event);
            setGameState(GameState.IDLE);
            cleanup();
          },
          onerror: (error) => {
            console.error("Gemini Live Error", error);
            setGameState(GameState.ERROR);
            cleanup();
          }
        }
      });

    } catch (err) {
      console.error("Connection failed", err);
      setGameState(GameState.ERROR);
      cleanup();
    }
  }, [cleanup, onTranscript]);

  const startVideoStreaming = () => {
    if (frameIntervalRef.current) clearInterval(frameIntervalRef.current);

    frameIntervalRef.current = window.setInterval(() => {
        if (!videoRef.current || !canvasRef.current || !sessionPromiseRef.current) return;

        const video = videoRef.current;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        
        if (!ctx || video.readyState !== 4) return;

        // Resize canvas to match video (or scaled down for performance)
        const scale = 0.5; // Scale down to reduce bandwidth
        canvas.width = video.videoWidth * scale;
        canvas.height = video.videoHeight * scale;

        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        const base64Data = canvas.toDataURL('image/jpeg', 0.6).split(',')[1];
        
        sessionPromiseRef.current.then(session => {
            session.sendRealtimeInput({
                media: {
                    mimeType: 'image/jpeg',
                    data: base64Data
                }
            });
        }).catch(e => console.error("Error sending frame:", e));

    }, 1000); // Send 1 FPS
  };

  return {
    connect,
    disconnect: cleanup,
    gameState,
    volume,
    isPlaying,
    videoRef,
    canvasRef,
    stream: streamRef.current
  };
};
