# RiddleMaster - Hackathon Submission

---

## About the Project

### Inspiration

The hackathon brief was clear: **build something beyond a chatbot**. We noticed that current "AI scavenger hunt" apps like Goosechase require manual setup—someone has to create the hunt beforehand. What if AI could generate the entire experience _instantly_ by seeing your actual environment?

That's when it clicked: **Gemini 3's Live API can see through the camera in real-time**. We could build an app that turns _any room_ into an escape room with zero preparation. Point your camera, and the AI creates riddles based on what's actually there.

### What it Does

**RiddleMaster** is a real-time AI scavenger hunt game where:

1. 📹 **You point your camera** at any space (bedroom, kitchen, office)
2. 🧠 **AI sees and analyzes** the objects in your environment
3. ❓ **Riddles are generated dynamically** based on real objects ("Find something that holds memories but isn't a brain")
4. ✅ **Semantic verification** — AI validates your answer using reasoning, not just object recognition
5. 🎮 **Game mechanics** — streaks, hints, difficulty modes, and score tracking

### How We Built It

**Architecture:**

- **Frontend**: React 19 + TypeScript + Vite
- **Styling**: TailwindCSS with custom dark theme
- **AI Core**: Gemini 3 Live API with multimodal input (video + audio)
- **Audio**: Web Audio API for real-time voice processing

**Key Technical Decisions:**

1. Used `ScriptProcessorNode` for real-time audio capture at 16kHz
2. Implemented frame-by-frame video streaming at 1 FPS to balance quality vs. bandwidth
3. Enabled bidirectional transcription for both user speech and AI responses
4. Created a game-host persona ("RiddleMaster") with specific riddle formats and verification logic

### Challenges We Faced

1. **Audio Synchronization**: Getting seamless audio playback from Gemini's responses required careful buffer scheduling with `nextStartTime` tracking.

2. **Video Streaming Optimization**: Initially tried 5 FPS but it overwhelmed the API. Settled on 1 FPS with 50% scale and 60% JPEG quality.

3. **Semantic Riddles**: The hardest part was prompting the AI to create riddles that require _reasoning_, not just object detection. "Find something red" is boring. "Find something that gets hotter the harder it works" is interesting.

4. **State Management**: Tracking game state (streaks, hints used, riddles solved) while maintaining conversational context required careful prompt engineering.

### What We Learned

- Gemini 3's Live API is incredibly powerful for real-time multimodal applications
- The 1M token context window enables true "memory" across sessions
- System prompts need to be _very specific_ about output formats for games
- Real-time audio/video apps require careful attention to browser APIs

---

## Built With

- React
- TypeScript
- Vite
- TailwindCSS
- Gemini 3 Live API
- Web Audio API
- Google AI Studio

---

## Try It Out Links

- **GitHub Repository**: [Your GitHub URL here]
- **Live Demo**: [If deployed]

---

## Demo Video Script (3 minutes)

### 0:00-0:15 — Hook

_[Show app logo and tagline]_

**Voiceover**: "What if any room could become an escape room... instantly? No setup. No pre-written clues. Just AI that sees your world and creates the game."

### 0:15-0:45 — The Problem

_[Show Goosechase or similar app]_

**Voiceover**: "Current scavenger hunt apps need someone to create the hunt first. Lists, locations, clues—all manual. But what if AI could do all of that in real-time?"

### 0:45-1:15 — Demo Part 1: Starting the Game

_[Screen recording: Open app, click START GAME, show camera permission]_

**Voiceover**: "RiddleMaster uses Gemini 3's Live API to see through your camera. Just point it at any room..."

_[AI speaks: "Ah, I spy with my AI eye... a living room with some fascinating objects! Ready for your first riddle?"]_

### 1:15-2:00 — Demo Part 2: Playing the Game

_[Show 2-3 riddles being solved]_

**Voiceover**: "The AI generates semantic riddles—not just 'find a cup' but 'find something that holds memories but isn't a brain'..."

_[Show user finding a photo frame, AI validates it]_

**Voiceover**: "And it validates using reasoning. Both a photo frame AND a diary could answer that riddle."

### 2:00-2:30 — Demo Part 3: Features

_[Quick montage: hint system, streak bonus, game modes]_

**Voiceover**: "Hints when you're stuck. Streak bonuses for consecutive answers. Three difficulty modes."

### 2:30-3:00 — Closing

_[Return to app logo]_

**Voiceover**: "RiddleMaster. Zero setup. Any space. Instant fun. Built with Gemini 3 for the Action Era."

_[Show: "Built with Google Gemini 3 Live API"]_

---

## Recording Tips

1. **Use a real room** with varied objects (not a clean desk)
2. **Speak clearly** so transcription works
3. **Show the AI's voice** responding (turn up volume)
4. **Solve at least 2 riddles** to show the gameplay loop
5. **End with the score screen** if possible
