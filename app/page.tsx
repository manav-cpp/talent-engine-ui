"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const BioSkeleton = () => (
  <div className="w-full bg-[#081225]/60 border border-cyan-500/20 rounded-[2rem] p-5 relative overflow-hidden">
    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-500/10 to-transparent animate-[shimmer_2s_infinite] -translate-x-full" />
    <div className="flex justify-between items-center mb-4">
      <div className="h-5 w-40 bg-cyan-900/40 rounded-full animate-pulse"></div>
      <div className="h-8 w-16 bg-cyan-900/40 rounded-full animate-pulse"></div>
    </div>
    <div className="h-3 w-24 bg-cyan-900/30 rounded-full animate-pulse mb-2"></div>
  </div>
);

export default function Dashboard() {
  // --- STATE MANAGEMENT ---
  const [selectedFiles, setSelectedFiles] = useState<FileList | null>(null); // Now holds MULTIPLE files
  const [isLoading, setIsLoading] = useState(false);
  const [candidates, setCandidates] = useState<any[]>([]);
  const [selectedCandidate, setSelectedCandidate] = useState<any | null>(null);

  const [targetRole, setTargetRole] = useState("");
  const [requiredSkills, setRequiredSkills] = useState("");
  const [targetExperience, setTargetExperience] = useState("0");

  useEffect(() => {
    const fetchVaultHistory = async () => {
      try {
        const response = await fetch("https://talent-engine-backend.onrender.com/candidates/");
        if (response.ok) {
          const data = await response.json();
          // Sort fetched history by match score descending
          const sortedHistory = data.history.sort((a: any, b: any) => b.recent_activity_score - a.recent_activity_score);
          setCandidates(sortedHistory);
        }
      } catch (error) {
        console.error("Bio-Neural link to Vault failed:", error);
      }
    };
    fetchVaultHistory();
  }, []); 

  // --- BULK UPLOAD LOGIC ---
  const handleUpload = async () => {
    if (!selectedFiles || selectedFiles.length === 0) {
      alert("Please extract candidate files first.");
      return;
    }

    setIsLoading(true); 

    const formData = new FormData();
    // Loop through the array of files and attach them all to the form
    for (let i = 0; i < selectedFiles.length; i++) {
        formData.append("files", selectedFiles[i]);
    }
    formData.append("target_role", targetRole);
    formData.append("required_skills", requiredSkills);
    formData.append("target_experience", targetExperience);

    try {
      // Pointing to the new Bulk endpoint
      const response = await fetch("https://talent-engine-backend.onrender.com/upload-resumes/", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error(`Server error: ${response.status}`);

      const data = await response.json();
      
      // Combine newly processed candidates with existing vault history, then re-sort
      setCandidates(prev => {
        const combined = [...data.candidates, ...prev];
        return combined.sort((a: any, b: any) => b.recent_activity_score - a.recent_activity_score);
      });
      
      // Auto-select the top match from the new batch
      if (data.candidates.length > 0) {
          setSelectedCandidate(data.candidates.sort((a: any, b: any) => b.recent_activity_score - a.recent_activity_score)[0]);
      }
      
      // Clear the file input after successful processing
      setSelectedFiles(null);

    } catch (error) {
      console.error("Upload failed:", error);
      alert("Failed to connect to the Bio-Neural Engine.");
    } finally {
      setIsLoading(false); 
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 p-8 font-sans selection:bg-cyan-500/30 relative overflow-hidden">
      
      <div className="absolute top-[-20%] left-[-10%] w-[50vw] h-[50vw] bg-cyan-900/20 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[50vw] h-[50vw] bg-violet-900/20 rounded-full blur-[120px] pointer-events-none"></div>

      <header className="mb-8 flex items-center justify-between relative z-10">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 bg-gradient-to-br from-cyan-400 to-blue-600 rounded-full flex items-center justify-center font-black text-[#020617] shadow-[0_0_30px_rgba(34,211,238,0.5)] border border-cyan-300 relative">
            <div className="absolute inset-0 rounded-full border border-cyan-400 animate-ping opacity-20"></div>
            TA
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400">Bio-Neural Matrix</h1>
            <p className="text-xs text-cyan-500/70 uppercase tracking-widest font-semibold">System Status: Active | Vault Connected</p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-[calc(100vh-140px)] relative z-10">
        
        {/* LEFT COLUMN */}
        <div className="col-span-1 lg:col-span-3 flex flex-col gap-6 h-full">
          <div className="bg-[#0f172a]/40 backdrop-blur-2xl border border-cyan-500/20 rounded-[2.5rem] p-6 shadow-[0_0_40px_rgba(6,182,212,0.05)] relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-b from-cyan-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
            
            <h2 className="text-xs font-bold text-cyan-400 tracking-widest uppercase mb-6 flex items-center gap-3">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
              </span>
              Organism Parameters
            </h2>
            
            <div className="space-y-5 relative z-10">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider ml-2">Target Profile</label>
                <input type="text" placeholder="e.g. Data Scientist" value={targetRole} onChange={(e) => setTargetRole(e.target.value)} className="w-full bg-[#081225]/80 border border-cyan-900/50 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 rounded-2xl px-5 py-3 text-sm text-cyan-50 placeholder-slate-600 outline-none transition-all shadow-inner" />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider ml-2">Neural Pathways</label>
                <input type="text" placeholder="e.g. Python, TensorFlow" value={requiredSkills} onChange={(e) => setRequiredSkills(e.target.value)} className="w-full bg-[#081225]/80 border border-cyan-900/50 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 rounded-2xl px-5 py-3 text-sm text-cyan-50 placeholder-slate-600 outline-none transition-all shadow-inner" />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider ml-2">Evolution (Years)</label>
                <div className="flex items-center gap-4 bg-[#081225]/80 border border-cyan-900/50 rounded-2xl px-5 py-3 shadow-inner">
                  <input type="range" min="0" max="15" value={targetExperience} onChange={(e) => setTargetExperience(e.target.value)} className="w-full accent-cyan-400" />
                  <span className="text-sm font-black text-cyan-400 w-8 text-right">{targetExperience}</span>
                </div>
              </div>

              <div className="pt-2">
                <label className="flex flex-col items-center justify-center w-full bg-[#081225]/80 hover:bg-cyan-900/20 border-2 border-dashed border-cyan-900/50 hover:border-cyan-500/50 text-cyan-400 font-medium rounded-3xl p-4 text-sm transition-all cursor-pointer group">
                  <span className="text-2xl mb-1 group-hover:scale-110 transition-transform duration-300">🧬</span>
                  <span className="truncate max-w-full text-xs uppercase tracking-widest font-semibold">
                    {selectedFiles && selectedFiles.length > 0 
                      ? `${selectedFiles.length} Nodes Injected` 
                      : "Inject Data Nodes (Select Multiple)"}
                  </span>
                  {/* The 'multiple' attribute enables bulk selection! */}
                  <input type="file" accept="application/pdf" multiple onChange={(e) => setSelectedFiles(e.target.files)} className="hidden" />
                </label>
              </div>

              <button 
                onClick={handleUpload}
                disabled={isLoading || !selectedFiles || selectedFiles.length === 0}
                className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-500 text-[#020617] font-black uppercase tracking-widest py-4 px-4 rounded-3xl transition-all duration-300 flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:shadow-[0_0_30px_rgba(6,182,212,0.5)] disabled:shadow-none hover:-translate-y-1 mt-4"
              >
                {isLoading ? (
                  <span className="flex items-center gap-2 text-cyan-400 animate-pulse">
                    Synthesizing Batch...
                  </span>
                ) : (
                  selectedFiles && selectedFiles.length > 1 ? `Sequence ${selectedFiles.length} Organisms` : "Sequence Data"
                )}
              </button>
            </div>
          </div>
        </div>

        {/* MIDDLE COLUMN */}
        <div className="col-span-1 lg:col-span-4 flex flex-col min-h-0 relative">
          <div className="flex justify-between items-end mb-4 pl-4 pr-2">
            <h2 className="text-xs font-bold text-slate-400 tracking-widest uppercase">Live Subjects</h2>
            <span className="text-[10px] font-bold text-cyan-500/50 uppercase tracking-widest bg-cyan-500/10 px-2 py-1 rounded-md border border-cyan-500/20">
              Vault Total: {candidates.length}
            </span>
          </div>
          
          <div className="flex-1 overflow-y-auto space-y-4 pr-2 pb-10">
            <AnimatePresence mode="wait">
              {isLoading && candidates.length === 0 ? (
                <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.3 }} className="space-y-4">
                  <BioSkeleton />
                  <BioSkeleton />
                  <BioSkeleton />
                </motion.div>
              ) : (
                <motion.div key="results" initial="hidden" animate="visible" variants={{ hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.15 } } }} className="space-y-4">
                  
                  {isLoading && candidates.length > 0 && <BioSkeleton />}

                  {candidates.length === 0 && !isLoading && (
                    <div className="text-cyan-900 text-xs font-semibold uppercase tracking-widest text-center py-12 border border-dashed border-cyan-900/30 rounded-[2rem]">
                      Vault is Empty. Awaiting Data.
                    </div>
                  )}

                  {candidates.map((candidate, index) => (
                    <motion.div 
                      key={candidate.id || index}
                      variants={{
                        hidden: { opacity: 0, x: -20 }, 
                        visible: { opacity: 1, x: 0, transition: { type: "spring", stiffness: 300, damping: 25 } }
                      }}
                      onClick={() => setSelectedCandidate(candidate)}
                      className={`p-5 rounded-[2rem] border cursor-pointer transition-all duration-500 relative overflow-hidden group ${
                        selectedCandidate?.full_name === candidate.full_name 
                          ? 'bg-[#0f172a]/80 backdrop-blur-md border-cyan-400 shadow-[0_0_30px_rgba(6,182,212,0.15)]' 
                          : 'bg-[#0f172a]/40 border-cyan-900/30 hover:border-cyan-500/50 hover:bg-[#0f172a]/60'
                      }`}
                    >
                      <div className="absolute top-0 left-0 w-full h-[2px] bg-cyan-400 opacity-0 group-hover:opacity-100 group-hover:animate-[scan_2s_ease-in-out_infinite] blur-[2px]"></div>

                      <div className="flex justify-between items-center mb-1 relative z-10">
                        <h3 className="font-bold text-lg text-white tracking-wide truncate pr-2">{candidate.full_name}</h3>
                        
                        <div className="relative flex items-center justify-center w-12 h-12 rounded-full bg-[#081225] border border-cyan-500/30 shadow-[inset_0_0_15px_rgba(6,182,212,0.2)] flex-shrink-0">
                          <svg className="absolute inset-0 w-full h-full -rotate-90">
                            <circle cx="24" cy="24" r="20" fill="none" stroke="rgba(6,182,212,0.1)" strokeWidth="3" />
                            <circle cx="24" cy="24" r="20" fill="none" stroke="#22d3ee" strokeWidth="3" strokeDasharray="125" strokeDashoffset={125 - (125 * candidate.recent_activity_score)} className="transition-all duration-1000" />
                          </svg>
                          <span className="text-[10px] font-black text-cyan-400">{(candidate.recent_activity_score * 100).toFixed(0)}</span>
                        </div>
                      </div>
                      <p className="text-xs text-cyan-200/50 font-medium tracking-wide relative z-10 truncate">{candidate.current_role}</p>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="col-span-1 lg:col-span-5 relative">
          <div className="absolute inset-0 bg-[#0f172a]/30 backdrop-blur-3xl border border-cyan-500/10 rounded-[3rem] shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden">
            
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-[1px] bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent"></div>
            
            {selectedCandidate ? (
              <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }} className="p-10 h-full overflow-y-auto">
                
                <div className="flex items-center gap-6 mb-10">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-cyan-900 to-[#020617] border border-cyan-500/30 flex items-center justify-center shadow-[0_0_30px_rgba(6,182,212,0.2)] relative">
                    <div className="absolute inset-2 border border-dashed border-cyan-500/20 rounded-full animate-[spin_10s_linear_infinite]"></div>
                    <span className="text-2xl">👤</span>
                  </div>
                  <div>
                    <h2 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400 mb-2">{selectedCandidate.full_name}</h2>
                    <p className="text-cyan-400 font-semibold tracking-widest uppercase text-xs">{selectedCandidate.current_role}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-10">
                  <div className="bg-[#081225]/60 border border-cyan-900/30 p-6 rounded-[2rem] relative overflow-hidden group hover:border-cyan-500/50 transition-colors">
                    <div className="absolute -right-4 -top-4 w-16 h-16 bg-cyan-500/10 rounded-full blur-xl group-hover:bg-cyan-500/20 transition-all"></div>
                    <p className="text-[10px] text-cyan-500 font-bold uppercase tracking-widest mb-1">Lifecycle</p>
                    <p className="text-3xl font-black text-white">{selectedCandidate.years_experience} <span className="text-sm font-medium text-slate-500">Yrs</span></p>
                  </div>
                  <div className="bg-[#081225]/60 border border-violet-900/30 p-6 rounded-[2rem] relative overflow-hidden group hover:border-violet-500/50 transition-colors">
                    <div className="absolute -right-4 -top-4 w-16 h-16 bg-violet-500/10 rounded-full blur-xl group-hover:bg-violet-500/20 transition-all"></div>
                    <p className="text-[10px] text-violet-400 font-bold uppercase tracking-widest mb-1">Biome (Industry)</p>
                    <p className="text-xl font-black text-white truncate mt-2">{selectedCandidate.industry}</p>
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-bold text-cyan-500/70 uppercase tracking-widest mb-6 flex items-center gap-4">
                    Neural Skill Network
                    <div className="h-[1px] flex-1 bg-gradient-to-r from-cyan-900/50 to-transparent"></div>
                  </h3>
                  
                  <div className="flex flex-wrap gap-3 relative p-4">
                    <svg className="absolute inset-0 w-full h-full opacity-20 pointer-events-none">
                       <path d="M 50,50 Q 100,10 150,50 T 250,50" stroke="#22d3ee" fill="none" strokeWidth="1" strokeDasharray="4 4" />
                       <path d="M 100,80 Q 200,150 300,80" stroke="#8b5cf6" fill="none" strokeWidth="1" strokeDasharray="4 4" />
                    </svg>

                    {selectedCandidate.skills.map((skill: string, i: number) => (
                      <motion.div 
                        key={i} 
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.08, type: "spring", stiffness: 200 }}
                        className="px-4 py-2 bg-[#081225]/80 border border-cyan-800 text-cyan-100 text-sm font-medium rounded-full hover:border-cyan-400 hover:shadow-[0_0_20px_rgba(6,182,212,0.4)] hover:bg-cyan-900/30 transition-all duration-300 cursor-default relative group"
                      >
                        <span className="absolute -left-1 -top-1 w-2 h-2 rounded-full bg-cyan-400 opacity-0 group-hover:opacity-100 shadow-[0_0_10px_#22d3ee] transition-opacity"></span>
                        {skill}
                      </motion.div>
                    ))}
                  </div>
                </div>

              </motion.div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-cyan-900/50 space-y-6">
                <div className="relative w-32 h-32">
                  <div className="absolute inset-0 rounded-full border border-dashed border-cyan-900/50 animate-[spin_20s_linear_infinite]"></div>
                  <div className="absolute inset-4 rounded-full border border-cyan-900/30 animate-[spin_15s_linear_infinite_reverse]"></div>
                  <div className="absolute inset-0 flex items-center justify-center text-4xl opacity-50">🧬</div>
                </div>
                <p className="text-xs font-bold tracking-widest uppercase">Select Organism for Analysis</p>
              </div>
            )}
          </div>
        </div>

      </div>
      
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes scan {
          0% { transform: translateY(0); opacity: 1; }
          50% { transform: translateY(80px); opacity: 0; }
          100% { transform: translateY(0); opacity: 0; }
        }
        @keyframes shimmer {
          100% { transform: translateX(100%); }
        }
      `}} />
    </div>
  );
}