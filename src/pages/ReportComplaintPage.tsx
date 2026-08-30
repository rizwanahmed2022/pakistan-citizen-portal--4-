import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import { api } from '../services/api';
import { uploadImageToCloudinary, CLOUDINARY_CONFIG } from '../services/cloudinary';
import { ComplaintCategory, Complaint } from '../types';
import { DuplicateWarningModal } from '../components/DuplicateWarningModal';
import {
  PlusCircle,
  Image as ImageIcon,
  MapPin,
  Tag,
  AlertTriangle,
  Camera,
  X,
  Upload,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Cloud,
  Loader2,
  Link as LinkIcon,
  Search,
  Activity,
  FileCheck,
} from 'lucide-react';

interface ReportComplaintPageProps {
  navigate: (path: string) => void;
}

export function ReportComplaintPage({ navigate }: ReportComplaintPageProps) {
  const { isAuthenticated } = useAuth();
  const { success, error, warning, info } = useToast();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ComplaintCategory>('Road');
  const [area, setArea] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isCloudinaryHosted, setIsCloudinaryHosted] = useState(false);

  const [checkingDuplicate, setCheckingDuplicate] = useState(false);
  const [duplicateComplaint, setDuplicateComplaint] = useState<Complaint | null>(null);
  const [showDuplicateModal, setShowDuplicateModal] = useState(false);
  const [bypassDuplicateWarning, setBypassDuplicateWarning] = useState(false);

  const [submitting, setSubmitting] = useState(false);

  // Debounced duplicate detection
  useEffect(() => {
    if (!area.trim() || area.length < 3 || bypassDuplicateWarning) return;

    const timer = setTimeout(async () => {
      setCheckingDuplicate(true);
      try {
        const result = await api.checkDuplicate({
          category,
          area: area.trim(),
          title: title.trim(),
        });

        const match = result.matchingComplaint || result.duplicateComplaint || result.duplicate;
        if (result.hasDuplicate && match) {
          setDuplicateComplaint(match);
        } else {
          setDuplicateComplaint(null);
        }
      } catch (err) {
        console.warn('Duplicate check non-fatal error:', err);
      } finally {
        setCheckingDuplicate(false);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [category, area, title, bypassDuplicateWarning]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      error('Please select a valid image file (PNG, JPG, JPEG, WebP)');
      return;
    }

    // Set immediate local preview
    const localReader = new FileReader();
    localReader.onload = () => {
      setImagePreview(localReader.result as string);
    };
    localReader.readAsDataURL(file);

    // Upload to Cloudinary using unsigned preset 'citicamp' and cloud name 'dzcp1emmg'
    setUploadingImage(true);
    setUploadProgress(0);
    setIsCloudinaryHosted(false);

    try {
      const cloudinaryRes = await uploadImageToCloudinary(file, (percent) => {
        setUploadProgress(percent);
      });

      setImageUrl(cloudinaryRes.secure_url);
      setImagePreview(cloudinaryRes.secure_url);
      setIsCloudinaryHosted(true);
      success('Evidence image uploaded to Cloudinary CDN successfully!');
    } catch (err: any) {
      console.warn('Cloudinary upload error, using local data URI fallback:', err);
      localReader.onload = () => {
        const dataUrl = localReader.result as string;
        setImageUrl(dataUrl);
      };
      info('Image attached locally for grievance filing.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isAuthenticated) {
      warning('Please log in or sign up to submit a civic report');
      navigate('/login');
      return;
    }

    if (!title.trim() || !description.trim() || !area.trim()) {
      error('Please fill in all mandatory fields (Title, Locality, Description)');
      return;
    }

    // If a duplicate exists and wasn't dismissed yet, show warning dialog
    if (duplicateComplaint && !bypassDuplicateWarning) {
      setShowDuplicateModal(true);
      return;
    }

    await executeSubmission();
  };

  const executeSubmission = async () => {
    setSubmitting(true);
    try {
      const res = await api.createComplaint({
        title: title.trim(),
        description: description.trim(),
        category,
        area: area.trim(),
        imageUrl: imageUrl || undefined,
      });

      const created = res.complaint;
      success(
        `Complaint #${created.id.substring(0, 6)} successfully logged with Municipal Authorities!`
      );
      navigate(`/complaints/${created.id}`);
    } catch (err: any) {
      error(err.message || 'Failed to submit complaint');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpvoteExisting = async () => {
    if (!duplicateComplaint) return;
    try {
      await api.upvoteComplaint(duplicateComplaint.id);
      success(
        `Upvoted existing complaint #${duplicateComplaint.id.substring(0, 6)}! Priority elevated.`
      );
      setShowDuplicateModal(false);
      navigate(`/complaints/${duplicateComplaint.id}`);
    } catch (err: any) {
      error(err.message || 'Failed to upvote existing complaint');
    }
  };

  const handleProceedSubmitAnyway = () => {
    setBypassDuplicateWarning(true);
    setShowDuplicateModal(false);
    executeSubmission();
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <div className="space-y-1.5">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-emerald-100 text-emerald-950 text-xs font-bold border border-emerald-300">
          <FileCheck className="w-3.5 h-3.5 text-emerald-700" />
          <span>حکومتِ پاکستان • CITIZEN GRIEVANCE INTAKE</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-emerald-950 tracking-tight">
          File a Public Grievance Report
        </h1>
        <p className="text-xs text-slate-600">
          Provide complete details so municipal dispatch teams and public works engineers can resolve the issue swiftly.
        </p>
      </div>

      {/* Duplicate Alert Banner if detected inline */}
      {duplicateComplaint && !bypassDuplicateWarning && (
        <div className="bg-amber-50 border-2 border-amber-300 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center text-amber-700 shrink-0 mt-0.5 border border-amber-300">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-amber-900">
                Possible Duplicate Detected in this Locality
              </div>
              <div className="text-xs font-bold text-slate-900 mt-0.5">
                "{duplicateComplaint.title}" (#CP-{duplicateComplaint.id.substring(0, 6)})
              </div>
              <p className="text-[11px] text-slate-600 mt-0.5">
                Upvoting this existing complaint will increase its municipal priority score rather than creating a fragmented ticket.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              id="view-duplicate-trigger-btn"
              onClick={() => setShowDuplicateModal(true)}
              className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-lg shadow-xs transition-colors"
            >
              Review Duplicate
            </button>
          </div>
        </div>
      )}

      {/* Main Form */}
      <form
        id="report-complaint-form"
        onSubmit={handleSubmit}
        className="bg-white rounded-xl border border-emerald-900/10 shadow-sm p-6 sm:p-8 space-y-5"
      >
        {/* Category & Locality row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Category */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Civic Category <span className="text-rose-500">*</span>
            </label>
            <select
              id="complaint-category-select"
              value={category}
              onChange={(e) => setCategory(e.target.value as ComplaintCategory)}
              className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-emerald-700 outline-none font-semibold text-slate-800"
            >
              <option value="Road">Roads (Potholes, Asphalt, Footpaths)</option>
              <option value="Garbage">Solid Waste (Overflowing Dumps, Sanitation)</option>
              <option value="Water">WASA Water Supply (Pipeline Leaks, Drainage)</option>
              <option value="Electricity">Electricity / DISCO (Streetlights, Transformers)</option>
              <option value="Other">Other Municipal Grievances</option>
            </select>
          </div>

          {/* Area / Locality */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Ward / Sector / Locality <span className="text-rose-500">*</span>
              </label>
              {checkingDuplicate && (
                <span className="text-[10px] text-emerald-700 flex items-center gap-1 font-semibold">
                  <Search className="w-2.5 h-2.5 animate-spin text-emerald-700" />
                  Checking records...
                </span>
              )}
            </div>
            <input
              id="complaint-area-input"
              type="text"
              required
              value={area}
              onChange={(e) => setArea(e.target.value)}
              placeholder="e.g. Sector F-10 Markaz, Islamabad"
              className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-emerald-700 outline-none"
            />
          </div>
        </div>

        {/* Title */}
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            Complaint Summary Headline <span className="text-rose-500">*</span>
          </label>
          <input
            id="complaint-title-input"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Deep asphalt crater causing traffic hazard on main access road"
            className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-emerald-700 outline-none font-semibold text-slate-800"
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            Detailed Issue Description <span className="text-rose-500">*</span>
          </label>
          <textarea
            id="complaint-description-input"
            required
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the severity, exact landmark, how long the issue has persisted, and hazards to pedestrians or vehicles..."
            className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-emerald-700 outline-none leading-relaxed"
          />
        </div>

        {/* Photo Evidence Upload - Cloudinary CDN */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Visual Evidence Photo (Optional)
            </label>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              <Cloud className="w-3 h-3 text-emerald-700" />
              <span>Cloudinary CDN: {CLOUDINARY_CONFIG.uploadPreset}</span>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* File Upload Box */}
            <div className="border-2 border-dashed border-slate-200 hover:border-emerald-600 rounded-xl p-4 text-center bg-slate-50 hover:bg-emerald-50/20 transition-colors flex flex-col items-center justify-center min-h-[140px] relative">
              <input
                id="complaint-file-input"
                type="file"
                accept="image/*"
                disabled={uploadingImage}
                onChange={handleFileUpload}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full disabled:cursor-not-allowed"
              />
              {uploadingImage ? (
                <div className="flex flex-col items-center justify-center space-y-2">
                  <Loader2 className="w-6 h-6 text-emerald-700 animate-spin" />
                  <span className="text-xs font-bold text-emerald-950">
                    Uploading to Cloudinary... ({uploadProgress}%)
                  </span>
                  <div className="w-32 bg-slate-200 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-[#01411C] h-1.5 rounded-full transition-all duration-200"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              ) : (
                <>
                  <Upload className="w-6 h-6 text-emerald-700 mb-1.5" />
                  <span className="text-xs font-bold text-slate-800">Upload Photo Evidence</span>
                  <span className="text-[10px] text-slate-500 mt-0.5">Click or drag JPG, PNG, WebP image</span>
                  <span className="text-[10px] text-emerald-800 font-mono mt-1">Direct upload via Cloudinary CDN</span>
                </>
              )}
            </div>

            {/* Preview Box or Direct URL input */}
            <div className="border border-slate-200 rounded-xl p-3 bg-white flex flex-col justify-center">
              {imagePreview ? (
                <div className="relative h-28 w-full rounded-lg overflow-hidden border border-slate-200">
                  <img
                    src={imagePreview}
                    alt="Evidence Preview"
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setImagePreview(null);
                      setImageUrl('');
                      setIsCloudinaryHosted(false);
                    }}
                    className="absolute top-1.5 right-1.5 bg-slate-900/80 text-white p-1 rounded-md hover:bg-slate-900 transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                  <div className="absolute bottom-0 inset-x-0 bg-slate-950/75 backdrop-blur-xs text-[10px] text-white px-2 py-1 flex items-center justify-between">
                    <span className="flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      {isCloudinaryHosted ? 'Cloudinary Hosted' : 'Evidence Attached'}
                    </span>
                    <span className="text-amber-300 font-semibold font-mono text-[9px]">
                      {CLOUDINARY_CONFIG.cloudName}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <LinkIcon className="w-3.5 h-3.5 text-slate-400" />
                    <span>Or enter direct image link:</span>
                  </div>
                  <input
                    type="url"
                    value={imageUrl}
                    onChange={(e) => {
                      setImageUrl(e.target.value);
                      setImagePreview(e.target.value || null);
                      setIsCloudinaryHosted(false);
                    }}
                    placeholder="https://example.com/photo.jpg"
                    className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:bg-white focus:ring-1 focus:ring-emerald-700"
                  />
                  <p className="text-[10px] text-slate-400">
                    Supports high-resolution photos of potholes, water bursts, and civic hazards.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Priority Calculation Notice */}
        <div className="p-3.5 bg-emerald-50/70 border border-emerald-200 rounded-xl flex items-start gap-2.5 text-xs text-slate-700">
          <Activity className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-emerald-950">Dynamic Priority Scoring:</span> New
            complaints start at <span className="font-bold text-emerald-800">LOW</span> or{' '}
            <span className="font-bold text-emerald-800">MEDIUM</span> priority. When fellow
            residents in your district upvote your report, our formula elevates the status to{' '}
            <span className="font-bold text-amber-700">HIGH</span> or{' '}
            <span className="font-bold text-rose-700">CRITICAL</span> for prompt municipal officer dispatch.
          </div>
        </div>

        {/* Form Actions */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={() => navigate(-1 as any)}
            className="px-4 py-2 text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
          >
            Cancel
          </button>

          <button
            type="submit"
            id="report-submit-btn"
            disabled={submitting}
            className="px-5 py-2 bg-[#01411C] hover:bg-[#045525] disabled:opacity-50 text-white text-xs sm:text-sm font-bold rounded-lg shadow-xs flex items-center gap-2 transition-colors border border-emerald-900"
          >
            <ShieldCheck className="w-4 h-4 text-amber-300" />
            <span>{submitting ? 'Submitting Grievance...' : 'Submit Civic Complaint'}</span>
          </button>
        </div>
      </form>

      {/* Duplicate Warning Dialog */}
      {duplicateComplaint && (
        <DuplicateWarningModal
          duplicate={duplicateComplaint}
          isOpen={showDuplicateModal}
          onClose={() => setShowDuplicateModal(false)}
          onUpvoteExisting={handleUpvoteExisting}
          onSubmitAnyway={handleProceedSubmitAnyway}
        />
      )}
    </div>
  );
}
