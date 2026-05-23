import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { uploadAPI, itineraryAPI } from '../services/api';
import Navbar from '../components/Navbar';
import UploadBox from '../components/UploadBox';
import toast from 'react-hot-toast';

const STEPS = [
  { id: 1, label: 'Upload Document', icon: '📤' },
  { id: 2, label: 'Review Extracted Text', icon: '🔍' },
  { id: 3, label: 'Generate Itinerary', icon: '✨' },
];

const UploadPage = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [file, setFile] = useState(null);
  const [uploadResult, setUploadResult] = useState(null);
  const [editedText, setEditedText] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState('idle');
  const [generating, setGenerating] = useState(false);

  const handleFileAccepted = useCallback(async (acceptedFile) => {
    setFile(acceptedFile);
    setUploadResult(null);
    setEditedText('');

    const formData = new FormData();
    formData.append('file', acceptedFile);

    setUploading(true);
    setUploadStatus('uploading');

    try {
      // Step 1: Upload and OCR
      setUploadStatus('uploading');
      const { data } = await uploadAPI.uploadFile(formData, (pct) => {
        setUploadProgress(pct);
        if (pct === 100) setUploadStatus('extracting');
      });

      setUploadStatus('done');
      setUploadResult(data.data);
      setEditedText(data.data.extractedText || '');

      setTimeout(() => {
        setUploading(false);
        setStep(2);
        toast.success('Document processed successfully!');
      }, 600);
    } catch (err) {
      setUploadStatus('error');
      setUploading(false);
      const msg = err.response?.data?.message || 'Upload failed. Please try again.';
      toast.error(msg);
    }
  }, []);

  const handleGenerate = async () => {
    if (!editedText.trim() && !uploadResult?.originalFile) {
      toast.error('No content to generate itinerary from');
      return;
    }

    setGenerating(true);
    setUploadStatus('generating');

    try {
      const { data } = await itineraryAPI.generate({
        extractedText: editedText,
        originalFile: uploadResult?.originalFile || '',
        filePath: uploadResult?.filePath || '',
      });

      toast.success('Itinerary generated! 🎉');
      navigate(`/itinerary/${data.data._id}`);
    } catch (err) {
      setGenerating(false);
      setUploadStatus('idle');
      const msg = err.response?.data?.message || 'Generation failed. Please try again.';
      toast.error(msg);
    }
  };

  return (
    <div className="min-h-screen" style={{ background: '#080c14' }}>
      <Navbar />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <h1 className="text-3xl font-bold text-white mb-2" style={{ fontFamily: 'Outfit, sans-serif' }}>
            Plan your trip with <span className="gradient-text">AI</span>
          </h1>
          <p className="text-slate-400">
            Upload your travel documents and get a personalized itinerary in seconds
          </p>
        </motion.div>

        {/* Step Progress */}
        <div className="flex items-center justify-center gap-4 mb-10">
          {STEPS.map((s, i) => (
            <div key={s.id} className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <motion.div
                  animate={{
                    background: step >= s.id
                      ? 'linear-gradient(135deg, #6366f1, #8b5cf6)'
                      : 'rgba(30,41,59,0.8)',
                    scale: step === s.id ? 1.15 : 1,
                  }}
                  className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold border"
                  style={{
                    border: step >= s.id ? '1px solid rgba(99,102,241,0.4)' : '1px solid rgba(255,255,255,0.1)',
                    color: step >= s.id ? 'white' : '#64748b',
                  }}
                >
                  {step > s.id ? '✓' : s.icon}
                </motion.div>
                <span className={`text-xs font-medium hidden sm:block transition-colors ${
                  step >= s.id ? 'text-indigo-300' : 'text-slate-600'
                }`}>
                  {s.label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div className="w-8 sm:w-16 h-px transition-all"
                  style={{ background: step > s.id ? 'rgba(99,102,241,0.5)' : 'rgba(255,255,255,0.08)' }} />
              )}
            </div>
          ))}
        </div>

        {/* Step Content */}
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <div className="glass-card p-8">
                <h2 className="text-xl font-semibold text-white mb-2">Upload your document</h2>
                <p className="text-slate-400 text-sm mb-6">
                  We support flight tickets, hotel reservations, train tickets, and other travel documents
                </p>
                <UploadBox
                  onFileAccepted={handleFileAccepted}
                  uploading={uploading}
                  progress={uploadProgress}
                  status={uploadStatus}
                />
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <div className="glass-card p-8 space-y-6">
                <div>
                  <h2 className="text-xl font-semibold text-white mb-1">Review extracted text</h2>
                  <p className="text-slate-400 text-sm">
                    Our OCR extracted this text from your document. Review and edit if needed before AI processing.
                  </p>
                </div>

                {/* File info */}
                {uploadResult && (
                  <div className="flex items-center gap-3 p-3 rounded-xl"
                    style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)' }}>
                    <span className="text-2xl">📄</span>
                    <div>
                      <p className="text-sm text-white font-medium">{uploadResult.originalFile}</p>
                      <p className="text-xs text-slate-400">{uploadResult.textLength} characters extracted</p>
                    </div>
                  </div>
                )}

                {/* Editable text area */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Extracted Text
                    <span className="ml-2 text-slate-500 text-xs font-normal">(you can edit this)</span>
                  </label>
                  <textarea
                    id="extracted-text"
                    value={editedText}
                    onChange={e => setEditedText(e.target.value)}
                    rows={10}
                    className="input-field font-mono text-xs resize-none"
                    placeholder="No text was extracted. You can manually type your travel details here..."
                  />
                  {!editedText.trim() && (
                    <p className="text-amber-400 text-xs mt-2">
                      ⚠️ No text was extracted. The AI will generate a basic itinerary. Consider adding travel details manually.
                    </p>
                  )}
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => setStep(1)}
                    className="btn-ghost py-2.5 px-4"
                  >
                    ← Back
                  </button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setStep(3)}
                    className="btn-primary flex-1 py-2.5"
                  >
                    Continue to Generate →
                  </motion.button>
                </div>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <div className="glass-card p-8 space-y-6 text-center">
                <div>
                  <div className="text-6xl mb-4 animate-float inline-block">🧠</div>
                  <h2 className="text-2xl font-bold text-white mb-2" style={{ fontFamily: 'Outfit, sans-serif' }}>
                    Ready to generate your itinerary
                  </h2>
                  <p className="text-slate-400 text-sm max-w-md mx-auto">
                    Our AI will analyze your travel documents, extract key details, and create a beautiful
                    personalized day-by-day itinerary with local tips, dining recommendations, and more.
                  </p>
                </div>

                {/* What AI will do */}
                <div className="grid grid-cols-2 gap-3 text-left">
                  {[
                    { icon: '✈️', label: 'Extract flight details' },
                    { icon: '🏨', label: 'Identify hotel bookings' },
                    { icon: '🗓️', label: 'Build day-by-day plan' },
                    { icon: '🍽️', label: 'Suggest dining options' },
                    { icon: '🗺️', label: 'Recommend attractions' },
                    { icon: '💰', label: 'Estimate trip budget' },
                    { icon: '🧳', label: 'Create packing list' },
                    { icon: '🌤️', label: 'Add weather tips' },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-slate-300">
                      <span>{item.icon}</span>
                      <span>{item.label}</span>
                    </div>
                  ))}
                </div>

                {generating && (
                  <div className="space-y-3">
                    <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <motion.div
                        className="h-full rounded-full w-1/4"
                        style={{ background: 'linear-gradient(90deg, #6366f1, #a855f7, #ec4899)' }}
                        animate={{ x: ['0%', '300%', '0%'] }}
                        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                      />
                    </div>
                    <p className="text-indigo-300 text-sm">
                      {uploadStatus === 'generating' ? '✈️ AI is crafting your itinerary...' : 'Processing...'}
                    </p>
                  </div>
                )}

                <div className="flex gap-3">
                  <button
                    onClick={() => setStep(2)}
                    className="btn-ghost py-2.5 px-4"
                    disabled={generating}
                  >
                    ← Back
                  </button>
                  <motion.button
                    whileHover={{ scale: generating ? 1 : 1.03 }}
                    whileTap={{ scale: generating ? 1 : 0.97 }}
                    onClick={handleGenerate}
                    disabled={generating}
                    className="btn-primary flex-1 py-3 text-base rounded-xl"
                  >
                    {generating ? (
                      <span className="flex items-center justify-center gap-2">
                        <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Generating Itinerary...
                      </span>
                    ) : (
                      '✨ Generate My Itinerary'
                    )}
                  </motion.button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default UploadPage;
