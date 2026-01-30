
import React, { useState, useRef } from 'react';
import { ShieldCheck, TrendingUp, AlertTriangle, CheckCircle2, ChevronRight, Loader2, ExternalLink, Download, ArrowLeft, Instagram, Users, Target, BarChart4, Cpu, Layers } from 'lucide-react';
import { BrandCategory, CampaignGoal, FinalReport, PricingPlan, Verdict } from './types';
import { BRAND_CATEGORIES, CAMPAIGN_GOALS, PRICING_PLANS } from './constants';
import { runFullAnalysis } from './geminiService';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

export default function App() {
  const [view, setView] = useState<'home' | 'methodology'>('home');
  const [handle, setHandle] = useState('');
  const [category, setCategory] = useState<BrandCategory>(BrandCategory.FASHION);
  const [goal, setGoal] = useState<CampaignGoal>(CampaignGoal.SALES);
  const [loading, setLoading] = useState(false);
  const [paymentStep, setPaymentStep] = useState(false);
  const [report, setReport] = useState<FinalReport | null>(null);
  const [analysisPhase, setAnalysisPhase] = useState('');
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  const handleStartAnalysis = (e: React.FormEvent) => {
    e.preventDefault();
    if (!handle) return;
    setPaymentStep(true);
  };

  const processPayment = async (plan: PricingPlan) => {
    setPaymentStep(false);
    setLoading(true);
    
    try {
      setAnalysisPhase('Deep-scanning @' + handle + ' for ' + category + ' relevance...');
      const finalReport = await runFullAnalysis(handle, category, goal);
      setReport(finalReport);
    } catch (error) {
      console.error(error);
      alert('Audit failed. The account might be private or restricted.');
    } finally {
      setLoading(false);
      setAnalysisPhase('');
    }
  };

  const downloadPDF = async () => {
    if (!reportRef.current) return;
    setIsGeneratingPDF(true);
    
    // Ensure we are at the top of the container for accurate capture
    const element = reportRef.current;
    const originalScrollPos = window.scrollY;
    window.scrollTo(0, 0);

    try {
      // High-res capture configuration
      const canvas = await html2canvas(element, {
        scale: 3, // Increased scale for ultra-crisp text and images
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        windowWidth: 1200, // Fixed width for consistent layout calculation
        allowTaint: false,
        imageTimeout: 15000, // Allow more time for external images to load
      });

      const imgData = canvas.toDataURL('image/jpeg', 1.0); // Maximum quality JPEG
      const pdf = new jsPDF({
        orientation: 'p',
        unit: 'mm',
        format: 'a4',
        compress: true
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      // Add the captured image
      pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');

      // Link Injection Logic with precise coordinate mapping
      const containerRect = element.getBoundingClientRect();
      const mmPerPixel = pdfWidth / containerRect.width;
      
      const clickableElements = element.querySelectorAll('.js-clickable-post');
      clickableElements.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const url = el.getAttribute('href');
        if (url) {
          // Calculate precise link area in mm relative to the PDF top-left
          const x = (rect.left - containerRect.left) * mmPerPixel;
          const y = (rect.top - containerRect.top) * mmPerPixel;
          const w = rect.width * mmPerPixel;
          const h = rect.height * mmPerPixel;
          
          pdf.link(x, y, w, h, { url });
        }
      });

      pdf.save(`ROIlytics_Audit_${handle}_${category}.pdf`);
    } catch (error) {
      console.error('PDF Export Error:', error);
      alert('PDF generation failed. This can happen if images from Instagram block external capture. Try clicking "Print" as an alternative.');
    } finally {
      setIsGeneratingPDF(false);
      window.scrollTo(0, originalScrollPos); // Restore scroll position
    }
  };

  const reset = () => {
    setReport(null);
    setHandle('');
    setPaymentStep(false);
    setView('home');
  };

  const MethodologyView = () => (
    <div className="min-h-screen bg-white pb-32">
       <div className="max-w-4xl mx-auto px-6 py-20">
          <button onClick={() => setView('home')} className="mb-12 text-indigo-600 font-black uppercase text-xs tracking-widest flex items-center gap-2">
             <ArrowLeft className="w-4 h-4" /> Back to Engine
          </button>
          <div className="mb-20">
             <h1 className="text-7xl font-black heading-font tracking-tighter uppercase leading-[0.85] mb-8">The Science of <br/><span className="text-indigo-600">Pre-Spend.</span></h1>
             <p className="text-2xl text-gray-500 font-medium leading-relaxed">Most brands audit follower counts. We audit the probability of a bank transfer.</p>
          </div>

          <div className="space-y-32">
             <section className="grid md:grid-cols-2 gap-16 items-center">
                <div>
                   <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white mb-6">
                      <Cpu className="w-6 h-6" />
                   </div>
                   <h2 className="text-3xl font-black heading-font uppercase tracking-tighter mb-6">The Hinglish Intent Engine</h2>
                   <p className="text-gray-600 font-bold leading-relaxed mb-6">Traditional NLP fails in India. Our proprietary engine is trained on 10M+ Hinglish comments. It distinguishes between passive praise and active purchase signals.</p>
                   <ul className="space-y-4">
                      <li className="flex items-center gap-3 text-sm font-black text-gray-900">
                         <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                         "Nice pic!" -> Passive (Low ROI)
                      </li>
                      <li className="flex items-center gap-3 text-sm font-black text-gray-900">
                         <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                         "Link please? Price?" -> Intent (High ROI)
                      </li>
                      <li className="flex items-center gap-3 text-sm font-black text-gray-900">
                         <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                         "Nice post dear" -> Bot Signal (Zero ROI)
                      </li>
                   </ul>
                </div>
                <div className="bg-gray-900 p-10 rounded-[3rem] text-white shadow-2xl">
                   <div className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-400 mb-8">Intent Classification Matrix</div>
                   <div className="space-y-8">
                      {['Buying Intent', 'Passive Engagement', 'Spam/Bot'].map((label, i) => (
                        <div key={i} className="space-y-3">
                           <div className="flex justify-between text-xs font-black uppercase">
                              <span>{label}</span>
                              <span className="text-indigo-400">{(60 - i*20)}% Precision</span>
                           </div>
                           <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                              <div className="bg-indigo-600 h-full" style={{ width: `${80 - i*20}%` }}></div>
                           </div>
                        </div>
                      ))}
                   </div>
                </div>
             </section>

             <section>
                <div className="text-center mb-16">
                   <h2 className="text-4xl font-black heading-font uppercase tracking-tighter">Deterministic ROI Scoring</h2>
                   <p className="text-gray-500 font-bold mt-4">We don't use "vibes." We use a fixed-logic weighted matrix.</p>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                   {[
                     { label: 'Intent Density', weight: '35%', color: 'bg-indigo-600' },
                     { label: 'Category Fit', weight: '25%', color: 'bg-indigo-500' },
                     { label: 'Engagement Quality', weight: '20%', color: 'bg-indigo-400' },
                     { label: 'Ad Fatigue', weight: '10%', color: 'bg-indigo-300' },
                     { label: 'Authenticity', weight: '10%', color: 'bg-indigo-200' },
                   ].map((item, i) => (
                     <div key={i} className="p-8 rounded-3xl border border-gray-100 bg-gray-50 text-center">
                        <div className={`w-full h-2 rounded-full mb-6 ${item.color}`}></div>
                        <div className="text-3xl font-black mb-2">{item.weight}</div>
                        <div className="text-[9px] font-black uppercase tracking-widest text-gray-400">{item.label}</div>
                     </div>
                   ))}
                </div>
             </section>

             <section className="bg-gray-50 p-12 rounded-[3.5rem] border border-gray-100">
                <div className="flex flex-col md:flex-row gap-16 items-center">
                   <div className="flex-1">
                      <h2 className="text-3xl font-black heading-font uppercase tracking-tighter mb-6">Real-Time Search Grounding</h2>
                      <p className="text-gray-600 font-bold leading-relaxed">Most tools rely on static databases updated every 30 days. We use Google Search Grounding to audit the influencer's profile <span className="text-indigo-600">today</span>. This detects recent controversies, fake follower spikes, and current audience sentiment in seconds.</p>
                   </div>
                   <div className="shrink-0 flex items-center justify-center p-8 bg-white rounded-full shadow-2xl">
                      <Layers className="w-24 h-24 text-indigo-600" />
                   </div>
                </div>
             </section>
          </div>
       </div>
    </div>
  );

  if (view === 'methodology') return <MethodologyView />;

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-6">
        <Loader2 className="w-16 h-16 text-indigo-600 animate-spin mb-6" />
        <h2 className="text-3xl font-black text-gray-900 mb-2 heading-font uppercase tracking-tighter">Auditing @{handle}</h2>
        <p className="text-gray-500 font-bold text-lg">{analysisPhase}</p>
        <div className="w-full max-w-md bg-gray-200 h-3 rounded-full mt-8 overflow-hidden shadow-inner">
          <div className="bg-indigo-600 h-full animate-[pulse_1.5s_infinite]"></div>
        </div>
      </div>
    );
  }

  if (paymentStep) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <button onClick={() => setPaymentStep(false)} className="text-indigo-600 font-black uppercase text-xs tracking-[0.2em] mb-8 flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          <div className="text-center mb-16">
            <h2 className="text-5xl font-black text-gray-900 heading-font uppercase tracking-tighter mb-4">Final Verdict Selection</h2>
            <p className="text-xl text-gray-500 font-medium">Identify if @{handle} is the right fit for {category}</p>
          </div>
          <div className="grid md:grid-cols-2 gap-10">
            {PRICING_PLANS.map((plan) => (
              <div key={plan.id} className={`bg-white rounded-[2.5rem] shadow-2xl border-4 p-10 flex flex-col transition-all hover:scale-[1.02] ${plan.recommended ? 'border-indigo-600 relative' : 'border-transparent'}`}>
                {plan.recommended && (
                  <span className="absolute -top-4 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-[0.2em]">Scale Plan</span>
                )}
                <h3 className="text-2xl font-black text-gray-900 heading-font uppercase tracking-tight">{plan.name}</h3>
                <div className="mt-6 flex items-baseline">
                  <span className="text-6xl font-black tracking-tighter text-gray-900">₹{plan.price}</span>
                </div>
                <ul className="mt-10 space-y-5 flex-1">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start">
                      <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mr-3 mt-1" />
                      <span className="text-gray-600 font-bold leading-tight">{feature}</span>
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => processPayment(plan)}
                  className={`mt-12 block w-full py-5 px-6 rounded-2xl text-center font-black uppercase tracking-[0.2em] transition-all ${plan.recommended ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-xl shadow-indigo-100' : 'bg-gray-100 text-gray-900 hover:bg-gray-200'}`}
                >
                  Confirm & Generate
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (report) {
    return (
      <div className="min-h-screen bg-gray-100 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          {/* Action Header */}
          <div className="mb-8 flex flex-col md:flex-row justify-between items-center gap-6 no-print">
            <button onClick={reset} className="text-indigo-600 font-black uppercase text-[10px] tracking-[0.3em] flex items-center gap-2">
              <ArrowLeft className="w-4 h-4" /> New Audit
            </button>
            <div className="flex gap-4">
              <button 
                onClick={downloadPDF} 
                disabled={isGeneratingPDF}
                className="flex items-center gap-3 px-8 py-4 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 disabled:opacity-50"
              >
                {isGeneratingPDF ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                {isGeneratingPDF ? 'Optimizing Render...' : 'Download Official Report'}
              </button>
              <button onClick={() => window.print()} className="px-8 py-4 bg-white border-2 border-gray-200 text-gray-700 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-gray-50">
                Print
              </button>
            </div>
          </div>

          <div ref={reportRef} className="bg-white shadow-2xl overflow-hidden print-container" style={{ minHeight: '297mm' }}>
            {/* SECTION 1: INFLUENCER IDENTITY */}
            <div className="bg-gray-900 text-white p-12 flex flex-col md:flex-row items-center gap-12">
              <div className="relative shrink-0">
                 <img 
                    src={report.modules.profile.photo_url || `https://ui-avatars.com/api/?name=${report.handle}&background=4f46e5&color=fff`} 
                    alt={report.handle} 
                    className="w-40 h-40 rounded-full border-8 border-indigo-600 object-cover shadow-2xl shadow-indigo-600/20" 
                    crossOrigin="anonymous"
                    loading="eager"
                 />
                 <div className="absolute bottom-2 right-2 bg-indigo-600 p-3 rounded-full shadow-lg">
                    <Instagram className="w-6 h-6 text-white" />
                 </div>
              </div>
              <div className="flex-1 text-center md:text-left">
                <div className="inline-block px-4 py-1.5 bg-indigo-600/20 text-indigo-400 font-black uppercase text-[10px] tracking-[0.4em] mb-4 rounded-full border border-indigo-400/30">
                   Identity Confirmed
                </div>
                <h1 className="text-5xl font-black heading-font tracking-tighter mb-2 uppercase leading-none">{report.modules.profile.display_name}</h1>
                <div className="text-2xl font-bold text-gray-400 mb-8 flex items-center justify-center md:justify-start gap-2">
                   <span className="text-indigo-500">@</span>{report.handle}
                </div>
                <div className="grid grid-cols-2 gap-10 border-t border-white/10 pt-8">
                   <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center">
                        <Users className="w-5 h-5 text-indigo-400" />
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Follower Pool</p>
                        <p className="text-xl font-black tracking-tight">{report.modules.profile.follower_count}</p>
                      </div>
                   </div>
                   <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center">
                        <Target className="w-5 h-5 text-indigo-400" />
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Sector Audit</p>
                        <p className="text-xl font-black text-indigo-400 tracking-tight">{report.category}</p>
                      </div>
                   </div>
                </div>
              </div>
            </div>

            {/* SECTION 2: ROI READINESS SCORE & VERDICT */}
            <div className={`p-12 border-b-2 border-dashed border-gray-100 ${report.verdict === Verdict.GO ? 'bg-green-50' : report.verdict === Verdict.TEST ? 'bg-yellow-50' : 'bg-red-50'}`}>
              <div className="flex flex-col md:flex-row items-center justify-between gap-12">
                 <div className="flex-1">
                    <h2 className="text-xs font-black text-gray-400 uppercase tracking-[0.4em] mb-4">Strategic Verdict</h2>
                    <h3 className="text-6xl font-black heading-font tracking-tighter leading-none mb-6">{report.verdict}</h3>
                    <p className="text-gray-900 font-bold text-lg leading-relaxed">@{report.handle} is {report.verdict === Verdict.GO ? 'highly suitable' : 'risky'} for {report.category} because {report.modules.fit_explanation}</p>
                 </div>
                 <div className="bg-white p-10 rounded-3xl shadow-xl border border-gray-100 text-center min-w-[200px]">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">ROI Readiness</p>
                    <div className={`text-7xl font-black ${report.overall_score >= 70 ? 'text-green-600' : report.overall_score >= 50 ? 'text-yellow-600' : 'text-red-600'}`}>{report.overall_score}</div>
                    <p className="text-[10px] font-black text-gray-400 mt-2 uppercase tracking-widest">Weighted Score</p>
                 </div>
              </div>
            </div>

            {/* SECTION 3: CATEGORY RELEVANCE PROOF */}
            <div className="p-12 bg-white">
               <div className="flex items-center gap-4 mb-10">
                  <div className="p-2 bg-indigo-600 rounded-xl"><BarChart4 className="w-6 h-6 text-white" /></div>
                  <h2 className="text-3xl font-black heading-font uppercase tracking-tighter">Past Content Relevant to {report.category}</h2>
               </div>
               {report.modules.relevant_posts && report.modules.relevant_posts.length > 0 ? (
                 <div className="grid md:grid-cols-3 gap-8">
                   {report.modules.relevant_posts.map((post, idx) => (
                     <a 
                       key={idx} 
                       href={post.url} 
                       target="_blank" 
                       rel="noopener noreferrer" 
                       className="js-clickable-post bg-gray-50 rounded-3xl overflow-hidden border border-gray-100 flex flex-col shadow-sm transition-all hover:scale-[1.03] group hover:border-indigo-300"
                     >
                        <div className="h-48 bg-gray-200 relative overflow-hidden flex items-center justify-center">
                           <img 
                             src={post.thumbnail || "https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&q=80&w=400"} 
                             className="w-full h-full object-cover group-hover:opacity-100 opacity-90 transition-opacity" 
                             crossOrigin="anonymous" 
                             loading="eager"
                             alt="Post Thumbnail"
                           />
                           <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-black text-white">{post.date}</div>
                           <div className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/20 transition-all opacity-0 group-hover:opacity-100">
                             <ExternalLink className="w-8 h-8 text-white drop-shadow-lg" />
                           </div>
                        </div>
                        <div className="p-6 space-y-4 flex-1 flex flex-col">
                           <p className="text-xs font-medium text-gray-600 italic line-clamp-3 leading-relaxed flex-1">"{post.caption}"</p>
                           <div className="pt-4 border-t border-gray-200 flex justify-between items-center text-[10px] font-black uppercase text-gray-400">
                             <span className="text-indigo-600">{post.engagement} Engagement</span>
                             <span className="flex items-center gap-1"><Instagram className="w-3 h-3" /> Instagram</span>
                           </div>
                        </div>
                     </a>
                   ))}
                 </div>
               ) : (
                 <div className="p-20 text-center bg-gray-50 rounded-[3rem] border-2 border-dashed border-gray-200">
                    <AlertTriangle className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-xl font-black text-gray-400 heading-font">No past content related to this category was found.</p>
                 </div>
               )}
            </div>

            {/* SECTION 4 & 5: BUYER INTENT & PRODUCT FIT */}
            <div className="p-12 bg-gray-50 grid md:grid-cols-2 gap-12">
               <section className="space-y-8">
                  <h3 className="text-2xl font-black heading-font uppercase tracking-tighter flex items-center gap-3 text-gray-900"><TrendingUp className="w-6 h-6 text-indigo-600" />Buyer Intent Signals</h3>
                  <div className="bg-white p-8 rounded-3xl shadow-sm space-y-6">
                    <div className="flex justify-between items-baseline"><span className="text-xs font-black text-gray-400 uppercase tracking-widest">Active Buying Intent</span><span className="text-4xl font-black text-indigo-600">{report.modules.buying_intent_percentage}%</span></div>
                    <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden"><div className="bg-indigo-600 h-full" style={{ width: `${report.modules.buying_intent_percentage}%` }}></div></div>
                    <div className="space-y-3 pt-4">{report.modules.sample_comments.map((comment, idx) => (<div key={idx} className="p-4 bg-gray-50 rounded-2xl border border-gray-100 text-xs font-bold text-gray-600 italic leading-relaxed">"{comment}"</div>))}</div>
                  </div>
               </section>
               <section className="space-y-8">
                  <h3 className="text-2xl font-black heading-font uppercase tracking-tighter flex items-center gap-3 text-gray-900"><Target className="w-6 h-6 text-indigo-600" />Audience Fit Analysis</h3>
                  <div className="bg-indigo-600 p-8 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden">
                    <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 blur-3xl rounded-full"></div>
                    <div className="flex justify-between items-baseline mb-6"><span className="text-xs font-black uppercase tracking-widest opacity-60">Fit Score</span><span className="text-4xl font-black">{report.modules.fit_score}/100</span></div>
                    <p className="text-sm font-bold leading-relaxed opacity-90">Analysis suggests that for {report.category}, @{report.handle}'s audience is {report.modules.fit_score > 70 ? 'highly aligned' : 'neutral'}.</p>
                  </div>
               </section>
            </div>

            {/* SECTION 6 & 7: RISKS & RECOMMENDATION */}
            <div className="p-12 bg-white space-y-12">
               <section>
                  <h3 className="text-2xl font-black heading-font uppercase tracking-tighter flex items-center gap-3 mb-8 text-gray-900"><AlertTriangle className="w-6 h-6 text-amber-500" />Risks & Red Flags</h3>
                  {report.modules.red_flags && report.modules.red_flags.length > 0 ? (<div className="grid md:grid-cols-2 gap-6">{report.modules.red_flags.map((flag, idx) => (<div key={idx} className="flex items-start gap-5 p-6 bg-amber-50 text-amber-900 rounded-3xl border border-amber-100 font-bold text-sm leading-relaxed"><div className="w-6 h-6 bg-amber-200 rounded-full flex items-center justify-center shrink-0 text-[10px]">!</div>{flag}</div>))}</div>) : (<div className="p-8 bg-green-50 text-green-900 rounded-3xl border border-green-100 font-bold text-sm">No major risks detected for this category.</div>)}
               </section>
               <section className="bg-gray-900 rounded-[3rem] p-12 text-white">
                  <h3 className="text-xs font-black text-indigo-400 uppercase tracking-[0.4em] mb-4">Final Recommendation</h3>
                  <div className="text-4xl md:text-5xl font-black heading-font uppercase tracking-tighter">
                       {report.verdict === Verdict.GO && 'Proceed with campaign'}
                       {report.verdict === Verdict.TEST && 'Run a small-budget test'}
                       {report.verdict === Verdict.NO_GO && 'Avoid for this category'}
                  </div>
               </section>
            </div>

            {/* Report Footer */}
            <div className="px-12 py-10 border-t border-gray-100 flex justify-between items-center text-gray-400 bg-white">
               <p className="text-[10px] font-black uppercase tracking-widest">Decision Intelligent Report • ROIlytics.ai</p>
               <div className="text-[10px] font-bold text-right">
                  <p>Audit ID: {report.handle.toUpperCase()}-{Date.now().toString(36)}</p>
                  <p>{new Date(report.timestamp).toLocaleString()}</p>
               </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <nav className="bg-white/90 backdrop-blur-xl sticky top-0 z-50 border-b border-gray-100 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => reset()}>
            <div className="bg-indigo-600 p-2.5 rounded-xl">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-black heading-font tracking-tighter text-gray-900 uppercase">ROIlytics</span>
          </div>
          <div className="hidden md:flex items-center gap-10 text-[11px] font-black uppercase tracking-[0.3em] text-gray-400">
            <button onClick={() => setView('methodology')} className="hover:text-indigo-600 transition-colors">Methodology</button>
            <button className="bg-gray-900 text-white px-8 py-3.5 rounded-2xl font-black hover:bg-black transition-all">Portal Login</button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center max-w-5xl mx-auto mb-20">
          <div className="inline-flex items-center gap-3 px-6 py-3 bg-indigo-50 text-indigo-700 rounded-full text-[10px] font-black uppercase tracking-[0.3em] mb-12 border border-indigo-100 shadow-sm">
            <ShieldCheck className="w-5 h-5" />
            Decision Intelligence v2.1
          </div>
          <h1 className="text-7xl md:text-9xl font-black text-gray-900 heading-font leading-[0.85] mb-12 tracking-tighter">
            Audit ROI. <br/>
            <span className="text-indigo-600">Neutral. Direct.</span>
          </h1>
          <p className="text-2xl md:text-3xl text-gray-500 font-medium leading-relaxed max-w-3xl mx-auto">
            Input the handle. Select your brand category. Receive a clinical, 7-section ROI decision report.
          </p>
        </div>

        <div className="max-w-2xl mx-auto relative group">
          <div className="absolute -top-16 -left-16 w-48 h-48 bg-indigo-600/10 blur-[100px] rounded-full group-hover:bg-indigo-600/20 transition-all"></div>
          
          <form onSubmit={handleStartAnalysis} className="relative bg-white rounded-[3.5rem] shadow-[0_64px_128px_-32px_rgba(79,70,229,0.25)] border border-indigo-50 p-12 md:p-16 space-y-12 backdrop-blur-sm transition-transform hover:translate-y-[-4px]">
            <div className="space-y-4">
              <label className="text-[11px] font-black text-gray-400 uppercase tracking-[0.4em]">Influencer Handle</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-8 flex items-center pointer-events-none">
                  <span className="text-indigo-600 font-black text-2xl">@</span>
                </div>
                <input
                  type="text"
                  required
                  value={handle}
                  onChange={(e) => setHandle(e.target.value)}
                  placeholder="e.g. komalpandeyofficial"
                  className="block w-full pl-16 pr-8 py-7 bg-gray-50 border-4 border-gray-50 rounded-[2rem] focus:border-indigo-600 focus:bg-white focus:ring-0 font-black text-gray-900 text-xl placeholder:text-gray-200 outline-none"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-10">
              <div className="space-y-4">
                <label className="text-[11px] font-black text-gray-400 uppercase tracking-[0.4em]">Your Brand Sector</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as BrandCategory)}
                  className="block w-full px-8 py-7 bg-gray-50 border-4 border-gray-50 rounded-[2rem] focus:border-indigo-600 focus:bg-white focus:ring-0 transition-all font-bold text-gray-900 appearance-none cursor-pointer shadow-sm outline-none"
                >
                  {BRAND_CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>
              <div className="space-y-4">
                <label className="text-[11px] font-black text-gray-400 uppercase tracking-[0.4em]">Campaign Objective</label>
                <select
                  value={goal}
                  onChange={(e) => setGoal(e.target.value as CampaignGoal)}
                  className="block w-full px-8 py-7 bg-gray-50 border-4 border-gray-50 rounded-[2rem] focus:border-indigo-600 focus:bg-white focus:ring-0 transition-all font-bold text-gray-900 appearance-none cursor-pointer shadow-sm outline-none"
                >
                  {CAMPAIGN_GOALS.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black text-2xl uppercase tracking-[0.2em] py-8 rounded-[2.5rem] transition-all shadow-2xl shadow-indigo-200 flex items-center justify-center gap-5 active:scale-95 group/btn"
            >
              Start ROI Audit
              <ChevronRight className="w-8 h-8 group-hover/btn:translate-x-2 transition-transform" />
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
