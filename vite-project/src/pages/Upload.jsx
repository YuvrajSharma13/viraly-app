import { useState } from "react";

const outputFormats = [
  { id: "twitter", label: "Twitter Thread", icon: "𝕏", color: "#6b21a8", bg: "rgba(233, 213, 255, 0.4)" },
  { id: "linkedin", label: "LinkedIn Post", icon: "in", color: "#6b21a8", bg: "rgba(233, 213, 255, 0.4)" },
  { id: "instagram", label: "Instagram Caption", icon: "◈", color: "#c2410c", bg: "rgba(255, 237, 213, 0.4)" },
  { id: "reel", label: "Reel Hook", icon: "▶", color: "#c2410c", bg: "rgba(255, 237, 213, 0.4)" },
  { id: "hashtags", label: "Hashtags", icon: "#", color: "#6b21a8", bg: "rgba(233, 213, 255, 0.3)" },
  { id: "script", label: "Short Script", icon: "✎", color: "#6b21a8", bg: "rgba(233, 213, 255, 0.3)" },
];

const tabs = [
  { id: "youtube", label: "YouTube Link", icon: "▶" },
  { id: "blog", label: "Blog / Article", icon: "✦" },
  { id: "text", label: "Raw Text", icon: "≡" },
];

export default function Upload() {
  const [activeTab, setActiveTab] = useState("youtube");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [videoContext, setVideoContext] = useState(""); 
  const [blogText, setBlogText] = useState("");
  const [rawText, setRawText] = useState("");
  const [selectedFormats, setSelectedFormats] = useState(["twitter", "linkedin"]);
  const [chosenTone, setChosenTone] = useState("Professional"); // ✨ Added missing tone state variable
  const [generating, setGenerating] = useState(false);
  const [done, setDone] = useState(false);
  const [dragging, setDragging] = useState(false);
  
  // State to hold and render incoming AI response text layers
  const [generatedContent, setGeneratedContent] = useState("");

  // Tracks file dropping vs manual typing so text inputs never disappear
  const [isFileUploaded, setIsFileUploaded] = useState(false);

  const toggleFormat = (id) => {
    setSelectedFormats((prev) => prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]);
  };

  const handleGenerate = async () => {
    const sourceText = activeTab === "youtube" ? youtubeUrl : (activeTab === "blog" ? blogText : rawText);
    if (!sourceText) return alert("Please input some content first!");

    setGenerating(true);
    setDone(false);
    setGeneratedContent("");

    // 🚀 Automatically pulls your production server endpoint from the local .env setup
    const baseUrl = import.meta.env.VITE_API_BASE_URL;

    try {
      const response = await fetch(`${baseUrl}/api/generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sourceInput: sourceText, // ✨ Swapped sourceInput for sourceText variable
          customInstructions: videoContext, // ✨ Mapped customInstructions to your videoContext state
          formats: selectedFormats,
          tone: chosenTone 
        }),
      });

      const result = await response.json();

      if (result.success) {
        setGenerating(false);
        setDone(true);
        setGeneratedContent(result.content); 
      } else {
        alert("Server Error: " + result.error);
        setGenerating(false);
      }
    } catch (error) {
      console.error("Frontend-to-Backend handshake failed:", error);
      alert("Cannot reach the live cloud service gateway. Check your network configuration or Render connection logs!");
      setGenerating(false);
    }
  };

  const isReady = () => {
    if (activeTab === "youtube") return youtubeUrl.trim().length > 0;
    if (activeTab === "blog") return blogText.trim().length > 0;
    if (activeTab === "text") return rawText.trim().length > 0;
    return false;
  };

  return (
    <div style={{ display: "flex", gap: 24, alignItems: "flex-start", maxWidth: 1200, margin: "0 auto", padding: 20 }}>
      <style>{`
        .action-chip-btn:hover { transform: translateY(-2px); background: rgba(255, 237, 213, 0.8) !important; border-color: #ffedd5 !important; }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      {/* LEFT COLUMN: SOURCE INPUT WORKSPACE */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={s.tabsWrap}>
          {tabs.map((tab) => (
            <button 
              key={tab.id} 
              onClick={() => {
                setActiveTab(tab.id);
                setGeneratedContent(""); 
              }} 
              style={{ ...s.tabBtn, ...(activeTab === tab.id ? s.tabBtnActive : {}) }}
            >
              <span>{tab.icon}</span> {tab.label}
            </button>
          ))}
        </div>

        <div className="premium-showcase-box" style={s.inputCard}>
          {activeTab === "youtube" && (
            <div style={s.inputSection}>
              <label style={s.inputLabel}>YouTube Video URL</label>
              <p style={s.inputHint}>Paste any public YouTube video link below</p>
              <div style={s.urlInputWrap}>
                <span style={s.urlIcon}>▶</span>
                <input type="text" placeholder="https://youtube.com/watch?v=..." value={youtubeUrl} onChange={(e) => setYoutubeUrl(e.target.value)} style={s.urlInput} />
              </div>

              <label style={{ ...s.inputLabel, fontSize: 16, marginTop: 24, marginBottom: 4 }}>Video Instructions & Context</label>
              <p style={{ ...s.inputHint, marginBottom: 12 }}>Provide custom guidelines constraints directly into the content rendering cycle</p>
              <textarea 
                placeholder="Example: Make it sound professional, prioritize target developer demographics, use clear bullet points..." 
                value={videoContext} 
                onChange={(e) => setVideoContext(e.target.value)} 
                style={s.textarea} 
                rows={4} 
              />

              {youtubeUrl && <div style={s.previewChip}><span style={s.previewDot} />Link detected — ready to process</div>}
            </div>
          )}

          {activeTab === "blog" && (
            <div style={s.inputSection}>
              <label style={s.inputLabel}>Paste Blog or Article</label>
              <p style={s.inputHint}>Paste the full text of your blog post or article below</p>
              <textarea placeholder="Paste your blog content here..." value={blogText} onChange={(e) => setBlogText(e.target.value)} style={s.textarea} rows={10} />
              <div style={s.charCount}>{blogText.length} characters</div>
            </div>
          )}

          {activeTab === "text" && (
            <div style={s.inputSection}>
              <label style={s.inputLabel}>Raw Text / Transcript</label>
              <p style={s.inputHint}>
                Drop any raw notes, transcripts, or text scripts directly or{" "}
                <label style={{ color: "#6b21a8", cursor: "pointer", textDecoration: "underline", fontWeight: 700 }}>
                  browse your files
                  <input 
                    type="file" 
                    style={{ display: "none" }} 
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = (e) => {
                          setRawText(e.target.result); // ✨ Keeps your dataURL conversion here cleanly
                          setIsFileUploaded(true);
                        };
                        reader.readAsDataURL(file);
                      }
                    }} 
                  />
                </label>
              </p>
              
              <div 
                style={{ ...s.dropzone, ...(dragging ? s.dropzoneActive : {}) }} 
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }} 
                onDragLeave={() => setDragging(false)} 
                onDrop={(e) => { 
                  e.preventDefault(); 
                  setDragging(false); 
                  const file = e.dataTransfer.files[0]; 
                  if (file) { 
                    const reader = new FileReader(); 
                    reader.onload = (ev) => {
                      setRawText(ev.target.result);
                      setIsFileUploaded(true);
                    }; 
                    reader.readAsText(file); 
                  } 
                }}
                onClick={() => {
                  if (!isFileUploaded) {
                    document.getElementById("hidden-file-picker").click();
                  }
                }}
              >
                {isFileUploaded ? (
                  <div style={s.dropzonePreview}>
                    <span style={s.fileIcon}>📄</span>
                    <span style={s.fileText}>File loaded — {rawText.length} characters</span>
                    <button onClick={(e) => { e.stopPropagation(); setRawText(""); setIsFileUploaded(false); }} style={s.clearBtn}>✕ Clear</button>
                  </div>
                ) : (
                  <>
                    <input 
                      id="hidden-file-picker"
                      type="file" 
                      accept=".txt" 
                      style={{ display: "none" }} 
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (ev) => {
                            setRawText(ev.target.result);
                            setIsFileUploaded(true);
                          };
                          reader.readAsText(file);
                        }
                      }} 
                    />
                    <div style={s.dropIcon}>⬆</div>
                    <p style={s.dropTitle}>Drop your .txt file here</p>
                    <p style={s.dropSub}>or click anywhere in this box to browse files</p>
                  </>
                )}
              </div>
              
              {!isFileUploaded && (
                <textarea 
                  placeholder="Or type / paste your custom raw notes here..." 
                  value={rawText} 
                  onChange={(e) => setRawText(e.target.value)} 
                  style={{ ...s.textarea, marginTop: 16 }} 
                  rows={6} 
                />
              )}
            </div>
          )}
        </div>

        {/* Live output visibility display card */}
        {generatedContent && (
          <div style={s.resultsCard}>
            <div style={s.resultsHeader}>
              <h4 style={s.resultsTitle}>⚡ Viraly Content Repurposing Output</h4>
              <span style={s.dbBadge}>✓ Synchronized with Local Database</span>
            </div>
            <pre style={s.resultsBody}>{generatedContent}</pre>
          </div>
        )}
      </div>

      {/* RIGHT COLUMN: CONFIGURATION PANEL */}
      <div style={{ width: 340, flexShrink: 0 }}>
        <div className="premium-showcase-box" style={s.outputCard}>
          <h3 style={s.outputTitle}>Choose Output Formats</h3>
          <p style={s.outputSub}>Select what you want to generate</p>
          
          <div style={s.formatsGrid}>
            {outputFormats.map((fmt) => {
              const selected = selectedFormats.includes(fmt.id);
              return (
                <button key={fmt.id} onClick={() => toggleFormat(fmt.id)} style={{ ...s.formatBtn, ...(selected ? { background: fmt.bg, borderColor: fmt.color, color: fmt.color } : {}) }}>
                  <span style={{ ...s.formatIcon, color: selected ? fmt.color : "#9ca3af" }}>{fmt.icon}</span>
                  <span style={{ ...s.formatLabel, fontWeight: selected ? 700 : 500 }}>{fmt.label}</span>
                  {selected && <span style={{ ...s.checkmark, color: fmt.color }}>✓</span>}
                </button>
              );
            })}
          </div>

          <div style={s.selectedCount}>{selectedFormats.length} formats selected</div>

          <div style={s.toneSection}>
            <label style={s.toneLabel}>Tone Style</label>
            <div style={s.toneOptions}>
              {["Professional", "Casual", "Witty", "Inspirational"].map((tone) => {
                const isToneSelected = chosenTone === tone;
                return (
                  <button 
                    key={tone} 
                    onClick={() => setChosenTone(tone)} // ✨ Added active style click listener selection state handler
                    className="action-chip-btn" 
                    style={{
                      ...s.toneBtn,
                      ...(isToneSelected ? { background: "#e9d5ff", borderColor: "#6b21a8", color: "#6b21a8", fontWeight: 700 } : {})
                    }}
                  >
                    {tone}
                  </button>
                );
              })}
            </div>
          </div>

          <button onClick={handleGenerate} disabled={!isReady() || selectedFormats.length === 0 || generating} style={{ ...s.generateBtn, ...(!isReady() || selectedFormats.length === 0 ? s.generateBtnDisabled : {}) }}>
            {generating ? (
              <span style={s.genInner}>
                <span style={{ ...s.spinner, animation: "spin 0.7s linear infinite" }} /> Re-routing via Gemini Engine...
              </span>
            ) : done ? "✓ Processed Smoothly!" : "✦ Generate Content"}
          </button>

          {done && <div style={s.successBanner}>🎉 Integration verified! Output has been committed and rendered down below.</div>}
          <p style={s.creditNote}>Estimated structural resource allocation: ~{selectedFormats.length * 80} tokens</p>
        </div>
      </div>
    </div>
  );
}

