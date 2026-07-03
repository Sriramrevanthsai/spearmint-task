import { useMemo, useState } from 'react';
import products from '../data/products.json';
import { localFilterProducts } from '../utils/filterProducts';
import { makeCacheKey, getCachedResponse, setCachedResponse } from '../utils/cache';
import { buildRecommendationPrompt } from '../utils/promptBuilder';
import { callOpenAI } from '../utils/api';

function normalizeUserQuery(raw) {
  const q = String(raw || '');
  const lower = q.toLowerCase();

  const needs = {
    gaming: /game|gaming/.test(lower),
    camera: /camera|photo|selfie/.test(lower),
    battery: /battery|mAh|charge/.test(lower),
  };

  // Budget: look for $500 / under 500 / below 500
  let budgetMax = undefined;
  const m = lower.match(/\$\s*(\d+)/) || lower.match(/under\s*(\d+)/i) || lower.match(/below\s*(\d+)/i);
  if (m && m[1]) budgetMax = Number(m[1]);

  let category;
  if (/phone|smartphone/.test(lower)) category = 'Phone';
  else if (/laptop/.test(lower)) category = 'Laptop';
  else if (/earbud|earbuds|headphone|headphones|audio/.test(lower)) category = 'Audio';

  // Prefer brand (very lightweight)
  const brandCandidates = ['samsung', 'xiaomi', 'redmi', 'nothing', 'poco', 'apple'];
  let preferBrand;
  for (const b of brandCandidates) {
    if (new RegExp(b, 'i').test(q)) {
      preferBrand = b;
      break;
    }
  }

  return { category, budgetMax, preferBrand, needs };
}

export function useRecommendations({ ttlMs = 1000 * 60 * 60 } = {}) {
  const [status, setStatus] = useState('idle'); // idle | loading | done | error
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const normalized = useMemo(() => null, []);

  async function getRecommendations(userQuery) {
    setStatus('loading');
    setError(null);
    setResult(null);

    const norm = normalizeUserQuery(userQuery);
    const cacheKey = makeCacheKey({ v: 1, userQuery, norm });

    // 1) Cache check BEFORE any OpenAI call
    const cached = getCachedResponse(cacheKey);
    if (cached) {
      setResult(cached);
      setStatus('done');
      return cached;
    }

    // 2) Local filtering: only send top candidates to GPT
    const candidates = localFilterProducts(products, {
      category: norm.category,
      budgetMax: norm.budgetMax,
      preferBrand: norm.preferBrand,
      needs: norm.needs,
      topK: 4,
    });

    if (!candidates.length) {
      const empty = {
        best: null,
        alternatives: [],
        meta: { candidatesTried: 0, note: 'No local candidates matched constraints.' },
      };
      setCachedResponse(cacheKey, empty, ttlMs);
      setResult(empty);
      setStatus('done');
      return empty;
    }

    // 3) OpenAI once: send ONLY candidates
    const prompt = buildRecommendationPrompt({ userQuery, normalized: norm, candidates });

    const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
    const gpt = await callOpenAI({ prompt, apiKey });

    const final = {
      ...gpt,
      meta: {
        candidatesTried: candidates.length,
        cached: false,
      },
    };

    setCachedResponse(cacheKey, final, ttlMs);
    setResult(final);
    setStatus('done');
    return final;
  }

  return { status, error, result, getRecommendations };
}

