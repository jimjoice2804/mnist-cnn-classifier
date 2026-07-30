'use client';
import { ImageUploader } from '@/components/ImageUploader';
import { DigitCanvas } from '@/components/DigitCanvas';
import { useState, useRef } from 'react';
import type { PredictionResponse } from '@/types/prediction';
import { predictDigit } from '@/lib/api';
import { PredictionResult } from '@/components/PredictionResult';
import type { DigitCanvasHandle } from '@/components/DigitCanvas';

type InputMode = 'upload' | 'draw';

export const DigitClassifier = () => {
  const [inputMode, setInputMode] = useState<InputMode>('upload');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [prediction, setPrediction] = useState<PredictionResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const canvasRef = useRef<DigitCanvasHandle>(null);
  const [isCanvasBlank, setIsCanvasBlank] = useState<boolean>(true);

  function handleModeChange(inputmode: InputMode) {
    if (inputmode === inputMode) {
      return;
    }

    setInputMode(inputmode);
    setSelectedFile(null);
    setError(null);
    setPrediction(null);
    setIsCanvasBlank(true);
  }

  function handleCanvasBlankChange(blank: boolean) {
    setIsCanvasBlank(blank);

    if (blank) {
      setError(null);
      setPrediction(null);
    }
  }

  async function handleClassify() {
    if (inputMode === 'upload' && !selectedFile) {
      return;
    }

    if (inputMode === 'draw' && isCanvasBlank) {
      return;
    }

    setIsLoading(true);
    setError(null);
    setPrediction(null);

    try {
      let image: Blob;

      if (inputMode === 'upload') {
        image = selectedFile!;
      } else {
        const canvas = canvasRef.current;
        if (!canvas) {
          throw new Error('Canvas is unavailable.');
        }

        image = await canvas.exportPng();
      }

      const predictResult = await predictDigit(image);
      setPrediction(predictResult);
    } catch (caughtValue) {
      if (caughtValue instanceof Error) {
        setError(caughtValue);
      } else {
        setError(
          new Error('An unexpected error occurred, while making predictions!!'),
        );
      }
    } finally {
      setIsLoading(false);
    }
  }
  return (
    <main className="min-h-screen bg-linear-to-br from-slate-950 via-indigo-950 to-slate-900 flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2 tracking-tight">
            MNIST Classifier
          </h1>

          <p className="text-indigo-300 text-sm">
            {inputMode === 'upload'
              ? 'Upload a handwritten digit image to classify'
              : 'Draw a handwritten digit to classify'}
          </p>
        </div>

        <div className="flex justify-center gap-4 mb-6">
          <button
            onClick={() => handleModeChange('upload')}
            aria-pressed={inputMode === 'upload'}
            type="button"
            disabled={isLoading}
            className={`px-6 py-2 rounded-xl cursor-pointer transition-all duration-200 font-medium
            disabled:opacity-40
            disabled:cursor-not-allowed
            ${
              inputMode === 'upload'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                : 'bg-slate-800/50 text-slate-400 hover:bg-slate-800 hover:text-slate-300'
            }`}
          >
            Upload Image
          </button>
          <button
            onClick={() => handleModeChange('draw')}
            aria-pressed={inputMode === 'draw'}
            type="button"
            disabled={isLoading}
            className={`px-6 py-2 rounded-xl cursor-pointer transition-all
            disabled:opacity-40
            disabled:cursor-not-allowed duration-200 font-medium ${
              inputMode === 'draw'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                : 'bg-slate-800/50 text-slate-400 hover:bg-slate-800 hover:text-slate-300'
            }`}
          >
            Draw Digit
          </button>
        </div>

        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-4 sm:p-8">
          {inputMode === 'upload' ? (
            <ImageUploader
              selectedFileProp={selectedFile}
              onFileChange={setSelectedFile}
              setError={setError}
              setPrediction={setPrediction}
            />
          ) : (
            <DigitCanvas
              ref={canvasRef}
              onBlankChange={handleCanvasBlankChange}
            />
          )}

          <button
            type="button"
            onClick={handleClassify}
            disabled={
              isLoading ||
              (inputMode === 'upload' ? !selectedFile : isCanvasBlank)
            }
            className="mt-6 w-full py-3 px-6 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold rounded-xl"
          >
            {isLoading ? 'Classifying…' : 'Classify Digit'}
          </button>

          {error && (
            <div className="mt-4 px-4 py-3 bg-rose-500/10 border border-rose-500/20 rounded-lg">
              <p className="text-sm font-medium text-rose-300">
                {error?.message}
              </p>
            </div>
          )}
        </div>

        {isLoading && (
          <div className="mt-6 bg-white/5 border border-white/10 rounded-2xl p-6">
            <p className="text-center text-sm font-medium text-indigo-300">
              Analyzing your digit…
            </p>
          </div>
        )}

        {prediction && <PredictionResult prediction={prediction} />}

        <p className="text-center text-slate-600 text-xs mt-6">
          Supports handwritten digits 0–9
        </p>
      </div>
    </main>
  );
};
