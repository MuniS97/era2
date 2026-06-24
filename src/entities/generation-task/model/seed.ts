import { aiArt, aiPhotos, aiVideo } from "@/entities/generation";
import type { GenerationTask } from "./types";

const NOW = Date.now();
const SECOND = 1_000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;

const minutesAgo = (m: number) => NOW - m * MINUTE;
const hoursAgo = (h: number) => NOW - h * HOUR;

/**
 * Демо-наполнение очереди генераций.
 * Разные статусы, все 4 типа (text/image/video/audio), разнесённые во времени
 * createdAt — чтобы сортировка newest/oldest была осмысленной.
 */
export const QUEUE_SEED: GenerationTask[] = [
  // ─── running ───────────────────────────────────────────────
  {
    id: "task-running-1",
    type: "image",
    prompt: "Сгенерируй минималистичный логотип для кофейни третьей волны: тёплая палитра, тонкие линии, фирменный знак из зерна и капли",
    modelId: "nano-banana",
    modelName: "Nano Banana",
    status: "running",
    progress: 70,
    createdAt: minutesAgo(2),
    startedAt: minutesAgo(1),
    etaMs: 18 * SECOND,
    credits: 12,
    previewUrl: aiArt[0],
  },
  {
    id: "task-running-2",
    type: "video",
    prompt: "Напиши сценарий и сгенерируй 30-секундный ролик: рассвет над горным озером, плавный облёт камеры, кинематографичная цветокоррекция",
    modelId: "veo-3",
    modelName: "Veo 3",
    status: "running",
    progress: 35,
    createdAt: minutesAgo(4),
    startedAt: minutesAgo(3),
    etaMs: 95 * SECOND,
    credits: 120,
    previewUrl: aiVideo[0],
  },

  // ─── queued ────────────────────────────────────────────────
  {
    id: "task-queued-1",
    type: "text",
    prompt: "Составь подробный контент-план на месяц для Telegram-канала про нейросети: рубрики, темы постов и частота публикаций",
    modelId: "claude",
    modelName: "Claude",
    status: "queued",
    progress: 0,
    createdAt: minutesAgo(1),
    credits: 4,
  },
  {
    id: "task-queued-2",
    type: "audio",
    prompt: "Озвучь дикторским мужским голосом краткий анонс продукта на русском языке, спокойная интонация",
    modelId: "elevenlabs",
    modelName: "ElevenLabs",
    status: "queued",
    progress: 0,
    createdAt: minutesAgo(3),
    credits: 30,
  },
  {
    id: "task-queued-3",
    type: "image",
    prompt: "Фотореалистичный портрет пожилого моряка крупным планом, мягкий боковой свет",
    modelId: "midjourney",
    modelName: "Midjourney",
    status: "queued",
    progress: 0,
    createdAt: minutesAgo(6),
    credits: 16,
    previewUrl: aiPhotos[0],
  },
  {
    id: "task-queued-4",
    type: "video",
    prompt: "Анимируй неоновый киберпанк-город ночью с пролётом дрона между небоскрёбами",
    modelId: "sora-2",
    modelName: "Sora 2",
    status: "queued",
    progress: 0,
    createdAt: minutesAgo(9),
    credits: 150,
    previewUrl: aiVideo[1],
  },

  // ─── done ──────────────────────────────────────────────────
  {
    id: "task-done-1",
    type: "text",
    prompt: "Переведи на английский и адаптируй под маркетинг описание онлайн-курса по дизайну",
    modelId: "gemini",
    modelName: "Gemini",
    status: "done",
    progress: 100,
    createdAt: hoursAgo(1),
    startedAt: hoursAgo(1) + 5 * SECOND,
    finishedAt: hoursAgo(1) + 12 * SECOND,
    durationMs: 7 * SECOND,
    credits: 3,
  },
  {
    id: "task-done-2",
    type: "image",
    prompt: "Изометрическая иллюстрация рабочего стола разработчика в тёплых тонах",
    modelId: "seedream",
    modelName: "Seedream 5.0 Lite",
    status: "done",
    progress: 100,
    createdAt: hoursAgo(2),
    startedAt: hoursAgo(2) + 4 * SECOND,
    finishedAt: hoursAgo(2) + 22 * SECOND,
    durationMs: 18 * SECOND,
    credits: 10,
    previewUrl: aiArt[1],
  },
  {
    id: "task-done-3",
    type: "audio",
    prompt: "Сгенерируй короткий энергичный джингл для подкаста про технологии",
    modelId: "suno",
    modelName: "Suno",
    status: "done",
    progress: 100,
    createdAt: hoursAgo(3),
    startedAt: hoursAgo(3) + 3 * SECOND,
    finishedAt: hoursAgo(3) + 41 * SECOND,
    durationMs: 38 * SECOND,
    credits: 25,
  },

  // ─── failed ────────────────────────────────────────────────
  {
    id: "task-failed-1",
    type: "video",
    prompt: "Сгенерируй рекламный ролик автомобиля на горном серпантине с динамичной камерой",
    modelId: "kling-video",
    modelName: "Kling Video",
    status: "failed",
    progress: 64,
    createdAt: hoursAgo(4),
    startedAt: hoursAgo(4) + 6 * SECOND,
    finishedAt: hoursAgo(4) + 47 * SECOND,
    credits: 0,
    error: "Превышено время ожидания ответа провайдера. Попробуйте повторить генерацию.",
  },

  // ─── canceled ──────────────────────────────────────────────
  {
    id: "task-canceled-1",
    type: "text",
    prompt: "Напиши длинную статью на 3000 слов про историю развития нейросетей",
    modelId: "deepseek",
    modelName: "DeepSeek",
    status: "canceled",
    progress: 12,
    createdAt: hoursAgo(5),
    startedAt: hoursAgo(5) + 4 * SECOND,
    finishedAt: hoursAgo(5) + 9 * SECOND,
    credits: 0,
  },
];
