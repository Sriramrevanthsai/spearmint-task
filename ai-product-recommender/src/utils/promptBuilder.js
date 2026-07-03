function needsToText(needs = {}) {
  const list = [];
  if (needs.gaming) list.push('gaming');
  if (needs.camera) list.push('good camera');
  if (needs.battery) list.push('good battery');
  if (typeof needs.minRating === 'number') list.push(`rating >= ${needs.minRating}`);
  return list.length ? list.join(', ') : 'general use';
}

export function buildRecommendationPrompt({
  userQuery,
  normalized,
  candidates,
}) {
  // Critical: only send TOP-N candidates.
  const candidateList = candidates.map((c, idx) => ({
    index: idx + 1,
    id: c.product?.id,
    name: c.product?.name,
    category: c.product?.category,
    brand: c.product?.brand,
    price: c.product?.price,
    rating: c.product?.rating,
    specs: {
      ramGB: c.product?.ramGB,
      storageGB: c.product?.storageGB,
      cameraRearMP: c.product?.camera?.rearMP,
      cameraHasOIS: c.product?.camera?.hasOIS,
      batteryMAh: c.product?.batteryMAh,
      displayRefreshHz: c.product?.display?.refreshHz,
      displayType: c.product?.display?.type,
    },
  }));

  return {
    system: `You are a strict product recommender. Select the single best product from the candidate list. Then choose 2-4 close alternatives. Use the candidates only; do not invent products.
Return ONLY valid JSON in the schema described below.`,
    user: `User request: ${userQuery}

Normalized intent:
- category: ${normalized?.category || 'any'}
- budgetMax: ${normalized?.budgetMax ?? 'any'}
- needs: ${needsToText(normalized?.needs)}
- preferBrand: ${normalized?.preferBrand || 'none'}

Candidates (choose from these only):
${JSON.stringify(candidateList, null, 2)}

Return JSON schema:
{
  "best": {
    "id": string,
    "name": string,
    "why": [string],
    "confidence": number
  },
  "alternatives": [
    {
      "id": string,
      "name": string,
      "why": [string],
      "confidence": number
    }
  ]
}
`
  };
}

