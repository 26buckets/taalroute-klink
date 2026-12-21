import productionInstructions from '../data/klink-production-instructions.json' with { type: 'json' };
import wordUseAudio from '../data/klink-word-use-audio.json' with { type: 'json' };
import { instructionAudioEnabled } from './audio-withdrawal.ts';
export { instructionAudioEnabled, isWithdrawnAudio } from './audio-withdrawal.ts';

const approvedInstructions = new Set([...productionInstructions.map(item => item.src), ...Object.values(wordUseAudio as Record<string, { src: string; role: string; review: string; metadataApproved: boolean }>).filter(item => item.role === 'instruction' && item.review === 'approved' && item.metadataApproved).map(item => item.src)]);
export function isInstructionAudioEnabled(source?: string) {
  return Boolean(source && (instructionAudioEnabled || approvedInstructions.has(source)));
}
