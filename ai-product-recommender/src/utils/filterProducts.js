function clamp01(x) {
  return Math.max(0, Math.min(1, x));
}



function scoreByNeeds(product, needs) {
  let score = 0;
  let max = 0;

  const add = (w, cond) => {
    max += w;
    score += cond ? w : 0;
  };

  // Needs: gaming, camera, battery, brand, rating
  if (needs.gaming) {
    add(30, product.display?.refreshHz >= 90 || product.highlights?.includes('gaming-performance'));
  }

  if (needs.camera) {
    add(30, (product.camera?.rearMP || 0) >= 50 || product.highlights?.includes('excellent-camera'));
  }

  if (needs.battery) {
    add(20, (product.batteryMAh || 0) >= 5000 || product.highlights?.includes('battery'));
  }

  if (needs.preferBrand && product.brand) {
    add(10, normalizeText(product.brand).includes(normalizeText(needs.preferBrand)));
  }

  // Rating as soft signal
  if (typeof needs.minRating === 'number') {
    add(10, (product.rating || 0) >= needs.minRating);
  } else {
    // Default: reward higher rating
    score += clamp01((product.rating - 3.5) / 1.5) * 10;
    max += 10;
  }

  return max === 0 ? 0 : score / max;
}

export function localFilterProducts(allProducts, filter) {
  const {
    category,
    budgetMax,
    preferBrand,
    needs,
    topK = 8,
  } = filter || {};

  const budget = typeof budgetMax === 'number' ? budgetMax : Infinity;

  const candidates = allProducts
    .filter((p) => {
      if (category && normalizeText(p.category) !== normalizeText(category)) return false;
      if (typeof p.price === 'number' && p.price > budget) return false;
      if (preferBrand && p.brand && !normalizeText(p.brand).includes(normalizeText(preferBrand))) {
        // allow non-matching brands; just down-rank later
      }
      return true;
    })
    .map((p) => {
      const s = scoreByNeeds(p, {
        gaming: needs?.gaming,
        camera: needs?.camera,
        battery: needs?.battery,
        preferBrand,
        minRating: needs?.minRating,
      });

      // Additional deterministic boosts
      let boost = 0;
      if (typeof p.camera?.rearMP === 'number' && needs?.camera) {
        boost += clamp01((p.camera.rearMP - 40) / 160) * 0.08;
      }
      if (typeof p.display?.refreshHz === 'number' && needs?.gaming) {
        boost += clamp01((p.display.refreshHz - 60) / 90) * 0.08;
      }
      if (typeof p.batteryMAh === 'number' && needs?.battery) {
        boost += clamp01((p.batteryMAh - 4500) / 1000) * 0.06;
      }
      const priceTightness = budget !== Infinity && typeof p.price === 'number' ? clamp01((budget - p.price) / budget) : 0;
      boost += priceTightness * 0.02;

      return { product: p, score: s + boost };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);

  return candidates;
}

function normalizeText(s) {
  return String(s || '').toLowerCase();
}

