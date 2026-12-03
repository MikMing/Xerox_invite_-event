// Sottofondo sonoro sotto la voce del video HeyGen.
// File: audio/ambience.mp3 (per tutti) oppure audio/ambience-<stile>.mp3 (es. ambience-gatsby.mp3) se esiste.
import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import ffmpegPath from 'ffmpeg-static';

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'audio');
const AMBIENCE_VOLUME = parseFloat(process.env.AMBIENCE_VOLUME || '0.8');
const VOICE_VOLUME = parseFloat(process.env.VOICE_VOLUME || '1.0');

function run(args) {
  return new Promise((res, rej) => {
    const p = spawn(ffmpegPath, args);
    const err = [];
    p.stderr.on('data', d => err.push(d));
    p.on('error', rej);
    p.on('close', code => code === 0 ? res() : rej(new Error('ffmpeg: ' + Buffer.concat(err).toString().slice(-500))));
  });
}

// Durata e presenza di audio (ffmpeg scrive queste informazioni su stderr)
function probe(file) {
  return new Promise(res => {
    const p = spawn(ffmpegPath, ['-hide_banner', '-i', file, '-map', '0:a?', '-f', 'null', '-']);
    let err = '';
    p.stderr.on('data', d => err += d);
    p.on('error', () => res({ duration: 5, hasAudio: false }));
    p.on('close', () => {
      const d = err.match(/Duration: (\d+):(\d+):([\d.]+)/);
      const duration = d ? (+d[1]) * 3600 + (+d[2]) * 60 + parseFloat(d[3]) : 5;
      res({ duration, hasAudio: /Stream #\S+.*Audio:/.test(err) });
    });
  });
}

function ambienceFor(style) {
  const own = style && path.join(DIR, `ambience-${path.basename(style)}.mp3`);
  if (own && fs.existsSync(own)) return own;
  const all = path.join(DIR, 'ambience.mp3');
  return fs.existsSync(all) ? all : null;
}

export async function addAmbience(inFile, outFile, style) {
  const { duration: dur, hasAudio } = await probe(inFile);
  const amb = ambienceFor(style);
  if (!amb) { fs.copyFileSync(inFile, outFile); return { duration: dur, ambience: null }; }
  const fadeOut = Math.max(0, dur - 0.5).toFixed(2);
  const bed = `[1:a]atrim=0:${dur.toFixed(2)},asetpts=N/SR/TB,volume=${AMBIENCE_VOLUME},afade=t=out:st=${fadeOut}:d=0.5,aformat=sample_rates=44100:channel_layouts=stereo[bed]`;
  const mix = hasAudio
    ? `${bed};[0:a]volume=${VOICE_VOLUME},aformat=sample_rates=44100:channel_layouts=stereo,apad[voice];[bed][voice]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=44100[a]`
    : `${bed};[bed]anull[a]`;
  await run(['-v', 'error', '-y', '-i', inFile, '-stream_loop', '-1', '-i', amb, '-filter_complex', mix,
    '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-t', dur.toFixed(2), '-movflags', '+faststart', outFile]);
  return { duration: dur, ambience: path.basename(amb) };
}
