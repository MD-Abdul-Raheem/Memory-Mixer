import React, { useState, useCallback, useEffect } from 'react';
import { UploadedFile } from './types';
import { fileToUploadedFile } from './utils/fileUtils';
import { generateMixedImage } from './services/geminiService';
import ImageUploader from './components/ImageUploader';
import Spinner from './components/Spinner';
import { PhotoIcon, UserIcon, SparklesIcon, DownloadIcon } from './components/icons';

const loadingMessages = [
  "Mixing your memories...",
  "Scanning facial features...",
  "Generating a new personality...",
  "Working our AI magic...",
  "Creating a new moment...",
  "This might take a little while...",
];

const App: React.FC = () => {
  const [groupPhoto, setGroupPhoto] = useState<UploadedFile | null>(null);
  const [personPhoto, setPersonPhoto] = useState<UploadedFile | null>(null);
  const [userPrompt, setUserPrompt] = useState<string>('');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingMessageIndex, setLoadingMessageIndex] = useState(0);

  useEffect(() => {
    if (isLoading) {
      const intervalId = setInterval(() => {
        setLoadingMessageIndex((prevIndex) => (prevIndex + 1) % loadingMessages.length);
      }, 3000);
      return () => clearInterval(intervalId);
    }
  }, [isLoading]);

  useEffect(() => {
    // Cleanup object URLs to avoid memory leaks
    return () => {
      if (groupPhoto) URL.revokeObjectURL(groupPhoto.previewUrl);
      if (personPhoto) URL.revokeObjectURL(personPhoto.previewUrl);
    };
  }, [groupPhoto, personPhoto]);

  const handleFileSelect = useCallback(async (file: File, type: 'group' | 'person') => {
    setError(null);
    try {
      const uploadedFile = await fileToUploadedFile(file);
      if (type === 'group') {
        if (groupPhoto) URL.revokeObjectURL(groupPhoto.previewUrl);
        setGroupPhoto(uploadedFile);
      } else {
        if (personPhoto) URL.revokeObjectURL(personPhoto.previewUrl);
        setPersonPhoto(uploadedFile);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process file.');
    }
  }, [groupPhoto, personPhoto]);

  const handleGenerate = useCallback(async () => {
    if (!groupPhoto || !personPhoto) {
      setError("Please upload both images before generating.");
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const resultImage = await generateMixedImage(groupPhoto, personPhoto, userPrompt);
      setGeneratedImage(resultImage);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [groupPhoto, personPhoto, userPrompt]);

  const handleReset = useCallback(() => {
    if (groupPhoto) URL.revokeObjectURL(groupPhoto.previewUrl);
    if (personPhoto) URL.revokeObjectURL(personPhoto.previewUrl);
    setGroupPhoto(null);
    setPersonPhoto(null);
    setGeneratedImage(null);
    setError(null);
    setIsLoading(false);
    setUserPrompt('');
  }, [groupPhoto, personPhoto]);

  const handleDownload = useCallback(() => {
    if (!generatedImage) return;
    const link = document.createElement('a');
    link.href = generatedImage;
    link.download = 'memory-mixer-result.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [generatedImage]);

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="text-center flex flex-col items-center justify-center gap-4 h-full p-8">
          <Spinner />
          <p className="text-xl font-semibold text-white animate-pulse">
            {loadingMessages[loadingMessageIndex]}
          </p>
        </div>
      );
    }

    if (generatedImage) {
      return (
        <div className="w-full max-w-2xl mx-auto flex flex-col items-center gap-6 p-4">
          <h2 className="text-3xl font-bold text-white text-center">Your Memory, Mixed!</h2>
          <div className="w-full bg-white/10 p-2 rounded-lg shadow-2xl">
            <img src={generatedImage} alt="Generated" className="w-full h-auto object-contain rounded-md" />
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-4 mt-4">
            <button
              onClick={handleDownload}
              className="flex items-center justify-center gap-3 w-full sm:w-auto px-6 py-3 bg-blue-600 text-white font-semibold rounded-full hover:bg-blue-500 transition-all duration-300 transform hover:scale-105 shadow-lg"
            >
              <DownloadIcon className="w-5 h-5" />
              <span>Download Image</span>
            </button>
            <button
              onClick={handleReset}
              className="flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 bg-gray-600 text-white font-semibold rounded-full hover:bg-gray-500 transition-colors duration-300"
            >
              Start Over
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="w-full flex flex-col items-center gap-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
          <ImageUploader
            id="group-photo"
            title="1. Upload Group Photo"
            onFileSelect={(file) => handleFileSelect(file, 'group')}
            imagePreviewUrl={groupPhoto?.previewUrl || null}
            icon={<PhotoIcon className="w-12 h-12" />}
          />
          <ImageUploader
            id="person-photo"
            title="2. Upload Person's Photo"
            onFileSelect={(file) => handleFileSelect(file, 'person')}
            imagePreviewUrl={personPhoto?.previewUrl || null}
            icon={<UserIcon className="w-12 h-12" />}
          />
        </div>
        <div className="w-full flex flex-col items-center gap-3">
          <h3 className="text-xl font-semibold text-gray-200">3. Add Instructions (Optional)</h3>
          <textarea
            value={userPrompt}
            onChange={(e) => setUserPrompt(e.target.value)}
            placeholder="e.g., 'Add her standing next to the person in the red shirt, smiling.'"
            className="w-full h-24 p-3 bg-white/10 backdrop-blur-sm border-2 border-gray-400 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-400 transition-colors duration-300"
            aria-label="Instructions for image generation"
          />
        </div>
        <button
          disabled={!groupPhoto || !personPhoto || isLoading}
          onClick={handleGenerate}
          className="flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-purple-500 to-blue-500 text-white font-bold text-lg rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100 disabled:shadow-lg"
        >
          <SparklesIcon className="w-6 h-6" />
          <span>Mix Memories</span>
        </button>
      </div>
    );
  };

  return (
    <div className="min-h-screen w-full bg-gray-900 bg-gradient-to-br from-gray-900 via-purple-900/50 to-blue-900/50 text-white flex flex-col items-center justify-center p-4 sm:p-6 md:p-8">
      <main className="w-full max-w-4xl flex flex-col items-center gap-6">
        <header className="text-center">
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-400">
                Memory Mixer
            </h1>
          <p className="mt-2 text-lg text-gray-300 max-w-2xl">
            Upload two photos and let AI magically blend them into one seamless memory.
          </p>
        </header>
        
        {error && (
            <div className="bg-red-500/20 border border-red-500 text-red-300 px-4 py-3 rounded-md relative text-center w-full max-w-2xl" role="alert">
                <strong className="font-bold">Oops! </strong>
                <span className="block sm:inline">{error}</span>
            </div>
        )}

        <div className="w-full p-4 md:p-8 bg-black/20 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/10">
            {renderContent()}
        </div>
      </main>
      <footer className="text-center text-gray-500 mt-8 text-sm">
        <p>Powered by Gemini 2.5 Flash Image</p>
      </footer>
    </div>
  );
};

export default App;