import { spawn } from 'child_process';

export interface TTSRequest {
  text: string;
  provider?: 'neural-broadcaster' | 'openai' | 'browser';
  voice?: string;
  apiKey?: string;
  speed?: number;
}

export async function generateNeuralSpeech(req: TTSRequest): Promise<{
  audioBuffer?: Buffer;
  contentType?: string;
  error?: string;
}> {
  let apiKey = (req.apiKey || process.env.OPENAI_API_KEY || process.env.TTS_API_KEY || '').trim();

  // If the key was copied starting with proj- or proj_, prepend 'sk-'
  if (apiKey && (apiKey.startsWith('proj-') || apiKey.startsWith('proj_')) && !apiKey.startsWith('sk-')) {
    apiKey = `sk-${apiKey}`;
  }

  // 1. If user explicitly provided an OpenAI API key and requested OpenAI
  if (req.provider === 'openai' && apiKey) {
    try {
      const res = await fetch('https://api.openai.com/v1/audio/speech', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'tts-1',
          voice: req.voice || 'onyx',
          input: req.text,
          speed: req.speed || 1.05,
        }),
      });

      if (res.ok) {
        const arrayBuffer = await res.arrayBuffer();
        return {
          audioBuffer: Buffer.from(arrayBuffer),
          contentType: 'audio/mpeg',
        };
      }
    } catch (err: any) {
      console.warn('OpenAI TTS failed, falling back to Neural Broadcaster:', err.message);
    }
  }

  // 2. High-Definition Human Neural Broadcaster Engine (Default: Boomer Hayes GuyNeural)
  try {
    const pythonBin = '/Users/sam/.gemini/antigravity-ide/scratch/aispn/.venv/bin/python3';

    // Map voice selection to neural voice
    let voiceName = 'en-US-GuyNeural'; // Boomer Hayes signature deep sports anchor tone
    if (req.voice === 'christopher' || req.voice === 'echo') {
      voiceName = 'en-US-ChristopherNeural';
    } else if (req.voice === 'andrew' || req.voice === 'alloy') {
      voiceName = 'en-US-AndrewMultilingualNeural';
    } else if (req.voice === 'eric') {
      voiceName = 'en-US-EricNeural';
    } else if (req.voice === 'brian') {
      voiceName = 'en-US-BrianMultilingualNeural';
    }

    const script = `
import asyncio, sys, edge_tts

async def main():
    voice = sys.argv[1]
    rate = sys.argv[2]
    pitch = sys.argv[3]
    text = sys.stdin.read()
    communicate = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch)
    async for chunk in communicate.stream():
        if chunk["type"] == "audio":
            sys.stdout.buffer.write(chunk["data"])

asyncio.run(main())
`;

    const speedVal = req.speed || 1.02;
    const rateDiff = Math.round((speedVal - 1) * 100);
    const rateStr = rateDiff >= 0 ? `+${rateDiff}%` : `${rateDiff}%`;
    const pitchStr = '-2Hz'; // Resonant lower-chest broadcaster tone

    const audioBuffer = await new Promise<Buffer>((resolve, reject) => {
      const proc = spawn(pythonBin, ['-c', script, voiceName, rateStr, pitchStr]);
      const chunks: Buffer[] = [];
      let errData = '';

      proc.stdout.on('data', (d) => chunks.push(d));
      proc.stderr.on('data', (d) => { errData += d.toString(); });

      proc.on('close', (code) => {
        if (code === 0 && chunks.length > 0) {
          resolve(Buffer.concat(chunks));
        } else {
          reject(new Error(errData || `Neural TTS exited with code ${code}`));
        }
      });

      proc.stdin.write(req.text);
      proc.stdin.end();
    });

    return {
      audioBuffer,
      contentType: 'audio/mpeg',
    };
  } catch (err: any) {
    return {
      error: `Failed to generate human neural speech: ${err.message}`,
    };
  }
}
