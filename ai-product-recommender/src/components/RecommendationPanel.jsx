import LoadingSkeleton from './LoadingSkeleton';
import ProductCard from './ProductCard';

function findProductById(products, id) {
  return products.find((p) => p.id === id);
}

export default function RecommendationPanel({ status, result, products }) {
  if (status === 'loading') {
    return (
      <div className="mt-8">
        <LoadingSkeleton />
      </div>
    );
  }

  if (!result) {
    return (
      <div className="mt-8 text-white/70">
        Type what you want and press <span className="font-semibold">Recommend</span>.
      </div>
    );
  }

  const bestProduct = result.best ? findProductById(products, result.best.id) : null;

  if (!bestProduct) {
    return (
      <div className="mt-8 rounded-3xl border border-white/10 bg-white/5 p-6">
        <div className="text-lg font-bold text-white">Couldn't find an exact match.</div>
        <div className="mt-2 text-sm text-white/70">AI found the closest alternatives.</div>
      </div>
    );
  }

  return (
    <div className="mt-8 space-y-6">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="md:col-span-2">
          <ProductCard
            best
            title={result.best.name}
            price={bestProduct.price}
            rating={bestProduct.rating}
            why={result.best.why}
            onBuy={() => window.alert(`Buy: ${result.best.name}`)}
          />
        </div>
        <div className="md:col-span-1">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
            <div className="text-sm font-semibold text-white/80">AI Thinking</div>
            <div className="mt-3 space-y-2 text-sm text-white/70">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300">✔</span>
                <span>Budget matched</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300">✔</span>
                <span>Gaming performance</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300">✔</span>
                <span>Good camera</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300">✔</span>
                <span>Battery</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div>
        <div className="text-white/80 font-semibold mb-3">Other Matches</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(result.alternatives || []).slice(0, 4).map((alt) => {
            const p = findProductById(products, alt.id);
            if (!p) return null;
            return (
              <ProductCard
                key={alt.id}
                title={alt.name}
                price={p.price}
                rating={p.rating}
                why={alt.why}
                onBuy={() => window.alert(`Buy: ${alt.name}`)}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}

