import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useSelector } from "react-redux";

const Icon = ({ name, className = "" }) => (
  <span className={`material-symbols-outlined ${className}`} style={{ fontSize: 'inherit' }}>
    {name}
  </span>
)

const RequestCandidate = () => {
  const [party, setParty] = useState("");
  const [electionId, setElectionId] = useState("");
  const [electionSymbol, setElectionSymbol] = useState(null);
  const [symbolPreview, setSymbolPreview] = useState(null);
  const [symbolUrl, setSymbolUrl] = useState("");
  const [motto, setMotto] = useState("");
  const [elections, setElections] = useState([]);
  const [candidateRequests, setCandidateRequests] = useState([]);
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("success");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState({
    open: false,
    requestId: null,
  });
  const [deleting, setDeleting] = useState(false);
  const fileInputRef = useRef(null);
  const token = useSelector((state) => state.auth.token);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      await Promise.all([fetchElections(), fetchCandidateRequests()]);
    } catch (error) {
      console.error("Error fetching data:", error);
      showSnackbar("Failed to load data", "error");
    } finally {
      setLoading(false);
    }
  };

  const fetchElections = async () => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/api/election/upcoming-election`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setElections(response.data);
      console.log(elections)
    } catch (error) {
      console.error("Error fetching elections:", error);
    }
  };

  const fetchCandidateRequests = async () => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/api/candidate/my-request`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setCandidateRequests(response.data.formattedRequests);
    } catch (error) {
      console.error("Error fetching candidate requests:", error);
    }
  };

  const showSnackbar = (message, severity = "success") => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setOpenSnackbar(true);
  };

  // Upload to your backend API
  const uploadToCloudinary = async (file) => {
    const formData = new FormData();
    formData.append("file", file); // or whatever field name your backend expects

    try {
      setUploadingImage(true);
      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/api/upload`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // Assuming your backend returns { url: "cloudinary_url" } or similar
      const cloudinaryUrl =
        response.data.url || response.data.secure_url || response.data.imageUrl;

      if (cloudinaryUrl) {
        setSymbolUrl(cloudinaryUrl);
        showSnackbar("Image uploaded successfully!", "success");
        return cloudinaryUrl;
      } else {
        throw new Error("No URL returned from upload");
      }
    } catch (error) {
      showSnackbar(
        error.response?.data?.message || "Failed to upload image",
        "error"
      );
      console.error("Upload error:", error);
      return null;
    } finally {
      setUploadingImage(false);
    }
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith("image/")) {
        showSnackbar("Please select an image file", "error");
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        showSnackbar("File size must be less than 5MB", "error");
        return;
      }

      setElectionSymbol(file);

      // Create local preview immediately
      const reader = new FileReader();
      reader.onload = (e) => {
        setSymbolPreview(e.target.result);
      };
      reader.readAsDataURL(file);

      // Upload to backend/Cloudinary
      await uploadToCloudinary(file);
    }
  };

  const handleRemoveSymbol = () => {
    setElectionSymbol(null);
    setSymbolPreview(null);
    setSymbolUrl("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!party.trim() || !electionId || !symbolUrl || !motto) {
      showSnackbar(
        "Please fill in all required fields and upload an election symbol",
        "error"
      );
      return;
    }

    // Check if image is still uploading
    if (uploadingImage) {
      showSnackbar("Please wait for image upload to complete", "warning");
      return;
    }

    try {
      setSubmitting(true);

      // Send JSON data with Cloudinary URL
      const requestData = {
        party: party.trim(),
        electionId: electionId,
        motto : motto,
        symbolUrl: symbolUrl, // Cloudinary URL from your backend
      };

      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/api/candidate/submit-request`,
        requestData,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      showSnackbar(
        response.data.message || "Candidate request submitted successfully!"
      );

      // Reset form
      setParty("");
      setElectionId("");
      setMotto("");
      setElectionSymbol(null);
      setSymbolPreview(null);
      setSymbolUrl("");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      await fetchCandidateRequests();
    } catch (error) {
      showSnackbar(
        error.response?.data?.message || "Failed to submit candidate request",
        "error"
      );
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteRequest = async (requestId) => {
    try {
      setDeleting(true);
      const response = await axios.delete(
        `${import.meta.env.VITE_API_BASE_URL}/api/candidate/delete-request/${requestId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      showSnackbar(response.data.message || "Request deleted successfully!");
      await fetchCandidateRequests();
      setDeleteDialog({ open: false, requestId: null });
    } catch (error) {
      showSnackbar(
        error.response?.data?.message || "Failed to delete request",
        "error"
      );
      console.error(error);
    } finally {
      setDeleting(false);
    }
  };

  const openDeleteDialog = (requestId) => {
    setDeleteDialog({ open: true, requestId });
  };

  const closeDeleteDialog = () => {
    setDeleteDialog({ open: false, requestId: null });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "approved":
        return "success";
      case "rejected":
        return "error";
      case "pending":
        return "warning";
      default:
        return "default";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "approved":
        return <CheckCircleIcon />;
      case "rejected":
        return <ErrorIcon />;
      case "pending":
        return <PendingIcon />;
      default:
        return <PendingIcon />;
    }
  };

  const handleCloseSnackbar = () => {
    setOpenSnackbar(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center relative overflow-hidden">
        <div className="noise-overlay" />
        <div className="radial-orb-tl" />
        <div className="radial-orb-br" />
        <div className="text-center relative z-10 transition-all duration-1000 animate-pulse">
          <div className="w-24 h-24 mx-auto mb-8 polished-resin rounded-[32px] flex items-center justify-center shadow-2xl animate-spin-slow">
            <Icon name="campaign" className="text-on-primary text-5xl" />
          </div>
          <h2 className="text-xl font-label text-primary tracking-[0.2em] uppercase font-bold">
            Synchronizing Portal...
          </h2>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface text-on-surface relative overflow-hidden font-body selection:bg-primary/30">
      {/* Background Decor */}
      <div className="noise-overlay" />
      <div className="radial-orb-tl" />
      <div className="radial-orb-br" />
      <div className="particle-field">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="particle w-1 h-1"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDuration: `${12 + Math.random() * 18}s`,
              animationDelay: `${-Math.random() * 18}s`,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-12">
        {/* Header Section */}
        <header className="text-center mb-16">
          <div className="inline-flex items-center gap-3 mb-6">
            <div className="w-12 h-12 polished-resin rounded-2xl flex items-center justify-center shadow-2xl shadow-primary/20 animate-pulse">
              <Icon name="campaign" className="text-on-primary text-3xl" />
            </div>
            <span className="font-label text-primary tracking-[0.3em] text-sm font-black uppercase">
              Candidate Protocol
            </span>
          </div>
          <h1 className="text-6xl font-headline font-extrabold tracking-tighter mb-4">
            Ascend to <span className="text-gradient">Governance</span>
          </h1>
          <p className="text-on-surface-variant max-w-2xl mx-auto text-lg opacity-80 leading-relaxed">
            Submit your candidacy request to participate in upcoming election cycles. Your proposal will be verified by the decentralized council.
          </p>
        </header>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-12">
          {/* Submission Form Column */}
          <section className="space-y-8">
            <div className="flex items-center gap-3 mb-2 px-2">
              <Icon name="edit_document" className="text-primary" />
              <h2 className="font-label text-xs tracking-[0.2em] font-black uppercase text-on-surface-variant opacity-60">
                Candidacy Proposal
              </h2>
            </div>
            
            <div className="ceramic-card rounded-[40px] overflow-hidden shadow-2xl relative">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary/20 via-primary/40 to-primary/20" />
              
              <form onSubmit={handleSubmit} className="p-8 md:p-10 space-y-8">
                {/* Select Election */}
                <div className="space-y-3">
                  <label className="font-label text-[10px] tracking-[0.2em] uppercase font-bold text-on-surface-variant opacity-60 flex items-center gap-2">
                    <Icon name="event" className="text-sm" /> Target Election Cycle
                  </label>
                  <div className="relative group">
                    <select
                      value={electionId}
                      onChange={(e) => setElectionId(e.target.value)}
                      required
                      className="w-full bg-surface-container-highest/50 border border-white/5 rounded-2xl p-4 font-headline font-bold text-lg focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all appearance-none hover:border-primary/20"
                    >
                      <option value="" disabled className="bg-surface">Select active cycle</option>
                      {elections.map((election) => (
                        <option key={election._id} value={election._id} className="bg-surface py-4">
                          {election.title}
                        </option>
                      ))}
                    </select>
                    <Icon name="expand_more" className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant opacity-40 pointer-events-none group-focus-within:rotate-180 transition-transform" />
                  </div>
                </div>

                {/* Party Name */}
                <div className="space-y-3">
                  <label className="font-label text-[10px] tracking-[0.2em] uppercase font-bold text-on-surface-variant opacity-60 flex items-center gap-2">
                    <Icon name="groups" className="text-sm" /> Party / Organization Entity
                  </label>
                  <input
                    type="text"
                    value={party}
                    onChange={(e) => setParty(e.target.value)}
                    required
                    placeholder="Enter entity name"
                    className="w-full bg-surface-container-highest/50 border border-white/5 rounded-2xl p-4 font-headline font-bold text-lg focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all hover:border-primary/20"
                  />
                </div>

                {/* Motto */}
                <div className="space-y-3">
                  <label className="font-label text-[10px] tracking-[0.2em] uppercase font-bold text-on-surface-variant opacity-60 flex items-center gap-2">
                    <Icon name="format_quote" className="text-sm" /> Political Mandate / Motto
                  </label>
                  <input
                    type="text"
                    value={motto}
                    onChange={(e) => setMotto(e.target.value)}
                    required
                    placeholder="Briefly state your vision"
                    className="w-full bg-surface-container-highest/50 border border-white/5 rounded-2xl p-4 font-body font-medium text-lg focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all hover:border-primary/20"
                  />
                </div>

                {/* Symbol Upload */}
                <div className="space-y-4">
                  <label className="font-label text-[10px] tracking-[0.2em] uppercase font-bold text-on-surface-variant opacity-60 flex items-center gap-2">
                    <Icon name="token" className="text-sm" /> Election Symbolism
                  </label>
                  
                  {!symbolPreview ? (
                    <div 
                      onClick={() => !uploadingImage && fileInputRef.current?.click()}
                      className={`h-48 border-2 border-dashed border-white/10 rounded-[32px] flex flex-col items-center justify-center p-8 text-center cursor-pointer transition-all hover:border-primary/40 hover:bg-primary/5 group ${uploadingImage ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                      {uploadingImage ? (
                        <div className="flex flex-col items-center animate-pulse">
                          <Icon name="cloud_upload" className="text-4xl text-primary mb-3" />
                          <span className="font-label text-[10px] tracking-widest font-black uppercase text-primary">Uploading Vector...</span>
                        </div>
                      ) : (
                        <>
                          <div className="w-14 h-14 rounded-2xl bg-surface-container-highest flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                            <Icon name="add_photo_alternate" className="text-on-surface-variant opacity-40 text-2xl" />
                          </div>
                          <p className="text-sm text-on-surface-variant opacity-60 mb-1">Click to browse or drop your symbol</p>
                          <span className="text-[10px] uppercase tracking-widest opacity-30 font-bold">Optimized for SVG, PNG (MAX 5MB)</span>
                        </>
                      )}
                    </div>
                  ) : (
                    <div className={`p-6 bg-surface-container-highest/30 rounded-[32px] border flex items-center justify-between gap-6 transition-all ${symbolUrl ? 'border-primary/30 bg-primary/5' : 'border-secondary/30 bg-secondary/5'}`}>
                      <div className="flex items-center gap-5">
                        <div className="relative">
                          <img 
                            src={symbolPreview} 
                            alt="Identity Symbol" 
                            className="w-20 h-20 object-cover rounded-2xl shadow-xl border-2 border-white/10"
                          />
                          {symbolUrl && (
                            <div className="absolute -top-2 -right-2 w-7 h-7 bg-primary rounded-full flex items-center justify-center shadow-lg animate-bounce-in">
                              <Icon name="check" className="text-on-primary text-sm font-bold" />
                            </div>
                          )}
                        </div>
                        <div>
                          <h4 className="font-headline font-bold truncate max-w-[120px] md:max-w-[200px]">{electionSymbol?.name}</h4>
                          <span className="text-[10px] uppercase tracking-widest opacity-40 font-bold block mb-1">
                            {(electionSymbol?.size /1024 /1024).toFixed(2)} MB
                          </span>
                          <span className={`text-[10px] uppercase tracking-widest font-black ${symbolUrl ? 'text-primary' : 'text-secondary animate-pulse'}`}>
                            {symbolUrl ? 'HASH SYNCHRONIZED' : 'UPLOADING...'}
                          </span>
                        </div>
                      </div>
                      <button 
                        type="button"
                        onClick={handleRemoveSymbol}
                        disabled={uploadingImage}
                        className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-on-surface-variant transition-all hover:text-secondary group"
                      >
                        <Icon name="delete" className="group-hover:scale-110" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={submitting || uploadingImage || !party.trim() || !electionId || !symbolUrl || !motto}
                  className="w-full polished-resin py-5 rounded-[24px] font-label text-sm font-black uppercase tracking-[0.2em] text-on-primary shadow-2xl shadow-primary/30 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-40 disabled:scale-100 flex items-center justify-center gap-3 mt-4"
                >
                  {submitting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-on-primary/30 border-t-on-primary rounded-full animate-spin" />
                      <span>PROPOSING CANDIDACY...</span>
                    </>
                  ) : (
                    <>
                      <Icon name="send_and_archive" className="text-xl" />
                      <span>SUBMIT PROPOSAL</span>
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Verification Tip */}
            <div className="p-8 bg-surface-container-low rounded-[32px] border border-white/5 flex items-center gap-6">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                <Icon name="gavel" />
              </div>
              <div>
                <h4 className="font-headline font-bold mb-1">Verification Standard</h4>
                <p className="text-sm text-on-surface-variant opacity-60 leading-relaxed max-w-lg">
                  Every request undergoes a 24-hour verification window. Ensure your party symbolism and mandate comply with current governance rules.
                </p>
              </div>
            </div>
          </section>

          {/* Pending Requests Column */}
          <section className="space-y-8">
            <div className="flex items-center justify-between mb-2 px-2">
              <div className="flex items-center gap-3">
                <Icon name="history" className="text-secondary" />
                <h2 className="font-label text-xs tracking-[0.2em] font-black uppercase text-on-surface-variant opacity-60">
                  Proposal Feed
                </h2>
              </div>
              <span className="text-[10px] uppercase tracking-widest font-black text-secondary">{candidateRequests.length} TOTAL</span>
            </div>

            <div className="space-y-6">
              {candidateRequests.length === 0 ? (
                <div className="ceramic-card p-12 text-center rounded-[40px] border border-white/5 opacity-60">
                  <Icon name="folder_off" className="text-5xl opacity-20 mb-4" />
                  <p className="font-label text-xs tracking-widest uppercase font-bold">No Proposals Detected</p>
                </div>
              ) : (
                candidateRequests.map((request) => (
                  <div key={request._id} className="ceramic-card p-6 rounded-[32px] group hover:scale-[1.02] transition-all duration-500 border border-white/5 relative overflow-hidden">
                    {/* Status Glow Overlay */}
                    <div className={`absolute top-0 right-0 w-32 h-32 blur-3xl opacity-10 pointer-events-none transition-opacity duration-700 group-hover:opacity-20 ${
                      request.status === 'approved' ? 'bg-primary' : request.status === 'rejected' ? 'bg-secondary' : 'bg-yellow-400'
                    }`} />
                    
                    <div className="flex flex-col md:flex-row gap-6 relative z-10">
                      {/* Request Info */}
                      <div className="flex-1 flex gap-5">
                        <div className="w-16 h-16 rounded-2xl overflow-hidden bg-surface-container-highest border border-white/5 flex flex-col justify-center items-center shadow-lg group-hover:shadow-primary/20 transition-all">
                          {request.symbolUrl ? (
                             <img src={request.symbolUrl} alt={request.party} className="w-full h-full object-cover" />
                          ) : (
                            <Icon name="image" className="opacity-20" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-3 mb-1">
                            <h3 className="font-headline font-bold text-lg truncate">{request.party}</h3>
                            <div className={`iridescent-chip flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider ${
                              request.status === 'approved' ? 'bg-primary/10 text-primary border-primary/20' : 
                              request.status === 'rejected' ? 'bg-secondary/10 text-secondary border-secondary/20' : 
                              'bg-yellow-400/10 text-yellow-500 border-yellow-400/20'
                            }`}>
                              <Icon name={getStatusIcon(request.status).props.name} className="text-[12px]" />
                              {request.status}
                            </div>
                          </div>
                          <div className="text-xs text-on-surface-variant opacity-60 font-medium mb-2 flex items-center gap-2">
                             <Icon name="event" className="text-[14px]" />
                             {request.electionId?.title || "Unknown Cycle"}
                          </div>
                          <p className="text-xs italic opacity-40 line-clamp-1">"{request.motto}"</p>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex md:flex-col justify-between items-end gap-4 border-t md:border-t-0 md:border-l border-white/5 pt-4 md:pt-0 md:pl-6">
                        <div className="text-right">
                          <div className="text-[9px] uppercase tracking-widest font-black opacity-30 mb-0.5">REQUEST DATE</div>
                          <div className="text-[11px] font-label font-bold tracking-tighter opacity-70">
                            {new Date(request.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                        {request.status === "pending" && (
                          <button 
                            onClick={() => openDeleteDialog(request._id)}
                            className="w-10 h-10 rounded-xl bg-secondary/10 text-secondary hover:bg-secondary/20 flex items-center justify-center transition-all shadow-lg shadow-secondary/10"
                            type="button"
                          >
                            <Icon name="delete_forever" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Delete Confirmation Dialog - Stitch Style */}
      {deleteDialog.open && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center px-6">
          <div className="absolute inset-0 bg-surface/80 backdrop-blur-xl animate-fade-in" onClick={closeDeleteDialog} />
          <div className="ceramic-card max-w-sm w-full p-10 rounded-[40px] shadow-3xl border border-white/5 relative z-10 animate-bounce-in">
             <div className="w-20 h-20 bg-secondary/10 rounded-[32px] flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-secondary/20">
                <Icon name="delete_forever" className="text-secondary text-4xl" />
             </div>
             <h3 className="text-3xl font-headline font-extrabold text-center mb-4 truncate italic">Retract Proposal?</h3>
             <p className="text-center text-on-surface-variant opacity-60 text-sm leading-relaxed mb-10">
               Are you certain you wish to purge this candidacy request? This action is finalized on-chain and cannot be reversed.
             </p>
             <div className="flex gap-4">
               <button 
                 onClick={closeDeleteDialog}
                 className="flex-1 py-4 px-6 rounded-2xl border border-white/10 font-label text-[11px] font-bold uppercase tracking-widest hover:bg-white/5 transition-all"
               >
                 Abort
               </button>
               <button 
                 onClick={() => handleDeleteRequest(deleteDialog.requestId)}
                 disabled={deleting}
                 className="flex-1 py-4 px-6 rounded-2xl bg-secondary text-on-primary font-label text-[11px] font-bold uppercase tracking-widest shadow-xl shadow-secondary/20 hover:scale-[1.05] active:scale-95 transition-all disabled:opacity-50"
               >
                 {deleting ? 'PURGING...' : 'PURGE'}
               </button>
             </div>
          </div>
        </div>
      )}

      {/* Snackbar / Alerts Portal */}
      {openSnackbar && (
        <div className="fixed top-10 left-1/2 -translate-x-1/2 z-[300] animate-bounce-in text-on-surface">
          <div className={`ceramic-card px-8 py-4 rounded-[20px] flex items-center gap-4 shadow-2xl border ${
            snackbarSeverity === 'error' ? 'border-secondary/20 bg-secondary/10' : 'border-primary/20 bg-primary/10'
          }`}>
             <Icon name={snackbarSeverity === 'error' ? 'error' : 'check_circle'} className={snackbarSeverity === 'error' ? 'text-secondary' : 'text-primary'} />
             <span className="font-label text-xs font-bold uppercase tracking-[0.1em]">{snackbarMessage}</span>
             <button onClick={handleCloseSnackbar}>
               <Icon name="close" className="text-sm opacity-50 hover:opacity-100" />
             </button>
          </div>
        </div>
      )}

      {/* Footer Branding */}
      <footer className="max-w-7xl mx-auto px-6 py-12 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center gap-8 relative z-10 opacity-30 mt-20">
        <div className="flex items-center gap-3 text-on-surface">
          <div className="w-6 h-6 polished-resin rounded-md" />
          <span className="font-label text-[9px] tracking-[0.3em] font-black uppercase">
            Candidate Verification Node v2.0
          </span>
        </div>
        <div className="text-[9px] font-label uppercase tracking-widest opacity-30 text-on-surface">
          Spatial Governance Framework Applied
        </div>
      </footer>

      {/* CSS Overrides for status icons */}
      <style dangerouslySetInnerHTML={{ __html: `
        .iridescent-chip {
          background: linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.01) 100%);
          backdrop-filter: blur(5px);
        }
      `}} />
    </div>
  );
};

export default RequestCandidate;
