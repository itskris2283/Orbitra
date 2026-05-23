import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';

const ACCEPTED_TYPES = {
  'application/pdf': ['.pdf'],
  'image/png': ['.png'],
  'image/jpeg': ['.jpg', '.jpeg'],
};

const MAX_SIZE = 10 * 1024 * 1024; // 10MB

const UploadBox = ({ onFileAccepted, uploading, progress, status }) => {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);

  const onDrop = useCallback(
    (acceptedFiles, rejectedFiles) => {
      if (rejectedFiles.length > 0) {
        const err = rejectedFiles[0].errors[0];
        if (err.code === 'file-too-large') {
          alert('File is too large. Maximum size is 10MB.');
        } else if (err.code === 'file-invalid-type') {
          alert('Invalid file type. Please upload PDF, PNG, or JPG files.');
        }
        return;
      }

      const f = acceptedFiles[0];
      if (!f) return;
      setFile(f);

      // Generate image preview for images
      if (f.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => setPreview(reader.result);
        reader.readAsDataURL(f);
      } else {
        setPreview(null);
      }

      onFileAccepted(f);
    },
    [onFileAccepted]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPTED_TYPES,
    maxSize: MAX_SIZE,
    maxFiles: 1,
    disabled: uploading,
  });

  const removeFile = (e) => {
    e.stopPropagation();
    setFile(null);
    setPreview(null);
  };

  const statusMessages = {
    idle: null,
    uploading: 'Uploading file...',
    extracting: '🔍 Extracting text via OCR...',
    processing: '🧠 AI is analyzing your documents...',
    generating: '✈️ Generating your personalized itinerary...',
    done: '✅ Done!',
    error: '❌ Something went wrong.',
  };

  return (
    <div className="space-y-4">
      {/* Drop Zone */}
      <div
        {...getRootProps()}
        className={`dropzone p-12 text-center transition-all ${
          isDragActive ? 'active' : ''
        } ${uploading ? 'opacity-60 pointer-events-none' : ''}`}
      >
        <input {...getInputProps()} />

        <AnimatePresence mode="wait">
          {file ? (
            <motion.div
              key="file"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex flex-col items-center gap-4"
            >
              {/* Image preview or file icon */}
              {preview ? (
                <img
                  src={preview}
                  alt="Preview"
                  className="max-h-40 rounded-xl object-contain border border-indigo-500/30"
                />
              ) : (
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center"
                  style={{ background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)' }}>
                  <span className="text-3xl">📄</span>
                </div>
              )}

              <div>
                <p className="font-semibold text-white">{file.name}</p>
                <p className="text-sm text-slate-400 mt-1">
                  {(file.size / 1024 / 1024).toFixed(2)} MB · {file.type.split('/')[1].toUpperCase()}
                </p>
              </div>

              {!uploading && (
                <button
                  onClick={removeFile}
                  className="btn-ghost text-xs py-1.5 px-3"
                >
                  Remove file
                </button>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-4"
            >
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                className="w-20 h-20 rounded-2xl flex items-center justify-center"
                style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)' }}
              >
                <span className="text-4xl">📂</span>
              </motion.div>

              <div>
                <p className="font-semibold text-white text-lg">
                  {isDragActive ? 'Drop your file here' : 'Drag & drop your document'}
                </p>
                <p className="text-slate-400 text-sm mt-1">
                  or click to browse files
                </p>
              </div>

              <div className="flex gap-2 flex-wrap justify-center">
                {['PDF', 'PNG', 'JPG', 'JPEG'].map((type) => (
                  <span key={type} className="badge badge-primary">{type}</span>
                ))}
              </div>

              <p className="text-xs text-slate-500">Maximum file size: 10MB</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Upload Progress */}
      <AnimatePresence>
        {uploading && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="glass-card p-4 space-y-3"
          >
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
              <p className="text-sm text-slate-300 font-medium">
                {statusMessages[status] || 'Processing...'}
              </p>
            </div>

            {/* Progress bar */}
            {progress > 0 && progress < 100 && (
              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: 'linear-gradient(90deg, #6366f1, #a855f7)' }}
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            )}

            {/* Indeterminate bar for OCR/AI steps */}
            {(status === 'extracting' || status === 'processing' || status === 'generating') && (
              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <motion.div
                  className="h-full rounded-full w-1/3"
                  style={{ background: 'linear-gradient(90deg, #6366f1, #a855f7)' }}
                  animate={{ x: ['0%', '250%', '0%'] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                />
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UploadBox;
