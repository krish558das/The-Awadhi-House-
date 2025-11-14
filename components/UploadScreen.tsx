
import React, { useState, useCallback } from 'react';
import type { MenuCategory } from '../types';
import { generateMenuFromPdf } from '../services/geminiService';
import { UploadIcon } from './icons/UploadIcon';
import { SpinnerIcon } from './icons/SpinnerIcon';

interface UploadScreenProps {
  onMenuGenerated: (data: MenuCategory[]) => void;
}

export const UploadScreen: React.FC<UploadScreenProps> = ({ onMenuGenerated }) => {
  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError(null);
    }
  };

  const handleGenerateMenu = async () => {
    if (!file) {
      setError('Please select a PDF file first.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = async () => {
        try {
          const base64String = (reader.result as string).split(',')[1];
          const menuData = await generateMenuFromPdf(base64String);
          onMenuGenerated(menuData);
        } catch (err) {
          console.error(err);
          setError('Failed to generate menu. The AI model could not process the PDF. Please try a different file.');
          setIsLoading(false);
        }
      };
      reader.onerror = () => {
        setError('Failed to read the file.');
        setIsLoading(false);
      };
    } catch (err) {
      console.error(err);
      setError('An unexpected error occurred.');
      setIsLoading(false);
    }
  };
  
  const handleDragEvents = (e: React.DragEvent<HTMLDivElement>, isEntering: boolean) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(isEntering);
  };
  
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        if (e.dataTransfer.files[0].type === "application/pdf") {
            setFile(e.dataTransfer.files[0]);
            setError(null);
        } else {
            setError("Please drop a PDF file.");
        }
    }
  };


  return (
    <div className="max-w-2xl mx-auto text-center">
      <h2 className="text-3xl font-bold text-gray-800 mb-2">Upload Your Menu</h2>
      <p className="text-lg text-gray-600 mb-8">
        Simply upload your menu in PDF format, and our AI will create a beautiful, digital version for your guests.
      </p>

      <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-200">
        <div
          onDragEnter={(e) => handleDragEvents(e, true)}
          onDragLeave={(e) => handleDragEvents(e, false)}
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          className={`relative border-2 border-dashed rounded-lg p-12 transition-colors ${isDragging ? 'border-indigo-600 bg-indigo-50' : 'border-gray-300'}`}
        >
          <input
            type="file"
            id="file-upload"
            accept="application/pdf"
            onChange={handleFileChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            disabled={isLoading}
          />
          <div className="flex flex-col items-center justify-center space-y-4 text-gray-500">
            <UploadIcon className="w-12 h-12" />
            <p className="text-lg font-medium">
              <span className="text-indigo-600 font-semibold">Click to upload</span> or drag and drop
            </p>
            <p className="text-sm">PDF only</p>
          </div>
        </div>

        {file && !isLoading && (
          <div className="mt-6 text-left p-4 bg-gray-100 rounded-md">
            <p className="font-semibold text-gray-700">Selected file:</p>
            <p className="text-indigo-600 truncate">{file.name}</p>
          </div>
        )}

        {error && (
          <div className="mt-6 p-3 bg-red-100 text-red-700 rounded-md text-center">
            {error}
          </div>
        )}

        <div className="mt-8">
          <button
            onClick={handleGenerateMenu}
            disabled={!file || isLoading}
            className="w-full flex items-center justify-center px-8 py-4 bg-indigo-600 text-white text-lg font-semibold rounded-lg shadow-md hover:bg-indigo-700 disabled:bg-indigo-300 disabled:cursor-not-allowed transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            {isLoading ? (
              <>
                <SpinnerIcon className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" />
                Generating...
              </>
            ) : (
              'Create My Menu'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
