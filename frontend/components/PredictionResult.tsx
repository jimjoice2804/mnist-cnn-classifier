import type { PredictionResponse } from "@/types/prediction";

interface PredictionResultProps {
  prediction: PredictionResponse;
}

export const PredictionResult = ({ prediction }: PredictionResultProps) => {
  return (
    <div className="mt-6 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-6 animate-[fadeIn_0.4s_ease-out]">
      {/* Predicted Digit */}
      <div className="text-center mb-6">
        <p className="text-xs uppercase tracking-widest text-slate-400 mb-2">Predicted Digit</p>

        <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-indigo-500/20 border border-indigo-500/30">
          <span className="text-5xl font-bold text-indigo-300">{prediction.prediction}</span>
        </div>

        <p className="mt-3 text-sm text-slate-400">
          Confidence:{" "}
          <span className="font-semibold text-emerald-400">
            {(prediction.confidence * 100).toFixed(2)}%
          </span>
        </p>
      </div>

      {/* Probability Distribution */}
      <div>
        <p className="text-xs uppercase tracking-widest text-slate-400 mb-3">
          Probability Distribution
        </p>

        <div className="space-y-2">
          {prediction.probabilities.map((probability, digit) => {
            const isPrediction = digit === prediction.prediction;

            return (
              <div key={digit} className="flex items-center gap-3">
                <span
                  className={`text-xs font-mono w-4 text-center ${
                    isPrediction ? "text-indigo-300 font-bold" : "text-slate-500"
                  }`}
                >
                  {digit}
                </span>

                <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ease-out ${
                      isPrediction ? "bg-indigo-500" : "bg-slate-600"
                    }`}
                    style={{ width: `${(probability * 100).toFixed(1)}%` }}
                  />
                </div>

                <span
                  className={`text-xs font-mono w-14 text-right ${
                    isPrediction ? "text-indigo-300 font-bold" : "text-slate-500"
                  }`}
                >
                  {(probability * 100).toFixed(1)}%
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
