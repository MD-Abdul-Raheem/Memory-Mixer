import React from 'react';

interface ImageUploaderProps {
  id: string;
  title: string;
  onFileSelect: (file: File) => void;
  imagePreviewUrl: string | null;
  icon: React.ReactNode;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ id, title, onFileSelect, imagePreviewUrl, icon }) => {

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      onFileSelect(event.target.files[0]);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (event.dataTransfer.files && event.dataTransfer.files[0]) {
      onFileSelect(event.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.stopPropagation();
  };
  
  return (
    <div className="w-full flex flex-col items-center gap-3">
      <h3 className="text-xl font-semibold text-gray-200">{title}</h3>
      <label
        htmlFor={id}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        className="w-full h-64 md:h-80 bg-white/10 backdrop-blur-sm border-2 border-dashed border-gray-400 rounded-lg flex justify-center items-center cursor-pointer hover:border-blue-400 hover:bg-white/20 transition-colors duration-300 relative overflow-hidden shadow-lg"
      >
        <input
          id={id}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />
        {imagePreviewUrl ? (
          <img src={imagePreviewUrl} alt={title} className="w-full h-full object-cover" />
        ) : (
          <div className="text-center text-gray-300 flex flex-col items-center gap-2 p-4">
            {icon}
            <span className="font-medium">Drag & drop or click to upload</span>
          </div>
        )}
      </label>
    </div>
  );
};

export default ImageUploader;
