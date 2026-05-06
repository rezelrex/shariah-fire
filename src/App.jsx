import React, { useState, useEffect } from 'react';
import { 
  PieChart as RechartsPieChart, Pie, Cell, Tooltip, ResponsiveContainer 
} from 'recharts';
import { 
  Wallet, TrendingUp, Building, ShieldCheck, 
  AlertTriangle, Calculator, Target, Briefcase, 
  ArrowDown, Activity, CheckSquare, ListChecks, 
  ArrowRight, ShieldAlert, Save, RefreshCw, 
  Download, Upload, HeartHandshake, PieChart
} from 'lucide-react';

const COLORS = ['#10b981', '#0ea5e9', '#f59e0b']; // Emerald (Equities), Sky (Sukuk), Amber (RE)
const CPF_OW_CEILING = 8000;

const CHECKLIST_DATA = [
  {
    stage: "Stage 1: Immediate Actions (Ages 25–27)",
    tasks: [
      { id: 't1', text: "Prepare for HFT interviews at elite proprietary trading firms (targeting $350,000 to $400,000 entry packages) or launch an AI consulting side hustle billing at premium junior rates of $180 to $250 per hour.", targetId: "career-benchmark" },
      { id: 't2', text: "Build a $12,000 to $15,000 emergency fund in a Shariah-compliant savings account, such as the CIMB FastSaver-i which offers competitive profit rates.", targetId: null },
      { id: 't3', text: "Start the Investment Engine by deploying cash and CPF-OA into automated Shariah Equity and Fixed Income portfolios.", targetId: "asset-allocation" },
      { id: 't4', text: "Purchase a Shariah-compliant Takaful Integrated Shield Plan (such as the offerings from the Etiqa and AIA partnership).", targetId: null }
    ]
  },
  {
    stage: "Stage 2: Near-Term Actions (Ages 28–30)",
    tasks: [
      { id: 't5', text: "Strictly cap the Malay wedding budget under $25,000 using all-inclusive or boutique venues.", targetId: "sinking-funds" },
      { id: 't6', text: "Secure a 4-room BTO flat, maximizing the Enhanced CPF Housing Grant, and service the mortgage entirely through the CPF OA to preserve cash flow.", targetId: "sinking-funds" }
    ]
  },
  {
    stage: "Stage 3: Mid-Term Actions (Ages 30–35)",
    tasks: [
      { id: 't7', text: "Pivot property investments to B1 Commercial/Industrial real estate to legally bypass the Additional Buyer's Stamp Duty (ABSD).", targetId: "commercial-scaler" },
      { id: 't8', text: "Secure Shariah-compliant commercial financing using Commodity Murabahah structures (e.g., Maybank's Commercial and Industrial Property Financing-i).", targetId: "commercial-scaler" },
      { id: 't9', text: "Maximize child subsidies upon the birth of the first child, specifically tracking the $11,000 Baby Bonus Cash Gift and the $4,000 dollar-for-dollar Child Development Account (CDA) matching.", targetId: "sinking-funds" }
    ]
  },
  {
    stage: "Stage 4: Long-Term Actions (Ages 35–40)",
    tasks: [
      { id: 't10', text: "Draft a Wasiat (Muslim Will) and appoint an Executor to manage the 1/3 non-Faraid asset distribution for Sadaqah Jariyah.", targetId: "estate-planning" },
      { id: 't11', text: "Execute CPF, Joint Tenancy, and Takaful nominations to ensure critical assets bypass Faraid distribution delays.", targetId: "estate-planning" },
      { id: 't12', text: "Begin rebalancing the portfolio from 80% equities to higher-yielding, lower-volatility assets like Sukuk and Shariah REITs (e.g., SPUS and SPRE ETFs).", targetId: "asset-allocation" },
      { id: 't13', text: "Execute the FIRE Income Switch: Convert Shariah-compliant ETFs and Sukuk funds from \"Accumulating\" share classes to \"Distributing\" share classes to begin receiving regular, automated cash payouts that will fund your early retirement living expenses.", targetId: "asset-allocation" }
    ]
  }
];

const formatCurrency = (val) => new Intl.NumberFormat('en-SG', { style: 'currency', currency: 'SGD', maximumFractionDigits: 0 }).format(val);

const DEFAULT_STATE = {
  age: 25,
  grossIncome: 5000,
  inflationRate: 3.5,
  portfolio: { equities: 60000, sukuk: 15000, re: 10000 },
  realEstate: { propValue: 800000, monthlyRent: 4000, ltv: 70, rate: 3.5, tenure: 15 },
  sinkingFunds: { wedding: 12000, bto: 20000, child: 0 },
  faraid: { wasiat: false, cpf: false, takaful: false },
  checklist: {}
};