const s = {
  tabsWrap: { display: "flex", gap: 6, background: "rgba(255, 255, 255, 0.6)", backdropFilter: "blur(10px)", borderRadius: 12, border: "1px solid rgba(255,255,255,0.4)", padding: 6, marginBottom: 20 },
  tabBtn: { flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "10px 14px", border: "none", borderRadius: 8, background: "transparent", cursor: "pointer", fontSize: 13.5, fontWeight: 600, color: "#4b5563", fontFamily: "inherit", transition: "all 0.2s" },
  tabBtnActive: { background: "#e9d5ff", color: "#5b21b6", fontWeight: 700, boxShadow: "0 2px 8px rgba(107,33,168,0.08)" },
  inputCard: { background: "rgba(255, 255, 255, 0.75)", backdropFilter: "blur(20px)", borderRadius: 16, border: "1px solid rgba(255, 255, 255, 0.4)", padding: "40px", boxShadow: "0 10px 30px rgba(0, 0, 0, 0.02)" },
  inputSection: { display: "flex", flexDirection: "column" },
  inputLabel: { fontSize: 24, fontWeight: 600, color: "#111", marginBottom: 6, letterSpacing: "-0.02em", fontFamily: "Times New Roman, Georgia, serif" },
  inputHint: { fontSize: 14, color: "#4b5563", margin: "0 0 24px", fontWeight: 500 },
  urlInputWrap: { display: "flex", alignItems: "center", border: "1px solid #e4e4e7", borderRadius: 10, overflow: "hidden", background: "#fff" },
  urlIcon: { padding: "0 16px", fontSize: 15, color: "#6b21a8", borderRight: "1px solid #e4e4e7", background: "#fdf4ff", lineHeight: "52px" },
  urlInput: { flex: 1, padding: "14px 16px", border: "none", background: "transparent", fontSize: 14.5, fontFamily: "inherit", outline: "none", color: "#111", fontWeight: 500 },
  previewChip: { display: "inline-flex", alignItems: "center", gap: 6, marginTop: 14, fontSize: 12.5, color: "#15803d", background: "#f0fdf4", padding: "6px 14px", borderRadius: 100, fontWeight: 600, width: "fit-content", border: "1px solid #bbf7d0" },
  previewDot: { width: 6, height: 6, borderRadius: "50%", background: "#16a34a", display: "inline-block" },
  textarea: { width: "100%", padding: "14px 16px", border: "1px solid #e4e4e7", borderRadius: 10, fontSize: 14.5, fontFamily: "inherit", fontWeight: 500, resize: "vertical", outline: "none", color: "#111", background: "#fff", boxSizing: "border-box", lineHeight: 1.6 },
  charCount: { fontSize: 12, color: "#71717a", marginTop: 8, textAlign: "right", fontWeight: 500 },
  dropzone: { border: "2px dashed #cbd5e1", borderRadius: 12, padding: "40px 24px", textAlign: "center", cursor: "pointer", transition: "all 0.2s", background: "rgba(255,255,255,0.5)" },
  dropzoneActive: { borderColor: "#6b21a8", background: "#e9d5ff" },
  dropzonePreview: { display: "flex", alignItems: "center", justifyContent: "center", gap: 12 },
  fileIcon: { fontSize: 22 },
  fileText: { fontSize: 14, color: "#111", fontWeight: 600 },
  clearBtn: { background: "#fff", border: "1px solid #e4e4e7", borderRadius: 6, fontSize: 12, color: "#ef4444", cursor: "pointer", padding: "4px 10px", fontFamily: "inherit", fontWeight: 600 },
  dropIcon: { fontSize: 32, color: "#94a3b8", marginBottom: 10 },
  dropTitle: { fontSize: 15, fontStyle: "normal", fontWeight: 700, color: "#334155", margin: "0 0 4px" },
  dropSub: { fontSize: 13, color: "#64748b", margin: 0, fontWeight: 500 },
  outputCard: { background: "rgba(255, 255, 255, 0.75)", backdropFilter: "blur(20px)", borderRadius: 16, border: "1px solid rgba(255, 255, 255, 0.4)", padding: "40px 32px", position: "sticky", top: 24, boxShadow: "0 10px 30px rgba(0, 0, 0, 0.02)" },
  outputTitle: { fontSize: 22, fontWeight: 600, color: "#111", margin: "0 0 6px", letterSpacing: "-0.02em", fontFamily: "Times New Roman, Georgia, serif" },
  outputSub: { fontSize: 14, color: "#4b5563", margin: "0 0 24px", fontWeight: 500 },
  formatsGrid: { display: "flex", flexDirection: "column", gap: 8, marginBottom: 16 },
  formatBtn: { display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", border: "1px solid #e4e4e7", borderRadius: 10, background: "#fff", cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s cubic-bezier(0.16, 1, 0.3, 1)", textAlign: "left", color: "#4b5563" },
  formatIcon: { fontSize: 15, width: 22, textAlign: "center", fontWeight: 700 },
  formatLabel: { flex: 1, fontSize: 14, letterSpacing: "-0.01em" },
  checkmark: { fontSize: 14, fontWeight: 800 },
  selectedCount: { fontSize: 13, color: "#6b21a8", fontWeight: 700, textAlign: "center", marginBottom: 20, letterSpacing: "0.01em" },
  toneSection: { marginBottom: 24 },
  toneLabel: { fontSize: 11, fontWeight: 700, color: "#4b5563", display: "block", marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.1em" },
  toneOptions: { display: "flex", gap: 6, flexWrap: "wrap" },
  toneBtn: { padding: "6px 14px", border: "1px solid #e4e4e7", borderRadius: 100, background: "#fff", cursor: "pointer", fontSize: 12.5, fontWeight: 600, color: "#374151", fontFamily: "inherit" },
  generateBtn: { width: "100%", padding: "14px", background: "#6b21a8", border: "none", borderRadius: 12, color: "#fff", fontSize: 15, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", boxShadow: "0 4px 16px rgba(107,33,168,0.25)", transition: "all 0.2s ease", marginBottom: 12 },
  generateBtnDisabled: { opacity: 0.4, cursor: "not-allowed", boxShadow: "none" },
  genInner: { display: "flex", alignItems: "center", justifyContent: "center", gap: 10 },
  spinner: { display: "inline-block", width: 14, height: 14, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%" },
  successBanner: { background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 10, padding: "12px 14px", fontSize: 13, color: "#16a34a", lineHeight: 1.5, marginBottom: 12, fontWeight: 500 },
  creditNote: { fontSize: 12, color: "#71717a", textAlign: "center", margin: 0, fontWeight: 500 },
  
  resultsCard: { background: "#0f172a", color: "#f8fafc", padding: "28px 32px", borderRadius: 16, marginTop: 24, boxShadow: "0 20px 40px rgba(15,23,42,0.15)", border: "1px solid #1e293b" },
  resultsHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #334155", paddingBottom: 16, marginBottom: 16 },
  resultsTitle: { fontSize: 16, fontWeight: 700, margin: 0, color: "#f1f5f9", letterSpacing: "-0.01em" },
  dbBadge: { fontSize: 11, background: "rgba(16,185,129,0.1)", color: "#10b981", border: "1px solid rgba(16,185,129,0.2)", padding: "4px 10px", borderRadius: 100, fontWeight: 600 },
  resultsBody: { margin: 0, whiteSpace: "pre-wrap", fontSize: 14, lineHeight: 1.7, color: "#cbd5e1", fontFamily: "inherit" }
};