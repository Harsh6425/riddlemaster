import React, { useEffect, useRef, useState } from "react";
import { useGeminiLive } from "./hooks/useGeminiLive";
import { GameState } from "./types";
import { Visualizer } from "./components/Visualizer";
import {
  Camera,
  Mic,
  Play,
  Square,
  Loader2,
  Sparkles,
  AlertCircle,
} from "lucide-react";

const App: React.FC = () => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [transcripts, setTranscripts] = useState<
    { text: string; isUser: boolean }[]
  >([]);

  const handleTranscript = (text: string, isUser: boolean) => {
    setTranscripts((prev) => [...prev.slice(-3), { text, isUser }]); // Keep last 4 messages
  };

  const {
    connect,
    disconnect,
    gameState,
    isPlaying,
    videoRef,
    canvasRef,
    stream,
  } = useGeminiLive({ onTranscript: handleTranscript });

  // Auto-play video when stream is available
  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream, videoRef]);

  // Scroll to bottom of chat
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [transcripts]);

  return (
    <div className="relative w-full h-screen bg-black text-white overflow-hidden font-sans">
      {/* Background/Video Feed */}
      <div className="absolute inset-0 z-0">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`w-full h-full object-cover transition-opacity duration-500 ${
            gameState === GameState.CONNECTED ? "opacity-100" : "opacity-20"
          }`}
        />
        {/* Hidden canvas for frame capturing */}
        <canvas ref={canvasRef} className="hidden" />
      </div>

      {/* Overlay Gradient */}
      <div className="absolute inset-0 z-10 bg-gradient-to-b from-black/60 via-transparent to-black/80 pointer-events-none" />

      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-20 p-6 flex justify-between items-start">
        <div className="flex items-center gap-2">
          <div className="bg-emerald-600 p-2 rounded-lg shadow-lg shadow-emerald-500/30">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tighter italic bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-400">
              RIDDLE MASTER
            </h1>
            <p className="text-xs text-gray-300 font-medium tracking-wide uppercase">
              AI Scavenger Hunt
            </p>
          </div>
        </div>

        {/* Status Indicator */}
        <div
          className={`flex items-center gap-2 px-3 py-1.5 rounded-full border backdrop-blur-md ${
            gameState === GameState.CONNECTED
              ? "bg-green-500/20 border-green-500/30 text-green-300"
              : gameState === GameState.ERROR
              ? "bg-red-500/20 border-red-500/30 text-red-300"
              : gameState === GameState.CONNECTING
              ? "bg-cyan-500/20 border-cyan-500/30 text-cyan-300"
              : "bg-gray-800/50 border-gray-700 text-gray-400"
          }`}
        >
          <div
            className={`w-2 h-2 rounded-full ${
              gameState === GameState.CONNECTED
                ? "bg-green-400 animate-pulse"
                : gameState === GameState.ERROR
                ? "bg-red-400"
                : gameState === GameState.CONNECTING
                ? "bg-cyan-400 animate-bounce"
                : "bg-gray-500"
            }`}
          />
          <span className="text-xs font-bold">
            {gameState === GameState.IDLE && "READY"}
            {gameState === GameState.CONNECTING && "CONNECTING..."}
            {gameState === GameState.CONNECTED && "LIVE"}
            {gameState === GameState.ERROR && "ERROR"}
          </span>
        </div>
      </div>

      {/* Main Content Area - Center */}
      <div className="absolute inset-0 z-20 flex flex-col items-center justify-center pointer-events-none">
        {gameState === GameState.IDLE && (
          <div className="text-center space-y-6 pointer-events-auto bg-black/60 backdrop-blur-xl p-8 rounded-3xl border border-white/10 shadow-2xl max-w-md mx-4">
            <div className="space-y-2">
              <h2 className="text-3xl font-bold text-white">Let's Play!</h2>
              <p className="text-gray-300">
                I'll spy objects in your room and create riddles. Point your
                camera, turn up your volume, and speak clearly!
              </p>
            </div>

            <div className="flex gap-4 text-sm text-gray-400 justify-center pb-4">
              <div className="flex items-center gap-1">
                <Camera className="w-4 h-4" /> Camera
              </div>
              <div className="flex items-center gap-1">
                <Mic className="w-4 h-4" /> Microphone
              </div>
            </div>

            <button
              onClick={connect}
              className="group relative w-full flex items-center justify-center gap-3 bg-white text-black font-bold py-4 px-8 rounded-xl hover:bg-gray-200 transition-all active:scale-95 shadow-[0_0_40px_-10px_rgba(255,255,255,0.3)]"
            >
              <Play className="w-5 h-5 fill-black" />
              START GAME
              <div className="absolute inset-0 rounded-xl ring-2 ring-white/50 group-hover:ring-white/80 transition-all scale-105 opacity-0 group-hover:opacity-100" />
            </button>
          </div>
        )}

        {gameState === GameState.ERROR && (
          <div className="text-center pointer-events-auto bg-red-950/80 backdrop-blur-xl p-8 rounded-3xl border border-red-500/30 shadow-2xl max-w-md mx-4">
            <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-red-200 mb-2">
              Connection Failed
            </h3>
            <p className="text-red-300 mb-6 text-sm">
              Please check your internet connection and API key.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-2 bg-red-900/50 hover:bg-red-900 border border-red-700 text-red-100 rounded-lg transition-colors"
            >
              Reload App
            </button>
          </div>
        )}

        {gameState === GameState.CONNECTING && (
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-12 h-12 text-emerald-400 animate-spin" />
            <p className="text-emerald-200 font-medium animate-pulse">
              Summoning RiddleMaster...
            </p>
          </div>
        )}
      </div>

      {/* Bottom Interface */}
      <div className="absolute bottom-0 left-0 right-0 z-30 p-6 space-y-4 bg-gradient-to-t from-black via-black/80 to-transparent">
        {/* Transcription Area */}
        {gameState === GameState.CONNECTED && (
          <div
            className="w-full max-w-2xl mx-auto space-y-3 mb-6"
            ref={scrollRef}
          >
            {transcripts.length === 0 && (
              <div className="text-center text-white/40 italic text-sm">
                Say "Hello" to start scanning...
              </div>
            )}
            {transcripts.map((t, i) => (
              <div
                key={i}
                className={`flex ${t.isUser ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-2.5 backdrop-blur-md ${
                    t.isUser
                      ? "bg-gray-800/80 text-gray-100 rounded-tr-none"
                      : "bg-emerald-600/80 text-white shadow-lg shadow-emerald-900/20 rounded-tl-none border border-emerald-500/30"
                  }`}
                >
                  <p className="text-sm font-medium leading-relaxed">
                    {t.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Controls */}
        {gameState === GameState.CONNECTED && (
          <div className="flex items-center justify-between max-w-2xl mx-auto">
            {/* Visualizer (AI Voice) */}
            <div className="flex items-center gap-3 bg-black/40 backdrop-blur-md px-4 py-2 rounded-full border border-white/10">
              <span className="text-xs font-bold text-emerald-400 uppercase">
                RiddleMaster
              </span>
              <Visualizer isPlaying={isPlaying} />
            </div>

            {/* End Game Button */}
            <button
              onClick={disconnect}
              className="p-3 bg-red-500/20 hover:bg-red-500/40 text-red-200 rounded-full transition-colors border border-red-500/30 backdrop-blur-md"
              title="End Game"
            >
              <Square className="w-5 h-5 fill-current" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