export default function ShariahFIREDashboard() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [state, setState] = useState(DEFAULT_STATE);

  useEffect(() => {
    const saved = localStorage.getItem('shariahFIRE_state');
    if (saved) {
      try {
        setState(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse local storage", e);
      }
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('shariahFIRE_state', JSON.stringify(state));
    }
  }, [state, isLoaded]);

  const updateState = (key, value) => {
    setState(prev => ({ ...prev, [key]: value }));
  };

  const updateNestedState = (category, key, value) => {
    setState(prev => ({
      ...prev,
      [category]: { ...prev[category], [key]: value }
    }));
  };

  const handleExportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "shariah_fire_backup.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const handleImportData = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const importedState = JSON.parse(e.target.result);
          if (importedState && importedState.portfolio) {
            setState(importedState);
          }
        } catch (err) {
          console.error("Failed to parse backup file.");
        }
      };
      reader.readAsText(file);
    }
  };

  const handleToggleTask = (id) => {
    setState(prev => ({
      ...prev,
      checklist: { ...prev.checklist, [id]: !prev.checklist[id] }
    }));
  };

  const scrollToSection = (id) => {
    if (!id) return;
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      element.classList.add('ring-4', 'ring-emerald-500', 'ring-opacity-50', 'transition-all', 'duration-500');
      setTimeout(() => element.classList.remove('ring-4', 'ring-emerald-500', 'ring-opacity-50'), 2000);
    }
  };

  // 1. Core CPF & Income Math (Using $8k Ceiling)
  const cappedIncome = Math.min(Number(state.grossIncome), CPF_OW_CEILING);
  const employeeCpf = cappedIncome * 0.20;
  const employerCpf = cappedIncome * 0.17;
  const totalCpf = employeeCpf + employerCpf;
  
  const deployableOa = totalCpf * 0.6217; 
  const takeHome = Number(state.grossIncome) - employeeCpf;
  
  const livingExp = Math.max(2500, Number(state.grossIncome) * 0.25); 
  const sinkingExp = Math.max(1000, Number(state.grossIncome) * 0.15);
  const deployableCash = Math.max(0, takeHome - livingExp - sinkingExp);
  
  const totalInvestableEngine = deployableOa + deployableCash;

  // 2. Age-Based Asset Allocation Glide Path
  const getTargetAllocation = (age) => {
    if (age < 35) return { name: "Accumulation", equities: 80, sukuk: 10, re: 10 };
    if (age < 40) return { name: "Pre-Retirement", equities: 65, sukuk: 20, re: 15 };
    return { name: "FIRE Phase", equities: 55, sukuk: 30, re: 15 };
  };
  
  const targetAlloc = getTargetAllocation(Number(state.age));
  const funnelEquities = totalInvestableEngine * (targetAlloc.equities / 100);
  const funnelSukuk = totalInvestableEngine * (targetAlloc.sukuk / 100);
  const funnelRe = totalInvestableEngine * (targetAlloc.re / 100);

  // 3. Portfolio Rebalancing Math
  const { equities: actEq, sukuk: actSuk, re: actRe } = state.portfolio;
  const totalPortfolioValue = Number(actEq) + Number(actSuk) + Number(actRe);
  
  const targetEqVal = totalPortfolioValue * (targetAlloc.equities / 100);
  const targetSukVal = totalPortfolioValue * (targetAlloc.sukuk / 100);
  const targetReVal = totalPortfolioValue * (targetAlloc.re / 100);

  const driftEq = targetEqVal - Number(actEq);
  const driftSuk = targetSukVal - Number(actSuk);
  const driftRe = targetReVal - Number(actRe);

  const currentAllocEq = totalPortfolioValue > 0 ? (Number(actEq) / totalPortfolioValue) * 100 : 0;
  const currentAllocSuk = totalPortfolioValue > 0 ? (Number(actSuk) / totalPortfolioValue) * 100 : 0;
  const currentAllocRe = totalPortfolioValue > 0 ? (Number(actRe) / totalPortfolioValue) * 100 : 0;

  const maxDrift = Math.max(
    Math.abs(currentAllocEq - targetAlloc.equities),
    Math.abs(currentAllocSuk - targetAlloc.sukuk),
    Math.abs(currentAllocRe - targetAlloc.re)
  );
  const isRebalanceNeeded = maxDrift > 3.0; // 3% tolerance

  // 4. Real Estate PMT Math
  const { propValue, monthlyRent, ltv, rate, tenure } = state.realEstate;
  const loanAmount = Number(propValue) * (Number(ltv) / 100);
  const monthlyRate = (Number(rate) / 100) / 12;
  const numPayments = Number(tenure) * 12;
  
  const monthlyPmt = loanAmount > 0 && monthlyRate > 0 
    ? (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, numPayments)) / (Math.pow(1 + monthlyRate, numPayments) - 1)
    : 0;

  const annualRent = Number(monthlyRent) * 12;
  const grossYield = Number(propValue) > 0 ? (annualRent / Number(propValue)) * 100 : 0;
  const annualPmt = monthlyPmt * 12;
  const netCashFlow = annualRent - annualPmt;
  const downPayment = Number(propValue) - loanAmount;
  const cashOnCashReturn = downPayment > 0 ? (netCashFlow / downPayment) * 100 : 0;

  // 5. Estate Risk Score & Zakat
  const faraidScore = Object.values(state.faraid).filter(Boolean).length;
  
  const totalLiquidWealth = Number(actEq) + Number(actSuk) + 
                            Number(state.sinkingFunds.wedding) + 
                            Number(state.sinkingFunds.bto) + 
                            Number(state.sinkingFunds.child);
  const estimatedAnnualZakat = totalLiquidWealth * 0.025;

  // 6. Checklist Progress
  const totalTasks = CHECKLIST_DATA.reduce((acc, stage) => acc + stage.tasks.length, 0);
  const completedTasks = Object.values(state.checklist).filter(Boolean).length;
  const progressPercentage = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

  if (!isLoaded) return <div className="min-h-screen bg-slate-950 flex items-center justify-center text-emerald-500 font-mono text-xl animate-pulse">Loading Environment...</div>;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans p-4 md:p-8 selection:bg-emerald-900 selection:text-emerald-100">
      
      {/* Dynamic Faraid Risk Banner */}
      {faraidScore < 3 && (
        <div className="bg-red-950/80 border-b-2 border-red-500 p-3 mb-6 rounded-lg flex items-center justify-center gap-3 text-red-200 shadow-lg cursor-pointer hover:bg-red-900 transition-colors" onClick={() => scrollToSection('estate-planning')}>
          <ShieldAlert className="w-5 h-5 animate-pulse text-red-400" />
          <span className="text-sm font-medium text-center">
            Critical Estate Risk: Your assets are currently exposed to Faraid distribution delays. Complete Estate Planning.
          </span>
        </div>
      )}

      {/* Header Area */}
      <header className="mb-8 border-b border-slate-800 pb-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-2">
              <Target className="text-emerald-500" />
              Shariah FIRE Engine
            </h1>
            <p className="text-slate-400 mt-1 flex items-center gap-2">
              Target FI: <span className="text-emerald-400 font-mono font-bold">$4,024,615</span> | Est. 2040
            </p>
          </div>
          
          <div className="flex items-center gap-2 text-xs text-slate-500 bg-slate-900 px-3 py-2 rounded-lg border border-slate-800">
            <Save className="w-4 h-4 text-emerald-500" /> Auto-saved
            <span className="mx-2 border-l border-slate-700 h-4"></span>
            
            <button onClick={handleExportData} className="hover:text-emerald-400 flex items-center gap-1 transition-colors" title="Download Backup">
              <Download className="w-4 h-4" /> Export
            </button>
            
            <label className="cursor-pointer hover:text-emerald-400 flex items-center gap-1 transition-colors ml-2" title="Load Backup">
              <Upload className="w-4 h-4" /> Import
              <input type="file" accept=".json" className="hidden" onChange={handleImportData} />
            </label>
          </div>
        </div>

        { }
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6 bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-inner">
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-bold text-white flex items-center gap-2">Current Age</label>
              <span className="text-xl font-mono text-emerald-400 font-bold">{state.age}</span>
            </div>
            <input 
              type="range" min="25" max="50" step="1" 
              value={state.age} 
              onChange={(e) => updateState('age', e.target.value)}
              className="w-full accent-emerald-500 h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer" 
            />
            <div className="flex justify-between text-[10px] text-slate-500 mt-1 uppercase font-bold">
              <span>Accumulation (25-34)</span>
              <span>Pre-Retire (35-39)</span>
              <span>FIRE (40+)</span>
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-bold text-white">Monthly Gross Income</label>
              <span className="text-xl font-mono text-emerald-400 font-bold">{formatCurrency(state.grossIncome)}</span>
            </div>
            <input 
              type="range" min="3000" max="30000" step="500" 
              value={state.grossIncome} 
              onChange={(e) => updateState('grossIncome', e.target.value)}
              className="w-full accent-emerald-500 h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer" 
            />
            <div className="flex justify-between text-[10px] text-slate-500 mt-2 gap-2">
              <button onClick={() => updateState('grossIncome', 5000)} className="hover:text-emerald-400 transition-colors">Phase 1 ($5k)</button>
              <button onClick={() => updateState('grossIncome', 10000)} className="hover:text-emerald-400 transition-colors">Phase 2 ($10k)</button>
              <button onClick={() => updateState('grossIncome', 15000)} className="hover:text-emerald-400 transition-colors">Phase 3 ($15k)</button>
            </div>
          </div>
        </div>
      </header>

      {}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        <div className="lg:col-span-2 space-y-6">
          <section className="bg-slate-900 rounded-2xl border border-slate-800 p-6 shadow-lg">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Activity className="text-emerald-500" /> Live Wealth Engine Diagram
              </h2>
              <span className="text-xs font-mono bg-emerald-950 border border-emerald-900 px-2 py-1 rounded text-emerald-400 flex items-center gap-1">
                <Calculator className="w-3 h-3" /> Auto-calculated
              </span>
            </div>

            <div className="relative">
              {/* Gross Income */}
              <div className="flex flex-col items-center">
                <div className="bg-slate-800 border-2 border-slate-700 px-8 py-4 rounded-xl text-center w-full max-w-md shadow-md">
                  <p className="text-sm text-slate-400 uppercase tracking-wider mb-1">Gross Monthly Income</p>
                  <p className="text-3xl font-mono text-white font-bold">{formatCurrency(state.grossIncome)}</p>
                </div>
                <ArrowDown className="text-slate-600 my-2" />
              </div>

              {/* Split: Deductions & Take Home */}
              <div className="flex flex-col md:flex-row justify-center gap-4 md:gap-12 relative">
                <div className="flex flex-col items-center z-10 w-full md:w-64">
                  <div className="bg-red-950/30 border border-red-900 px-6 py-4 rounded-xl text-center w-full h-full flex flex-col justify-center">
                    <p className="text-xs text-red-400 uppercase mb-1">Employee CPF (20%)</p>
                    <p className="text-xl font-mono text-red-400 font-bold">-{formatCurrency(employeeCpf)}</p>
                    {Number(state.grossIncome) > CPF_OW_CEILING && (
                      <p className="text-[10px] text-red-300/50 mt-1 bg-red-950 p-1 rounded border border-red-900/50">Capped @ $8k OW ceiling</p>
                    )}
                  </div>
                  <ArrowDown className="text-slate-600 my-2" />
                  <div className="bg-emerald-950/30 border border-emerald-900 px-6 py-4 rounded-xl text-center w-full">
                    <p className="text-xs text-emerald-400 uppercase mb-1">CPF OA (Investable)</p>
                    <p className="text-xl font-mono text-emerald-400 font-bold">+{formatCurrency(deployableOa)}</p>
                  </div>
                </div>

                <div className="flex flex-col items-center z-10 w-full md:w-64">
                  <div className="bg-slate-800 border-2 border-slate-700 px-6 py-4 rounded-xl text-center w-full">
                    <p className="text-xs text-slate-400 uppercase mb-1">Net Take-Home Cash</p>
                    <p className="text-xl font-mono text-white font-bold">{formatCurrency(takeHome)}</p>
                  </div>
                  
                  <div className="flex gap-2 w-full mt-2">
                    <div className="flex-1 bg-red-950/20 border border-red-900/50 p-2 rounded text-center">
                      <p className="text-[10px] text-slate-400">Living</p>
                      <p className="text-sm text-red-300 font-mono">-{formatCurrency(livingExp)}</p>
                    </div>
                    <div className="flex-1 bg-orange-950/20 border border-orange-900/50 p-2 rounded text-center">
                      <p className="text-[10px] text-slate-400">Sinking</p>
                      <p className="text-sm text-orange-300 font-mono">-{formatCurrency(sinkingExp)}</p>
                    </div>
                  </div>
                  <ArrowDown className="text-slate-600 my-2" />
                  <div className="bg-emerald-950/30 border border-emerald-900 px-6 py-4 rounded-xl text-center w-full">
                    <p className="text-xs text-emerald-400 uppercase mb-1">Cash (Investable)</p>
                    <p className="text-xl font-mono text-emerald-400 font-bold">+{formatCurrency(deployableCash)}</p>
                  </div>
                </div>
              </div>

              {/* Total Investable Engine */}
              <div className="flex flex-col items-center mt-4">
                <ArrowDown className="text-slate-600 mb-2" />
                <div className="bg-gradient-to-r from-emerald-900/80 to-emerald-800/80 border-2 border-emerald-500 px-8 py-5 rounded-xl text-center w-full max-w-2xl shadow-[0_0_15px_rgba(16,185,129,0.2)]">
                  <p className="text-sm text-emerald-200 uppercase tracking-wider mb-1 font-semibold flex items-center justify-center gap-2">
                    Total Monthly Investable Engine
                  </p>
                  <p className="text-4xl font-mono text-white font-bold">{formatCurrency(totalInvestableEngine)}</p>
                </div>
                <ArrowDown className="text-emerald-600 my-2" />
              </div>

              {/* Allocations */}
              <p className="text-center text-xs text-slate-500 mb-2 uppercase tracking-widest font-bold">
                Auto-routing to {targetAlloc.name} Targets
              </p>
              <div className="grid grid-cols-3 gap-2 md:gap-4 max-w-2xl mx-auto">
                <div className="bg-slate-800 border-t-4 border-[#10b981] p-4 rounded-xl text-center">
                  <p className="text-xs text-slate-400 mb-1">{targetAlloc.equities}% Equities</p>
                  <p className="text-lg font-mono text-white font-bold">{formatCurrency(funnelEquities)}</p>
                </div>
                <div className="bg-slate-800 border-t-4 border-[#0ea5e9] p-4 rounded-xl text-center">
                  <p className="text-xs text-slate-400 mb-1">{targetAlloc.sukuk}% Sukuk</p>
                  <p className="text-lg font-mono text-white font-bold">{formatCurrency(funnelSukuk)}</p>
                </div>
                <div className="bg-slate-800 border-t-4 border-[#f59e0b] p-4 rounded-xl text-center">
                  <p className="text-xs text-slate-400 mb-1">{targetAlloc.re}% Com. RE</p>
                  <p className="text-lg font-mono text-white font-bold">{formatCurrency(funnelRe)}</p>
                </div>
              </div>
            </div>
          </section>

          {}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <section id="commercial-scaler" className="bg-slate-900 rounded-2xl border border-slate-800 p-6 shadow-lg relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-emerald-600 text-[10px] font-bold px-3 py-1 rounded-bl-lg uppercase tracking-wider text-white">0% ABSD Zone</div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
                <Building className="text-amber-500 w-5 h-5" /> Shariah Real Estate Lab
              </h2>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                   <div>
                    <label className="text-[10px] text-slate-400 uppercase font-bold block mb-1">Prop Value</label>
                    <input type="number" value={state.realEstate.propValue} onChange={(e)=>updateNestedState('realEstate', 'propValue', e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-sm text-white font-mono" />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 uppercase font-bold block mb-1">Monthly Rent</label>
                    <input type="number" value={state.realEstate.monthlyRent} onChange={(e)=>updateNestedState('realEstate', 'monthlyRent', e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-sm text-white font-mono" />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                   <div>
                    <label className="text-[10px] text-slate-400 block mb-1">LTV (%)</label>
                    <input type="number" value={state.realEstate.ltv} onChange={(e)=>updateNestedState('realEstate', 'ltv', e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded p-1 text-xs text-center text-white" />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">Rate (%)</label>
                    <input type="number" step="0.1" value={state.realEstate.rate} onChange={(e)=>updateNestedState('realEstate', 'rate', e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded p-1 text-xs text-center text-white" />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">Tenure (Yr)</label>
                    <input type="number" value={state.realEstate.tenure} onChange={(e)=>updateNestedState('realEstate', 'tenure', e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded p-1 text-xs text-center text-white" />
                  </div>
                </div>
                
                <div className="bg-slate-950 rounded-lg p-4 border border-slate-800 mt-2">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs text-slate-400">Monthly Payment (PMT)</span>
                    <span className="text-sm font-mono text-red-400">-{formatCurrency(monthlyPmt)}</span>
                  </div>
                  <div className="flex justify-between items-center mb-2 pb-2 border-b border-slate-800">
                    <span className="text-xs text-slate-400">Gross Rental Yield</span>
                    <span className="text-sm font-mono text-white">{grossYield.toFixed(2)}%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-bold text-emerald-400">Cash-on-Cash Return</span>
                    <span className={`text-sm font-bold font-mono ${cashOnCashReturn >= 4 ? 'text-emerald-400' : 'text-amber-400'}`}>
                      {cashOnCashReturn.toFixed(2)}%
                    </span>
                  </div>
                </div>
              </div>
            </section>

            <section className="bg-slate-900 rounded-2xl border border-slate-800 p-6 shadow-lg flex flex-col">
              <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
                <TrendingUp className="text-sky-500 w-5 h-5" /> 2040 Inflation Simulator
              </h2>
              <div className="space-y-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between mb-1">
                    <label className="text-xs text-slate-400 uppercase font-bold">Projected Core Inflation</label>
                    <span className="text-sm font-mono text-sky-400 font-bold">{state.inflationRate}%</span>
                  </div>
                  <input 
                    type="range" min="2" max="6" step="0.1" 
                    value={state.inflationRate} 
                    onChange={(e)=>updateState('inflationRate', e.target.value)} 
                    className="w-full accent-sky-500 h-2 bg-slate-800 rounded-lg appearance-none" 
                  />
                </div>
                <div className="bg-slate-800 rounded-lg p-4 border-l-4 border-sky-500">
                  <p className="text-xs text-slate-400 mb-1">Current Monthly Living Base</p>
                  <p className="text-lg font-mono text-white">{formatCurrency(livingExp)}</p>
                  <div className="my-3 border-t border-slate-700 border-dashed"></div>
                  <p className="text-xs text-slate-400 mb-1">Cost for Same Lifestyle (15 Yrs)</p>
                  <p className="text-2xl font-mono text-red-400 font-bold">
                    {formatCurrency(livingExp * Math.pow((1 + (Number(state.inflationRate) / 100)), 15))}
                  </p>
                </div>
              </div>
            </section>
          </div>
        </div>

        {}
        <div className="space-y-6">
          <section id="asset-allocation" className="bg-slate-900 rounded-2xl border border-slate-800 p-6 shadow-lg">
            <div className="flex justify-between items-start mb-2">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <PieChart className="text-emerald-500 w-5 h-5" /> Live Portfolio
              </h2>
              {isRebalanceNeeded ? (
                <span className="flex items-center gap-1 bg-red-950/50 text-red-400 text-[10px] px-2 py-1 rounded border border-red-900/50 animate-pulse">
                  <AlertTriangle className="w-3 h-3" /> Rebalance Needed
                </span>
              ) : (
                <span className="flex items-center gap-1 bg-emerald-950/50 text-emerald-400 text-[10px] px-2 py-1 rounded border border-emerald-900/50">
                  <ShieldCheck className="w-3 h-3" /> Balanced
                </span>
              )}
            </div>
            
            <p className="text-[10px] text-slate-500 mb-4 uppercase tracking-wider">
              Age {state.age} Target: <span className="font-bold text-slate-300">{targetAlloc.name} ({targetAlloc.equities}/{targetAlloc.sukuk}/{targetAlloc.re})</span>
            </p>

            <div className="h-40">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPieChart>
                  <Pie
                    data={[
                      { name: 'Equities', value: Number(actEq) },
                      { name: 'Sukuk', value: Number(actSuk) },
                      { name: 'Real Estate', value: Number(actRe) }
                    ]}
                    cx="50%" cy="50%" innerRadius={50} outerRadius={70} paddingAngle={2} dataKey="value" stroke="none"
                  >
                    {COLORS.map((color, index) => <Cell key={`cell-${index}`} fill={color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f8fafc' }} itemStyle={{ color: '#f8fafc' }} formatter={(value) => formatCurrency(value)} />
                </RechartsPieChart>
              </ResponsiveContainer>
            </div>
            
            <div className="space-y-2 mt-2">
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-slate-300 w-24">
                  <div className="w-3 h-3 rounded-full bg-[#10b981]"></div>Eq {currentAllocEq.toFixed(0)}%
                </span>
                <input type="number" value={state.portfolio.equities} onChange={(e)=>updateNestedState('portfolio','equities', e.target.value)} className="w-24 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs font-mono text-white" />
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-slate-300 w-24">
                  <div className="w-3 h-3 rounded-full bg-[#0ea5e9]"></div>Suk {currentAllocSuk.toFixed(0)}%
                </span>
                <input type="number" value={state.portfolio.sukuk} onChange={(e)=>updateNestedState('portfolio','sukuk', e.target.value)} className="w-24 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs font-mono text-white" />
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-slate-300 w-24">
                  <div className="w-3 h-3 rounded-full bg-[#f59e0b]"></div>RE {currentAllocRe.toFixed(0)}%
                </span>
                <input type="number" value={state.portfolio.re} onChange={(e)=>updateNestedState('portfolio','re', e.target.value)} className="w-24 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs font-mono text-white" />
              </div>
            </div>

            {isRebalanceNeeded && (
              <div className="mt-4 p-3 bg-slate-950 border border-slate-800 rounded-lg">
                <p className="text-xs text-slate-400 font-bold mb-2 uppercase flex items-center gap-1">
                  <RefreshCw className="w-3 h-3" /> Rebalancing Orders
                </p>
                <div className="space-y-1 text-xs font-mono">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Equities:</span>
                    <span className={driftEq > 0 ? "text-emerald-400" : "text-amber-400"}>{driftEq > 0 ? 'Buy ' : 'Sell '} {formatCurrency(Math.abs(driftEq))}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Sukuk:</span>
                    <span className={driftSuk > 0 ? "text-emerald-400" : "text-amber-400"}>{driftSuk > 0 ? 'Buy ' : 'Sell '} {formatCurrency(Math.abs(driftSuk))}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Com. RE:</span>
                    <span className={driftRe > 0 ? "text-emerald-400" : "text-amber-400"}>{driftRe > 0 ? 'Buy ' : 'Sell '} {formatCurrency(Math.abs(driftRe))}</span>
                  </div>
                </div>
              </div>
            )}
          </section>

          {}
          <section id="sinking-funds" className="bg-slate-900 rounded-2xl border border-slate-800 p-6 shadow-lg">
            <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
              <Wallet className="text-emerald-500 w-5 h-5" /> Sinking Funds
            </h2>
            <div className="space-y-5">
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs text-slate-300 font-medium">Halal Wedding ($25k)</span>
                  <input type="number" value={state.sinkingFunds.wedding} onChange={(e)=>updateNestedState('sinkingFunds', 'wedding', e.target.value)} className="w-20 bg-slate-950 border border-slate-700 rounded px-1 text-xs font-mono text-emerald-400 text-right" />
                </div>
                <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                  <div className="bg-emerald-500 h-1.5 rounded-full transition-all duration-500" style={{ width: `${Math.min(100, (Number(state.sinkingFunds.wedding)/25000)*100)}%` }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs text-slate-300 font-medium">BTO Downpayment ($50k)</span>
                  <input type="number" value={state.sinkingFunds.bto} onChange={(e)=>updateNestedState('sinkingFunds', 'bto', e.target.value)} className="w-20 bg-slate-950 border border-slate-700 rounded px-1 text-xs font-mono text-sky-400 text-right" />
                </div>
                <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                  <div className="bg-sky-500 h-1.5 rounded-full transition-all duration-500" style={{ width: `${Math.min(100, (Number(state.sinkingFunds.bto)/50000)*100)}%` }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs text-slate-300 font-medium">Child Edu ($15k)</span>
                  <input type="number" value={state.sinkingFunds.child} onChange={(e)=>updateNestedState('sinkingFunds', 'child', e.target.value)} className="w-20 bg-slate-950 border border-slate-700 rounded px-1 text-xs font-mono text-amber-400 text-right" />
                </div>
                <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                  <div className="bg-amber-500 h-1.5 rounded-full transition-all duration-500" style={{ width: `${Math.min(100, (Number(state.sinkingFunds.child)/15000)*100)}%` }}></div>
                </div>
              </div>
            </div>
          </section>

          {}
          <section id="estate-planning" className="bg-slate-900 rounded-2xl border border-slate-800 p-6 shadow-lg">
            <div className="flex justify-between items-center mb-4">
               <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <ShieldCheck className="text-emerald-500 w-5 h-5" /> Faraid Shield
              </h2>
              <span className={`text-xs font-bold px-2 py-1 rounded ${faraidScore === 3 ? 'bg-emerald-950 text-emerald-400 border border-emerald-900' : 'bg-red-950 text-red-400 border border-red-900'}`}>
                Score: {faraidScore}/3
              </span>
            </div>
            <div className="space-y-3">
              <label className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${state.faraid.wasiat ? 'bg-slate-950 border-emerald-900/50' : 'bg-slate-800/50 border-slate-700 hover:border-slate-500'}`}>
                <input type="checkbox" checked={state.faraid.wasiat} onChange={(e)=>updateNestedState('faraid', 'wasiat', e.target.checked)} className="mt-1 accent-emerald-500 w-4 h-4" />
                <div>
                  <p className="text-sm text-white font-medium">Wasiat Executed</p>
                  <p className="text-[10px] text-slate-500">Dictates 1/3 for Sadaqah Jariyah.</p>
                </div>
              </label>
              <label className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${state.faraid.cpf ? 'bg-slate-950 border-emerald-900/50' : 'bg-slate-800/50 border-slate-700 hover:border-slate-500'}`}>
                <input type="checkbox" checked={state.faraid.cpf} onChange={(e)=>updateNestedState('faraid', 'cpf', e.target.checked)} className="mt-1 accent-emerald-500 w-4 h-4" />
                <div>
                  <p className="text-sm text-white font-medium">CPF Nominated</p>
                  <p className="text-[10px] text-slate-500">Bypasses Faraid by default in SG.</p>
                </div>
              </label>
              <label className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${state.faraid.takaful ? 'bg-slate-950 border-emerald-900/50' : 'bg-slate-800/50 border-slate-700 hover:border-slate-500'}`}>
                <input type="checkbox" checked={state.faraid.takaful} onChange={(e)=>updateNestedState('faraid', 'takaful', e.target.checked)} className="mt-1 accent-emerald-500 w-4 h-4" />
                <div>
                  <p className="text-sm text-white font-medium">Takaful Beneficiaries</p>
                  <p className="text-[10px] text-slate-500">Smooth transfer without probate.</p>
                </div>
              </label>
            </div>
          </section>

          <section className="bg-slate-900 rounded-2xl border border-slate-800 p-6 shadow-lg relative overflow-hidden">
             <div className="absolute top-0 right-0 bg-emerald-600 text-[10px] font-bold px-3 py-1 rounded-bl-lg uppercase tracking-wider text-white">
                2.5% Mandatory
              </div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
              <HeartHandshake className="text-emerald-500 w-5 h-5" /> Annual Zakat al-Mal
            </h2>
            <div className="bg-slate-950 p-4 rounded-lg border border-slate-800">
              <div className="flex justify-between items-center mb-2 pb-2 border-b border-slate-800">
                <span className="text-xs text-slate-400">Total Liquid Wealth (Assets + Cash)</span>
                <span className="text-sm font-mono text-white">{formatCurrency(totalLiquidWealth)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-bold text-emerald-400">Estimated Zakat Obligation</span>
                <span className="text-lg font-bold font-mono text-emerald-400">{formatCurrency(estimatedAnnualZakat)}</span>
              </div>
              <p className="text-[10px] text-slate-500 mt-3 leading-relaxed">
                *Calculated as 2.5% of your Equities, Sukuk, and Cash tracking. Illiquid property principal is excluded from this baseline.
              </p>
            </div>
          </section>
        </div>
      </div>
      
      {}
      <section className="mt-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <ListChecks className="text-emerald-500 w-6 h-6" />
            15-Year FIRE Execution Checklist
          </h2>
          <div className="w-full md:w-1/3 bg-slate-900 rounded-full h-2.5 border border-slate-800 p-0.5">
            <div className="bg-emerald-500 h-1.5 rounded-full transition-all duration-1000 ease-out" style={{ width: `${progressPercentage}%` }}></div>
            <p className="text-right text-[10px] text-slate-500 mt-1">{completedTasks} of {totalTasks} milestones completed</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {CHECKLIST_DATA.map((stageData, index) => {
            const isStageClear = stageData.tasks.every(t => state.checklist[t.id]);
            return (
              <div key={index} className="bg-slate-950 rounded-xl p-5 md:p-6 border border-slate-800 shadow-inner relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full transition-colors duration-500" style={{ backgroundColor: isStageClear ? '#10b981' : '#1e293b' }} />
                
                <h3 className="text-sm font-bold text-emerald-500 mb-5 uppercase tracking-wider border-b border-slate-800 pb-3 flex items-center justify-between">
                  {stageData.stage}
                  {isStageClear && (
                    <span className="text-[10px] bg-emerald-950 text-emerald-400 px-2 py-1 rounded border border-emerald-900">STAGE CLEAR</span>
                  )}
                </h3>
                
                <div className="space-y-4">
                  {stageData.tasks.map(task => {
                    const isChecked = state.checklist[task.id];
                    return (
                      <div 
                        key={task.id} 
                        onClick={() => handleToggleTask(task.id)}
                        className={`group flex items-start gap-4 p-4 rounded-xl border transition-all duration-300 cursor-pointer ${
                          isChecked 
                            ? 'bg-slate-900 border-emerald-900/30 opacity-75' 
                            : 'bg-slate-900/50 border-slate-700 hover:border-emerald-500/50 hover:bg-slate-800 hover:-translate-y-0.5 hover:shadow-lg'
                        }`}
                      >
                        <button className={`mt-0.5 flex-shrink-0 w-6 h-6 rounded-md border-2 flex items-center justify-center transition-all duration-300 ${isChecked ? 'bg-emerald-500 border-emerald-500 text-slate-950 scale-105 shadow-[0_0_10px_rgba(16,185,129,0.5)]' : 'border-slate-500 text-transparent group-hover:border-emerald-400'}`}>
                          <CheckSquare className="w-4 h-4 stroke-[3px]" />
                        </button>
                        <div className="flex-1">
                          <p className={`text-sm leading-relaxed transition-all duration-500 ${isChecked ? 'text-slate-500 line-through decoration-emerald-900/50 decoration-2' : 'text-slate-200 group-hover:text-white'}`}>
                            {task.text}
                          </p>
                          {task.targetId && (
                            <button 
                              onClick={(e) => { e.stopPropagation(); scrollToSection(task.targetId); }}
                              className={`mt-3 flex items-center gap-1.5 text-[10px] uppercase font-bold tracking-wider px-3 py-1.5 rounded-lg border transition-all duration-300 ${isChecked ? 'border-slate-800 text-slate-600 hover:bg-slate-800 hover:text-slate-400' : 'border-emerald-900/50 text-emerald-500 bg-emerald-950/20 hover:bg-emerald-900/50 hover:text-emerald-300'}`}
                            >
                              Jump to tool <ArrowRight className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {}
      <footer id="career-benchmark" className="mt-10 pt-8 border-t border-slate-800">
        <h3 className="text-sm font-bold text-slate-400 mb-6 flex items-center gap-2 uppercase tracking-wider">
          <Briefcase className="text-slate-500 w-5 h-5" />
          Career Trajectory & Salary Benchmarking
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
            <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Phase 1 Benchmark</p>
            <p className="text-lg font-bold text-white">$5,000 / mo</p>
            <p className="text-[10px] text-slate-500 mt-2">Establish foundational skills. Target junior tech/AI roles.</p>
          </div>
          <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 border-t-2 border-t-sky-500">
            <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Phase 2 Benchmark</p>
            <p className="text-lg font-bold text-white">$10,000 / mo</p>
            <p className="text-[10px] text-slate-500 mt-2">Mid-level Engineering. Maximize CPF contributions.</p>
          </div>
          <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 border-t-2 border-t-emerald-500">
            <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Phase 3 Benchmark</p>
            <p className="text-lg font-bold text-white">$15,000+ / mo</p>
            <p className="text-[10px] text-slate-500 mt-2">Elite Tech Comp / AI Consulting. Aggressive FIRE deployment.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}