import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  BookOpen, 
  Sparkles, 
  Printer, 
  Edit, 
  Eye, 
  CheckCircle2, 
  XCircle, 
  RotateCcw, 
  AlertCircle, 
  FileText, 
  ChevronRight, 
  Copy, 
  Check, 
  Info, 
  HelpCircle, 
  School, 
  User, 
  Calendar, 
  Sliders,
  Image as ImageIcon,
  FileQuestion,
  FileSpreadsheet,
  Play,
  X,
  Trophy
} from "lucide-react";
import { PRESET_QUIZZES } from "./data";
import { Quiz, QuizQuestion } from "./types";

export default function App() {
  // Application State
  const [quizzes, setQuizzes] = useState<Quiz[]>(PRESET_QUIZZES);
  const [currentQuiz, setCurrentQuiz] = useState<Quiz>(PRESET_QUIZZES[0]);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<"interactive" | "print" | "edit">("interactive");
  const [isQuizModalOpen, setIsQuizModalOpen] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  // DepEd Header and Print Settings
  const [lasSettings, setLasSettings] = useState({
    region: "Region VII - Central Visayas",
    division: "Division of Cebu City",
    schoolName: "San Jose Elementary School",
    teacherName: "Teacher Lani Castro",
    showAnswerKey: true,
    showExplanations: false,
  });

  // AI Generator Form Settings
  const [aiInputs, setAiInputs] = useState({
    grade: "Grade 4",
    subject: "Science",
    quizType: "Formative",
    week: "Week 1-2",
    topic: "",
  });
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");

  // Select another preset
  const handleSelectQuiz = (quiz: Quiz) => {
    setCurrentQuiz(quiz);
    setSelectedAnswers({});
    setQuizSubmitted(false);
    setErrorMsg("");
  };

  // Student answer selection
  const handleSelectOption = (questionId: string, optionLetter: string) => {
    if (quizSubmitted) return; // Prevent change after submit
    setSelectedAnswers(prev => ({
      ...prev,
      [questionId]: optionLetter
    }));
  };

  // Submit interactive quiz
  const handleSubmitQuiz = () => {
    if (Object.keys(selectedAnswers).length < currentQuiz.questions.length) {
      alert("Mangyaring sagutan ang lahat ng mga tanong bago magpasa. (Please answer all questions before submitting.)");
      return;
    }
    setQuizSubmitted(true);
  };

  // Reset interactive quiz state
  const handleResetQuiz = () => {
    setSelectedAnswers({});
    setQuizSubmitted(false);
  };

  // Calculate score
  const calculateScore = () => {
    let score = 0;
    currentQuiz.questions.forEach(q => {
      if (selectedAnswers[q.id] === q.correctAnswer) {
        score++;
      }
    });
    return score;
  };

  // Handle live question editing
  const handleEditQuestion = (index: number, updatedQuestion: QuizQuestion) => {
    const updatedQuestions = [...currentQuiz.questions];
    updatedQuestions[index] = updatedQuestion;
    const updatedQuiz = {
      ...currentQuiz,
      questions: updatedQuestions
    };
    
    // Update local list
    const updatedQuizzes = quizzes.map(q => 
      (q.title === currentQuiz.title && q.grade === currentQuiz.grade && q.subject === currentQuiz.subject) 
        ? updatedQuiz 
        : q
    );
    
    setQuizzes(updatedQuizzes);
    setCurrentQuiz(updatedQuiz);
  };

  // Copy formatted text of quiz
  const handleCopyText = () => {
    let text = `${lasSettings.schoolName.toUpperCase()}\n`;
    text += `${lasSettings.division.toUpperCase()}\n`;
    text += `${lasSettings.region.toUpperCase()}\n\n`;
    text += `${currentQuiz.title.toUpperCase()}\n`;
    text += `Paksa/Competency: ${currentQuiz.topic}\n`;
    text += `Kuwarter 1 - ${currentQuiz.week} (SY 2026-2027)\n\n`;
    text += `Pangalan: ____________________________________  Baitang at Pangkat: _____________\n`;
    text += `Petsa: _______________________________________  Guro: ${lasSettings.teacherName}\n\n`;
    text += `Panuto: Basahing mabuti ang bawat tanong at isulat ang titik ng tamang sagot.\n\n`;

    currentQuiz.questions.forEach((q, idx) => {
      text += `${idx + 1}. ${q.question}\n`;
      if (q.imagePrompt) {
        text += `   [IMAGE PROMPT: ${q.imagePrompt}]\n`;
      }
      q.options.forEach(opt => {
        text += `   ${opt}\n`;
      });
      text += `\n`;
    });

    text += `--------------------------------------------------\n`;
    text += `SUSI SA PAGWAWASTO (ANSWER KEY):\n\n`;
    currentQuiz.questions.forEach((q, idx) => {
      text += `${idx + 1}. Titik ${q.correctAnswer}\n`;
      text += `   Paliwanag: ${q.explanation}\n\n`;
    });

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Request Express server to generate a new quiz using Gemini AI
  const handleGenerateAIQuiz = async () => {
    setIsGenerating(true);
    setErrorMsg("");
    try {
      const response = await fetch("/api/quiz/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          grade: aiInputs.grade,
          subject: aiInputs.subject,
          quizType: aiInputs.quizType,
          week: aiInputs.week,
          topic: aiInputs.topic.trim() || undefined
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "May error sa pag-generate. Mangyaring subukan muli.");
      }

      const generatedQuiz: Quiz = await response.json();
      
      // Add generated quiz to state and set as current
      setQuizzes(prev => [generatedQuiz, ...prev]);
      setCurrentQuiz(generatedQuiz);
      setSelectedAnswers({});
      setQuizSubmitted(false);
      setActiveTab("interactive");
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Failed to generate quiz. Make sure GEMINI_API_KEY is configured.");
    } finally {
      setIsGenerating(false);
    }
  };

  // Helper lists for form builders
  const gradeLevels = ["Grade 4", "Grade 5"];
  const subjects = [
    "Science", 
    "Mathematics", 
    "English", 
    "Araling Panlipunan", 
    "Filipino", 
    "EPP"
  ];
  const assessmentTypes = ["Diagnostic", "Formative", "Summative"];
  const weeks = ["Week 1-2", "Week 3-4", "Week 5-6", "Week 7-8"];

  // Pre-configured suggestions to quick-fill topic box
  const matatagTopics = {
    "Grade 4": {
      "Science": "Grouping materials based on ability to absorb water, float, sink, and undergo decaying.",
      "Mathematics": "Whole numbers up to 1,000,000, place value, and rounding.",
      "Araling Panlipunan": "Lokasyon ng Pilipinas gamit ang relatibong lokasyon (Bisinal at Insular)."
    },
    "Grade 5": {
      "Science": "Classifying materials as useful or harmful based on their physical and chemical properties.",
      "Mathematics": "Divisibility rules for 2, 5, and 10 to find common factors.",
      "Araling Panlipunan": "Sinaunang kabihasnan ng Pilipinas at ang kultura ng mga unang Pilipino."
    }
  };

  const fillQuickTopic = (topicText: string) => {
    setAiInputs(prev => ({ ...prev, topic: topicText }));
  };

  return (
    <div className="min-h-screen bg-[#F3F4F6] font-sans text-slate-900 flex flex-col">
      {/* Header Banner - Hidden on print */}
      <header className="bg-white border-b-2 border-slate-300 py-6 px-4 sm:px-6 lg:px-8 no-print shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="bg-blue-600 text-white text-[10px] font-black px-2.5 py-0.5 rounded uppercase tracking-wider font-display shadow-sm">
                DepEd MATATAG
              </span>
              <span className="text-slate-500 text-xs font-bold tracking-wide">
                SY 2026-2027 • TERM 1 • {currentQuiz.week.toUpperCase()}
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight text-slate-800 font-display uppercase">
              {currentQuiz.subject}: {currentQuiz.quizType} ASSESSMENT
            </h1>
            <p className="text-sm text-slate-600 font-medium italic mt-0.5">
              Focus: {currentQuiz.topic}
            </p>
          </div>
          <div className="text-left md:text-right shrink-0">
            <div className="text-xs text-slate-400 font-mono tracking-widest uppercase">MASTER TEACHER CONSOLE v2.6</div>
            <div className="text-xl font-extrabold text-blue-700 font-display">JUNE 2026</div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col lg:flex-row gap-6">
        
        {/* Left Column: Navigation, Presets, and AI Generator - Hidden on print */}
        <section className="w-full lg:w-80 shrink-0 flex flex-col gap-6 no-print">
          
          {/* Preset Quizzes Selection */}
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
            <div className="flex items-center gap-2 mb-3">
              <BookOpen className="h-5 w-5 text-blue-600" />
              <h2 className="font-black text-slate-800 font-display">Select Preset MATATAG Quiz</h2>
            </div>
            <p className="text-xs text-slate-500 mb-4 font-medium">
              Pre-built diagnostics aligned with Term 1 competencies:
            </p>
            <div className="space-y-2.5">
              {quizzes.map((quiz, idx) => {
                const isActive = currentQuiz.title === quiz.title && currentQuiz.grade === quiz.grade && currentQuiz.subject === quiz.subject;
                return (
                  <button
                    key={idx}
                    onClick={() => handleSelectQuiz(quiz)}
                    className={`w-full text-left p-3.5 rounded-xl border text-xs transition duration-200 flex flex-col gap-1.5 ${
                      isActive 
                        ? "bg-blue-50/80 border-blue-500 ring-2 ring-blue-500/15 text-blue-950 font-semibold" 
                        : "bg-slate-50 border-slate-200 hover:bg-slate-100/75 hover:border-slate-300 text-slate-700"
                    }`}
                  >
                    <div className="flex justify-between items-center w-full">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        quiz.grade === "Grade 4" ? "bg-blue-100 text-blue-800" : "bg-purple-100 text-purple-800"
                      }`}>
                        {quiz.grade}
                      </span>
                      <span className="text-slate-400 font-normal">{quiz.week}</span>
                    </div>
                    <div className="font-bold line-clamp-1 text-slate-800">
                      {quiz.subject} - {quiz.quizType}
                    </div>
                    <div className="text-[10px] text-slate-500 line-clamp-2 leading-relaxed font-medium">
                      {quiz.topic}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* AI Generator Panel */}
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="h-5 w-5 text-amber-500" />
              <h2 className="font-black text-slate-800 font-display">Generate with Gemini AI</h2>
            </div>
            <p className="text-xs text-slate-500 mb-4 font-medium">
              Create a custom assessment matching any DepEd topic instantly.
            </p>

            <div className="space-y-3.5">
              {/* Grade Level */}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Grade Level
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {gradeLevels.map(lvl => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setAiInputs(prev => ({ ...prev, grade: lvl }))}
                      className={`py-1.5 px-3 rounded-lg border text-xs font-medium text-center transition ${
                        aiInputs.grade === lvl 
                          ? "bg-blue-600 border-blue-600 text-white" 
                          : "bg-slate-50 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              {/* Subject */}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Subject
                </label>
                <select
                  value={aiInputs.subject}
                  onChange={e => setAiInputs(prev => ({ ...prev, subject: e.target.value }))}
                  className="w-full text-xs rounded-lg border border-slate-200 p-2 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 font-medium"
                >
                  {subjects.map(sub => (
                    <option key={sub} value={sub}>{sub}</option>
                  ))}
                </select>
              </div>

              {/* Assessment Type & Period */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                    Quiz Type
                  </label>
                  <select
                    value={aiInputs.quizType}
                    onChange={e => setAiInputs(prev => ({ ...prev, quizType: e.target.value }))}
                    className="w-full text-xs rounded-lg border border-slate-200 p-2 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 font-medium"
                  >
                    {assessmentTypes.map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                    Period
                  </label>
                  <select
                    value={aiInputs.week}
                    onChange={e => setAiInputs(prev => ({ ...prev, week: e.target.value }))}
                    className="w-full text-xs rounded-lg border border-slate-200 p-2 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 font-medium"
                  >
                    {weeks.map(w => (
                      <option key={w} value={w}>{w}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Quick Prompt Suggester */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                    Topic / Competency
                  </label>
                  <span className="text-[10px] text-blue-600 font-bold">MATATAG Presets</span>
                </div>
                
                <textarea
                  value={aiInputs.topic}
                  onChange={e => setAiInputs(prev => ({ ...prev, topic: e.target.value }))}
                  placeholder="e.g., Properties of materials that absorb water or float..."
                  rows={2}
                  className="w-full text-xs rounded-lg border border-slate-200 p-2 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-slate-400 text-slate-800 font-medium"
                />

                {/* Micro Quick Suggestion Buttons */}
                <div className="mt-1.5 flex flex-wrap gap-1">
                  <span className="text-[9px] text-slate-400 self-center mr-1 font-semibold">Quick Topic:</span>
                  {Object.entries(matatagTopics[aiInputs.grade as keyof typeof matatagTopics] || {}).map(([sub, text]) => {
                    if (sub === aiInputs.subject || (aiInputs.subject !== "Science" && aiInputs.subject !== "Mathematics" && sub === "Araling Panlipunan")) {
                      return (
                        <button
                          key={sub}
                          type="button"
                          onClick={() => fillQuickTopic(text)}
                          className="text-[9px] bg-slate-100 hover:bg-blue-100 text-slate-600 hover:text-blue-950 px-2 py-0.5 rounded border border-slate-200 transition line-clamp-1 max-w-[150px] font-bold"
                          title={text}
                        >
                          {sub} Core
                        </button>
                      );
                    }
                    return null;
                  })}
                </div>
              </div>

              {/* Generate Button */}
              <button
                type="button"
                onClick={handleGenerateAIQuiz}
                disabled={isGenerating}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-sm transition duration-150 cursor-pointer"
              >
                {isGenerating ? (
                  <>
                    <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <span>Generating MATATAG Quiz...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 text-amber-300" />
                    <span>Generate Aligned Quiz</span>
                  </>
                )}
              </button>

              {/* Error Box */}
              {errorMsg && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs flex gap-2 items-start">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold">Generation Failed: </span>
                    {errorMsg}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Right Column: Quiz Workspace & Tabs */}
        <section className="flex-1 min-w-0 flex flex-col gap-5">
          
          {/* Navigation Tabs - Hidden on print */}
          <div className="bg-white p-2 rounded-2xl shadow-sm border border-slate-200 flex flex-wrap justify-between items-center gap-2 no-print">
            <div className="flex gap-1.5">
              <button
                onClick={() => setActiveTab("interactive")}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition ${
                  activeTab === "interactive"
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Eye className="h-4 w-4" />
                <span>Interactive Test Tray</span>
              </button>
              
              <button
                onClick={() => setActiveTab("print")}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition ${
                  activeTab === "print"
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Printer className="h-4 w-4" />
                <span>Printable Activity Sheet (LAS)</span>
              </button>
              
              <button
                onClick={() => setActiveTab("edit")}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition ${
                  activeTab === "edit"
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Edit className="h-4 w-4" />
                <span>Questions Editor</span>
              </button>
            </div>

            {/* Quick Summary Info */}
            <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400 font-mono pr-2">
              <span className="bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-full font-bold">
                {currentQuiz.grade}
              </span>
              <span>/</span>
              <span className="bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-full font-bold">
                {currentQuiz.subject}
              </span>
            </div>
          </div>

          {/* Core Content Box */}
          <div className={`flex-1 print:shadow-none print:p-0 print:border-none ${
            activeTab === "interactive" 
              ? "" // Freestanding cards floating on the #F3F4F6 background in Bento mode!
              : "bg-white p-5 sm:p-7 rounded-2xl shadow-sm border border-slate-200"
          }`}>
            
            {/* -------------------- TAB 1: INTERACTIVE TEST TAKER (LANDING DASHBOARD) -------------------- */}
            {activeTab === "interactive" && (
              <div className="flex flex-col gap-6">
                {/* Introduction Banner Card */}
                <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white p-6 sm:p-8 rounded-3xl shadow-md border border-blue-500 flex flex-col sm:flex-row items-center justify-between gap-6 relative overflow-hidden">
                  <div className="absolute right-0 top-0 w-64 h-64 bg-white/5 rounded-full blur-2xl pointer-events-none" />
                  <div className="absolute left-1/4 bottom-0 w-32 h-32 bg-blue-500/10 rounded-full blur-xl pointer-events-none" />
                  
                  <div className="space-y-4 max-w-xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="bg-white/10 text-white text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border border-white/20">
                        MATATAG SY 2026-2027
                      </span>
                      <span className="bg-blue-500 text-white text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full">
                        Term 1 Aligned
                      </span>
                    </div>
                    
                    <h2 className="text-2xl sm:text-3xl font-black font-display tracking-tight leading-tight uppercase">
                      {currentQuiz.title}
                    </h2>
                    
                    <p className="text-xs sm:text-sm text-blue-100 font-medium leading-relaxed">
                      This interactive, gamified formative assessment has been designed by our Master Teacher panel. Ready to evaluate learning progress and obtain rich analytical feedback?
                    </p>
                  </div>

                  <div className="shrink-0 z-10">
                    <button
                      onClick={() => setIsQuizModalOpen(true)}
                      className="group flex items-center gap-2.5 py-4 px-7 bg-white text-blue-800 hover:bg-slate-50 rounded-2xl text-xs font-black uppercase tracking-wider shadow-lg transition duration-200 cursor-pointer hover:scale-[1.03] active:scale-[0.98]"
                    >
                      <Play className="h-4.5 w-4.5 text-blue-600 fill-current group-hover:scale-110 transition duration-150" />
                      <span>{quizSubmitted ? "View Results / Retake" : "Take Interactive Quiz"}</span>
                    </button>
                  </div>
                </div>

                {/* Dashboard Bento Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  
                  {/* Left Column Bento: Current Quiz Profile */}
                  <div className="md:col-span-2 bg-white rounded-3xl p-6 shadow-sm border border-slate-200 flex flex-col justify-between gap-6">
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-blue-600">
                        <BookOpen className="h-5 w-5" />
                        <span className="text-[10px] font-black uppercase tracking-wider">Assessment Profile</span>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="text-xs text-slate-400 font-bold uppercase tracking-wider">Learning Competency Objective:</div>
                        <div className="text-sm font-semibold text-slate-700 bg-slate-50 p-4 rounded-2xl border border-slate-100 leading-relaxed">
                          {currentQuiz.topic}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 pt-2">
                        <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 text-center sm:text-left">
                          <div className="text-[9px] text-slate-400 font-black uppercase tracking-wider">Target Grade</div>
                          <div className="text-sm font-black text-slate-800">{currentQuiz.grade}</div>
                        </div>
                        <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 text-center sm:text-left">
                          <div className="text-[9px] text-slate-400 font-black uppercase tracking-wider">Subject Matter</div>
                          <div className="text-sm font-black text-slate-800">{currentQuiz.subject}</div>
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-slate-100 pt-4 flex flex-wrap items-center justify-between text-xs text-slate-400 font-mono gap-2">
                      <span>Standard Code: DEPED-MATATAG-{currentQuiz.subject.toUpperCase()}-{currentQuiz.grade.toUpperCase().replace(" ", "")}</span>
                      <span>5 Items (Multiple Choice)</span>
                    </div>
                  </div>

                  {/* Right Column Bento: Performance & Formative Stats */}
                  <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 flex flex-col justify-between gap-5">
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-purple-600">
                        <Trophy className="h-5 w-5" />
                        <span className="text-[10px] font-black uppercase tracking-wider">Assessment Statistics</span>
                      </div>

                      <div className="space-y-3">
                        <div className="flex justify-between items-center text-xs pb-2 border-b border-slate-100">
                          <span className="text-slate-400 font-bold">Total Items:</span>
                          <span className="font-mono font-black text-slate-700">5 Questions</span>
                        </div>
                        <div className="flex justify-between items-center text-xs pb-2 border-b border-slate-100">
                          <span className="text-slate-400 font-bold">Assessment Type:</span>
                          <span className="bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-black text-[10px] uppercase tracking-wider">
                            {currentQuiz.quizType}
                          </span>
                        </div>
                        <div className="flex justify-between items-center text-xs pb-2 border-b border-slate-100">
                          <span className="text-slate-400 font-bold">Estimated Time:</span>
                          <span className="font-mono text-slate-700 font-bold">10 Minutes</span>
                        </div>
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-slate-400 font-bold">Formative Guidance:</span>
                          <span className="text-emerald-600 font-black text-[11px]">Active (With Explanations)</span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-2">
                      <div className="text-[9px] text-slate-400 font-black uppercase tracking-wider">Your Latest Attempt:</div>
                      {quizSubmitted ? (
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-700">Last Score:</span>
                          <span className="text-sm font-black text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                            {calculateScore()} / 5
                          </span>
                        </div>
                      ) : (
                        <div className="text-xs font-bold text-slate-400 italic">Not taken yet in this session</div>
                      )}
                    </div>
                  </div>

                </div>

                {/* Additional tips / quick action links card */}
                <div className="bg-slate-100/80 p-5 rounded-2xl border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0">
                      <Sparkles className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <div className="text-xs font-black text-slate-800 uppercase tracking-wide">Customize or Re-generate first?</div>
                      <p className="text-[11px] text-slate-500 font-medium">Use the left settings panel to select presets or use Gemini to generate a custom MATATAG-aligned quiz.</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setActiveTab("edit")}
                      className="py-2 px-4 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold transition cursor-pointer"
                    >
                      Edit Questions
                    </button>
                    <button
                      onClick={() => {
                        setActiveTab("print");
                        setLasSettings(prev => ({ ...prev, showAnswerKey: true, showExplanations: true }));
                      }}
                      className="py-2 px-4 border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold transition cursor-pointer"
                    >
                      Print Worksheet
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* -------------------- TAB 2: PRINTABLE LEARNING ACTIVITY SHEET (LAS) -------------------- */}
            {activeTab === "print" && (
              <div className="flex flex-col gap-6">
                
                {/* Print Control Settings panel - Hidden on print */}
                <div className="bg-slate-50 border border-slate-200 p-5 rounded-2xl no-print flex flex-col gap-4">
                  <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
                    <Sliders className="h-4.5 w-4.5 text-blue-600" />
                    <h4 className="font-black text-slate-800 text-xs sm:text-sm font-display uppercase tracking-wider">
                      Learning Activity Sheet (LAS) Print Settings
                    </h4>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Header Customizations */}
                    <div className="space-y-2.5">
                      <div>
                        <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">Region Details</label>
                        <input 
                          type="text" 
                          value={lasSettings.region}
                          onChange={e => setLasSettings(prev => ({ ...prev, region: e.target.value }))}
                          className="w-full text-xs border border-slate-200 rounded-lg p-2 bg-white text-slate-800 font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">Division Details</label>
                        <input 
                          type="text" 
                          value={lasSettings.division}
                          onChange={e => setLasSettings(prev => ({ ...prev, division: e.target.value }))}
                          className="w-full text-xs border border-slate-200 rounded-lg p-2 bg-white text-slate-800 font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">School Name</label>
                        <input 
                          type="text" 
                          value={lasSettings.schoolName}
                          onChange={e => setLasSettings(prev => ({ ...prev, schoolName: e.target.value }))}
                          className="w-full text-xs border border-slate-200 rounded-lg p-2 bg-white text-slate-800 font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Teacher Details and Toggles */}
                    <div className="space-y-3.5">
                      <div>
                        <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">Teacher Name</label>
                        <input 
                          type="text" 
                          value={lasSettings.teacherName}
                          onChange={e => setLasSettings(prev => ({ ...prev, teacherName: e.target.value }))}
                          className="w-full text-xs border border-slate-200 rounded-lg p-2 bg-white text-slate-800 font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        />
                      </div>
                      
                      <div className="flex flex-col gap-2 bg-white p-3 rounded-xl border border-slate-200">
                        <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider">Sheet Layout Options</label>
                        <div className="flex flex-col gap-1.5 mt-1">
                          <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer font-medium">
                            <input 
                              type="checkbox" 
                              checked={lasSettings.showAnswerKey}
                              onChange={e => setLasSettings(prev => ({ ...prev, showAnswerKey: e.target.checked }))}
                              className="rounded text-blue-600 focus:ring-blue-500"
                            />
                            <span>Include Answer Key at bottom</span>
                          </label>
                          <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer font-medium">
                            <input 
                              type="checkbox" 
                              checked={lasSettings.showExplanations}
                              onChange={e => setLasSettings(prev => ({ ...prev, showExplanations: e.target.checked }))}
                              className="rounded text-blue-600 focus:ring-blue-500"
                            />
                            <span>Include Explanations in Answer Key</span>
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Print Action Buttons */}
                  <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-200">
                    <button
                      onClick={() => window.print()}
                      className="flex items-center gap-1.5 py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-sm transition duration-150 cursor-pointer"
                    >
                      <Printer className="h-4 w-4" />
                      <span>Print to Paper or PDF</span>
                    </button>
                    
                    <button
                      onClick={handleCopyText}
                      className="flex items-center gap-1.5 py-2 px-4 border border-slate-200 text-slate-700 hover:bg-slate-100 rounded-xl text-xs font-bold transition cursor-pointer"
                    >
                      {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                      <span>{copied ? "Kopyado na!" : "Copy formatted Quiz text"}</span>
                    </button>
                    <p className="text-[10px] text-slate-400 self-center ml-auto italic font-medium">
                      💡 Tip: Use 'Save to PDF' inside the print window to download.
                    </p>
                  </div>
                </div>

                {/* --- DEPED FORMATTED WORKSHEET CONTENT --- */}
                <div className="print-container border-2 border-slate-900 p-8 text-slate-950 bg-white font-serif max-w-[800px] mx-auto shadow-md">
                  
                  {/* DepEd Document Header */}
                  <div className="text-center border-b-2 border-slate-900 pb-4 mb-5">
                    <div className="text-[11px] uppercase tracking-wide">Republika ng Pilipinas</div>
                    <div className="text-[12px] font-bold uppercase tracking-wider">Kagawaran ng Edukasyon</div>
                    <div className="text-[11px] uppercase text-slate-700">{lasSettings.region}</div>
                    <div className="text-[11px] uppercase text-slate-700">{lasSettings.division}</div>
                    <div className="text-[13px] font-bold uppercase tracking-wide mt-1">{lasSettings.schoolName}</div>
                    <div className="text-[11px] text-slate-500">School Year 2026-2027 • Term 1</div>
                  </div>

                  {/* Title of Worksheet */}
                  <div className="text-center mb-6">
                    <h3 className="text-lg font-black uppercase font-sans tracking-wide">
                      {currentQuiz.quizType === "Formative" ? "FORMATIVE ASSESSMENT" : currentQuiz.quizType === "Summative" ? "SUMMATIVE TEST" : "DIAGNOSTIC TEST"} IN {currentQuiz.subject.toUpperCase()}
                    </h3>
                    <div className="text-xs font-sans mt-0.5 font-medium text-slate-700 uppercase">
                      BAITANG {currentQuiz.grade.includes("4") ? "4" : "5"} • {currentQuiz.week}
                    </div>
                    <div className="text-[11px] text-left mt-3 leading-relaxed border border-slate-300 p-2 font-sans bg-slate-50">
                      <span className="font-bold">Topic/Competency (MATATAG):</span> {currentQuiz.topic}
                    </div>
                  </div>

                  {/* Student Credentials Form block */}
                  <div className="grid grid-cols-2 gap-4 border-b border-slate-400 pb-4 mb-6 text-sm font-sans">
                    <div className="space-y-3">
                      <div>Pangalan (Name): ________________________________________</div>
                      <div>Baitang at Pangkat (Grade & Section): _____________________</div>
                    </div>
                    <div className="space-y-3 pl-4">
                      <div>Petsa (Date): _________________________</div>
                      <div>Guro (Teacher): <span className="underline font-semibold">{lasSettings.teacherName}</span></div>
                    </div>
                  </div>

                  {/* Worksheet Instructions */}
                  <div className="mb-6">
                    <p className="font-bold text-sm mb-1 font-sans">Panuto (Instructions):</p>
                    <p className="text-sm leading-relaxed italic">
                      Basahing mabuti ang bawat tanong. Piliin ang titik ng pinakatamang sagot at isulat ito sa patlang bago ang bilang (Read carefully and write the letter of the correct answer in the space provided).
                    </p>
                  </div>

                  {/* Worksheet Question Sheet */}
                  <div className="space-y-6">
                    {currentQuiz.questions.map((q, qIdx) => (
                      <div key={q.id} className="text-sm leading-relaxed">
                        
                        {/* Question Text with written space */}
                        <div className="flex items-start gap-1">
                          <span className="font-bold font-sans mr-2 shrink-0">______ {qIdx + 1}.</span>
                          <span className="font-semibold">{q.question}</span>
                        </div>

                        {/* Prints the descriptive visual details prompt as an auxiliary graphic hint box */}
                        {q.imagePrompt && (
                          <div className="my-3 border border-slate-300 p-3 bg-slate-50 text-[11px] rounded-md font-sans">
                            <div className="font-bold text-slate-800 uppercase tracking-wider text-[9px] mb-1">
                              [GRAPHIC REFERENCE / DIAGRAM DETAILS]
                            </div>
                            <div className="leading-relaxed font-mono">
                              {q.imagePrompt}
                            </div>
                          </div>
                        )}

                        {/* Options */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 pl-8 mt-2">
                          {q.options.map(option => (
                            <div key={option} className="flex items-start">
                              <span className="font-bold font-sans w-6 shrink-0">{option.charAt(0)}.</span>
                              <span>{option.substring(3)}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Separator / Answer Key Block */}
                  {lasSettings.showAnswerKey && (
                    <div className="mt-12 pt-6 border-t-2 border-dashed border-slate-400">
                      <div className="text-center font-bold text-sm uppercase tracking-wider mb-4 font-sans text-slate-700">
                        --- SUSI SA PAGWAWASTO (FOR TEACHER USE ONLY) ---
                      </div>
                      
                      <div className="grid grid-cols-1 gap-3.5 text-xs font-sans bg-slate-50 p-4 border border-slate-300 rounded-lg">
                        {currentQuiz.questions.map((q, idx) => (
                          <div key={q.id} className="leading-relaxed">
                            <span className="font-bold text-emerald-900">Tanong {idx + 1}: Tamang Sagot ay Titik {q.correctAnswer}</span>
                            {lasSettings.showExplanations && (
                              <p className="text-slate-600 mt-0.5 leading-relaxed pl-4 border-l-2 border-slate-300">
                                <span className="font-semibold">Teacher Explanation:</span> {q.explanation}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* School Seal Placeholder */}
                  <div className="mt-8 text-center text-[10px] text-slate-400 font-sans uppercase">
                    DepEd MATATAG Term 1 Diagnostic Engine • SY 2026-2027
                  </div>
                </div>

              </div>
            )}

            {/* -------------------- TAB 3: ASSESSMENT WRITER EDITOR -------------------- */}
            {activeTab === "edit" && (
              <div className="flex flex-col gap-6">
                
                {/* Editor Header Info */}
                <div className="border-b border-slate-200 pb-4">
                  <h3 className="text-lg font-black font-display text-slate-800 uppercase tracking-wide">
                    Live Question Editor Workspace
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5 font-medium">
                    Fine-tune learning indicators, translate words, or adapt local names below. Changes automatically propagate to the Interactive Test and Learning Activity Sheet (LAS) views!
                  </p>
                </div>

                {/* Edit Topic Box */}
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">
                    Quiz Competency / Topic Text
                  </label>
                  <input
                    type="text"
                    value={currentQuiz.topic}
                    onChange={e => setCurrentQuiz(prev => ({ ...prev, topic: e.target.value }))}
                    className="w-full text-xs font-semibold border border-slate-200 rounded-lg px-3 py-2 bg-white text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                {/* Question Editing Panel List */}
                <div className="space-y-6">
                  {currentQuiz.questions.map((q, qIdx) => {
                    return (
                      <div key={q.id} className="p-5 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                          <span className="bg-slate-800 text-white text-[10px] font-black uppercase tracking-wider font-display px-2.5 py-1 rounded">
                            Question {qIdx + 1} Editor
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">ID: {q.id}</span>
                        </div>

                        {/* Question Text Input */}
                        <div>
                          <label className="block text-xs font-bold text-slate-600 mb-1">
                            Question Statement
                          </label>
                          <textarea
                            value={q.question}
                            onChange={e => handleEditQuestion(qIdx, { ...q, question: e.target.value })}
                            rows={2}
                            className="w-full text-xs border border-slate-200 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 focus:outline-none text-slate-800 font-semibold"
                          />
                        </div>

                        {/* Graphic details prompt */}
                        <div>
                          <label className="block text-xs font-bold text-slate-600 mb-1 flex items-center gap-1">
                            <ImageIcon className="h-3.5 w-3.5 text-amber-500" />
                            <span>Descriptive Graphic / Photo Image Prompt (Optional)</span>
                          </label>
                          <input
                            type="text"
                            value={q.imagePrompt || ""}
                            onChange={e => handleEditQuestion(qIdx, { ...q, imagePrompt: e.target.value })}
                            placeholder="e.g. A clear, close-up photo of a glass of coconut oil next to a spoon..."
                            className="w-full text-xs border border-slate-200 rounded-lg p-2 font-mono text-[11px] focus:ring-2 focus:ring-blue-500 focus:outline-none placeholder-slate-400 text-slate-700"
                          />
                        </div>

                        {/* Options Input Section */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {q.options.map((opt, optIdx) => {
                            const letter = opt.charAt(0); // A, B, C, D
                            return (
                              <div key={optIdx} className="flex items-center gap-2">
                                <span className="text-xs font-black text-slate-400 w-4">{letter}.</span>
                                <input
                                  type="text"
                                  value={opt.substring(3)}
                                  onChange={e => {
                                    const updatedOptions = [...q.options];
                                    updatedOptions[optIdx] = `${letter}. ${e.target.value}`;
                                    handleEditQuestion(qIdx, { ...q, options: updatedOptions });
                                  }}
                                  className="flex-1 text-xs border border-slate-200 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 focus:outline-none text-slate-800 font-medium"
                                />
                              </div>
                            );
                          })}
                        </div>

                        {/* Correct Option Selector and Explanation */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                          {/* Correct Answer */}
                          <div className="md:col-span-1">
                            <label className="block text-xs font-bold text-slate-600 mb-1">
                              Correct Answer
                            </label>
                            <select
                              value={q.correctAnswer}
                              onChange={e => handleEditQuestion(qIdx, { ...q, correctAnswer: e.target.value })}
                              className="w-full text-xs border border-slate-200 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white font-bold text-slate-800"
                            >
                              <option value="A">A</option>
                              <option value="B">B</option>
                              <option value="C">C</option>
                              <option value="D">D</option>
                            </select>
                          </div>

                          {/* Teacher Explanation */}
                          <div className="md:col-span-2">
                            <label className="block text-xs font-bold text-slate-600 mb-1">
                              Master Teacher Explanation
                            </label>
                            <textarea
                              value={q.explanation}
                              onChange={e => handleEditQuestion(qIdx, { ...q, explanation: e.target.value })}
                              rows={2}
                              className="w-full text-xs border border-slate-200 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 focus:outline-none text-slate-800 font-medium"
                            />
                          </div>
                        </div>

                      </div>
                    );
                  })}
                </div>

                {/* Back to Interactive Test Taker button */}
                <div className="pt-4 border-t border-slate-200 flex justify-end">
                  <button
                    onClick={() => setActiveTab("interactive")}
                    className="flex items-center gap-1.5 py-2.5 px-5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-sm transition duration-150 cursor-pointer"
                  >
                    <Eye className="h-4 w-4" />
                    <span>View in Interactive Simulator</span>
                  </button>
                </div>

              </div>
            )}

          </div>
        </section>

      </main>

      {/* Footer - Hidden on print */}
      <footer className="bg-slate-900 text-slate-400 py-6 border-t border-slate-800 text-xs no-print">
        <div className="max-w-7xl mx-auto px-4 text-center space-y-2">
          <p>© SY 2026-2027 Philippines DepEd MATATAG Assessment Builder Applet.</p>
          <p className="text-[11px] text-slate-500">
            Current Date Context: June 2026. Aligned with Term 1 Week 1-8 syllabus guidelines for elementary school sciences & mathematics.
          </p>
        </div>
      </footer>

      {/* -------------------- INTERACTIVE POP-UP QUIZ MODAL -------------------- */}
      <AnimatePresence>
        {isQuizModalOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto no-print flex items-center justify-center p-4 sm:p-6 md:p-8">
            {/* Backdrop with elegant blur */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsQuizModalOpen(false)}
              className="fixed inset-0 bg-slate-900/70 backdrop-blur-md cursor-pointer"
            />
            
            {/* Modal Body */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 30 }}
              transition={{ type: "spring", duration: 0.45, bounce: 0.1 }}
              className="relative w-full max-w-5xl bg-slate-50 border border-slate-200 shadow-2xl rounded-3xl p-5 sm:p-7 flex flex-col gap-5 max-h-[90vh] overflow-y-auto outline-none z-10"
            >
              {/* Modal Sticky Header */}
              <div className="flex justify-between items-start border-b border-slate-200 pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1.5 text-xs">
                    <span className="bg-blue-100 text-blue-800 font-extrabold px-2.5 py-0.5 rounded-full">
                      {currentQuiz.grade}
                    </span>
                    <span className="bg-purple-100 text-purple-800 font-extrabold px-2.5 py-0.5 rounded-full">
                      {currentQuiz.subject}
                    </span>
                    <span className="bg-amber-100 text-amber-800 font-extrabold px-2.5 py-0.5 rounded-full">
                      {currentQuiz.quizType} Quiz
                    </span>
                    <span className="text-slate-400 font-mono ml-auto">
                      K-12 Week: {currentQuiz.week}
                    </span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-black font-display text-slate-800 uppercase tracking-tight">
                    {currentQuiz.title}
                  </h3>
                </div>
                <button
                  onClick={() => setIsQuizModalOpen(false)}
                  className="p-1.5 hover:bg-slate-200/70 rounded-full transition text-slate-400 hover:text-slate-600 cursor-pointer"
                  title="Close"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              {/* MATATAG Learning Objective Banner */}
              <div className="mt-1 flex items-start gap-2.5 text-xs text-slate-600 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                <Info className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-extrabold text-slate-700">MATATAG Learning Objective: </span>
                  {currentQuiz.topic}
                </div>
              </div>

              {/* Questions Grid - THE BENTO GRID! */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 my-2">
                {currentQuiz.questions.map((q, qIndex) => {
                  const selected = selectedAnswers[q.id];
                  const isCorrect = selected === q.correctAnswer;
                  
                  // Determine Bento Card style based on index % 5
                  let cardClass = "";
                  let isDarkCard = false;
                  let textClass = "";
                  let badgeClass = "";
                  
                  const itemPattern = qIndex % 5;
                  
                  if (itemPattern === 0) {
                    cardClass = "md:col-span-8 bg-white border border-slate-200 shadow-sm rounded-2xl p-5 sm:p-6 flex flex-col justify-between";
                    badgeClass = "bg-slate-800 text-white";
                    textClass = "text-slate-800";
                  } else if (itemPattern === 1) {
                    cardClass = "md:col-span-4 bg-blue-600 text-white shadow-sm rounded-2xl p-5 flex flex-col justify-between";
                    isDarkCard = true;
                    badgeClass = "bg-white/20 text-white";
                    textClass = "text-white";
                  } else if (itemPattern === 2) {
                    cardClass = "md:col-span-4 bg-white border border-slate-200 shadow-sm rounded-2xl p-5 flex flex-col justify-between";
                    badgeClass = "bg-slate-200 text-slate-700";
                    textClass = "text-slate-800";
                  } else if (itemPattern === 3) {
                    cardClass = "md:col-span-4 bg-slate-800 text-slate-100 shadow-sm rounded-2xl p-5 flex flex-col justify-between";
                    isDarkCard = true;
                    badgeClass = "bg-slate-700 text-slate-300";
                    textClass = "text-slate-100";
                  } else {
                    cardClass = "md:col-span-4 bg-white border border-slate-200 shadow-sm rounded-2xl p-5 flex flex-col justify-between";
                    badgeClass = "bg-slate-200 text-slate-700";
                    textClass = "text-slate-800";
                  }

                  return (
                    <div 
                      key={q.id} 
                      className={`${cardClass} transition-all duration-300 ${
                        quizSubmitted 
                          ? isCorrect 
                            ? "ring-2 ring-emerald-500/30 shadow-md shadow-emerald-50" 
                            : "ring-2 ring-rose-500/30 shadow-md shadow-rose-50"
                          : "hover:shadow-md"
                      }`}
                    >
                      <div>
                        {/* Question Card Top Bar */}
                        <div className="flex justify-between items-center mb-3">
                          <div className="flex items-center gap-2">
                            <span className={`w-7 h-7 rounded-full flex items-center justify-center font-black font-display text-sm ${badgeClass}`}>
                              {qIndex + 1}
                            </span>
                            <span className={`text-[10px] font-black uppercase tracking-wider ${isDarkCard ? "text-white/70" : "text-slate-400"}`}>
                              Question {qIndex + 1}
                            </span>
                          </div>
                          <span className={`text-[9px] font-black uppercase tracking-widest ${isDarkCard ? "text-white/50" : "text-slate-400"}`}>
                            {itemPattern === 0 || itemPattern === 1 ? "Priority Skill" : "Core Concept"}
                          </span>
                        </div>

                        {/* Question Text */}
                        <p className={`text-base font-bold leading-snug mb-4 ${textClass}`}>
                          {q.question}
                        </p>

                        {/* Image Prompt Box (Descriptive Graphic Placeholder) */}
                        {q.imagePrompt && (
                          <div className={`mb-4 rounded-xl p-3 border border-dashed text-xs ${
                            isDarkCard 
                              ? "bg-white/5 border-white/20 text-white/90" 
                              : "bg-amber-50 border-amber-200 text-amber-900"
                          }`}>
                            <div className="flex items-center gap-1 text-[10px] font-black uppercase tracking-wider mb-1">
                              <ImageIcon className="h-3.5 w-3.5" />
                              <span>Instructional Graphic Placeholder</span>
                            </div>
                            <p className={`font-mono text-[11px] leading-relaxed italic ${isDarkCard ? "text-white/80" : "text-amber-950"}`}>
                              [GRAPHIC: {q.imagePrompt}]
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Multiple Choice Options */}
                      <div className={`space-y-2 mt-2 ${itemPattern === 0 ? "grid grid-cols-1 sm:grid-cols-2 gap-2 space-y-0" : ""}`}>
                        {q.options.map(option => {
                          const letter = option.charAt(0); // A, B, C, or D
                          const isSelected = selected === letter;
                          const isCorrectOption = letter === q.correctAnswer;
                          
                          let optionStyle = "";
                          
                          if (isDarkCard) {
                            optionStyle = "bg-white/10 border-white/15 text-white hover:bg-white/25";
                            if (quizSubmitted) {
                              if (isCorrectOption) {
                                optionStyle = "bg-white text-blue-950 font-black border-white shadow-sm ring-2 ring-white/10";
                              } else if (isSelected && !isCorrectOption) {
                                optionStyle = "bg-rose-500 text-white font-bold border-rose-500 ring-2 ring-rose-500/10";
                              } else {
                                optionStyle = "bg-white/5 border-white/10 text-white/40 opacity-50";
                              }
                            } else {
                              if (isSelected) {
                                optionStyle = "bg-white text-blue-950 font-black border-white shadow-sm";
                              }
                            }
                          } else {
                            optionStyle = "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100";
                            if (quizSubmitted) {
                              if (isCorrectOption) {
                                optionStyle = "bg-emerald-100 border-emerald-400 text-emerald-950 font-black ring-2 ring-emerald-500/10";
                              } else if (isSelected && !isCorrectOption) {
                                optionStyle = "bg-rose-100 border-rose-400 text-rose-950 ring-2 ring-rose-500/10";
                              } else {
                                optionStyle = "bg-slate-50 border-slate-200 text-slate-400 opacity-60";
                              }
                            } else {
                              if (isSelected) {
                                optionStyle = "bg-blue-600 border-blue-600 text-white font-bold shadow-sm";
                              }
                            }
                          }

                          return (
                            <button
                              key={option}
                              type="button"
                              disabled={quizSubmitted}
                              onClick={() => handleSelectOption(q.id, letter)}
                              className={`w-full text-left p-3 rounded-xl border text-xs sm:text-xs tracking-tight transition duration-150 flex items-center gap-2.5 cursor-pointer disabled:cursor-default ${optionStyle}`}
                            >
                              <span className={`h-6 w-6 rounded-full flex items-center justify-center text-[11px] font-black shrink-0 ${
                                isSelected 
                                  ? quizSubmitted 
                                    ? "bg-slate-800/10" 
                                    : isDarkCard ? "bg-blue-600 text-white" : "bg-white/20 text-white"
                                  : isDarkCard ? "bg-white/10 text-white/80" : "bg-slate-200 text-slate-600"
                              }`}>
                                {letter}
                              </span>
                              <span className="flex-1 line-clamp-2 leading-tight">{option.substring(3)}</span>

                              {/* Feedback Icons in submission */}
                              {quizSubmitted && (
                                <>
                                  {isCorrectOption && (
                                    <CheckCircle2 className={`h-4.5 w-4.5 shrink-0 ${isDarkCard ? "text-blue-900" : "text-emerald-600"}`} />
                                  )}
                                  {isSelected && !isCorrectOption && (
                                    <XCircle className={`h-4.5 w-4.5 shrink-0 ${isDarkCard ? "text-white" : "text-rose-600"}`} />
                                  )}
                                </>
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {/* Explanation for Question - shown only on submit */}
                      {quizSubmitted && (
                        <div className={`mt-3.5 p-3 rounded-xl text-xs flex gap-2 items-start ${
                          isDarkCard 
                            ? "bg-white/10 text-white/90 border border-white/20" 
                            : isCorrect 
                              ? "bg-emerald-50 text-emerald-900 border border-emerald-100" 
                              : "bg-amber-50 text-amber-900 border border-amber-100"
                        }`}>
                          <Info className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                          <div className="space-y-0.5">
                            <span className="font-bold">
                              {isCorrect ? "Mahusay! (Correct!)" : "Suriing muli: (Explanation)"}
                            </span>
                            <p className="leading-normal text-[11px]">
                              {q.explanation}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Dynamic Real-Time Answer Key & Progress Tracker Footer Bar inside Bento Grid */}
                <div className="col-span-12 bg-slate-200/50 rounded-2xl flex flex-col sm:flex-row items-center p-4 px-6 justify-between border border-slate-300 gap-4">
                  <div className="flex flex-wrap items-center gap-4">
                    <span className="text-[11px] font-black text-slate-500 uppercase tracking-widest">
                      Official Answer Key / Progress Tracker
                    </span>
                    <div className="flex gap-3">
                      {currentQuiz.questions.map((q, idx) => {
                        const selected = selectedAnswers[q.id];
                        const hasAnswered = selected !== undefined;
                        const isCorrect = selected === q.correctAnswer;
                        
                        return (
                          <div key={q.id} className="flex items-center gap-1.5 bg-white/65 py-1 px-2.5 rounded-lg border border-slate-300/60 shadow-xs">
                            <span className="text-[10px] text-slate-400 font-bold">Q{idx + 1}:</span>
                            {quizSubmitted ? (
                              <span className={`font-black text-xs ${isCorrect ? "text-emerald-600" : "text-rose-600"}`}>
                                {q.correctAnswer} ({isCorrect ? "✓" : "✗"})
                              </span>
                            ) : (
                              <span className={`font-black text-xs ${hasAnswered ? "text-blue-600 font-bold" : "text-slate-400"}`}>
                                {hasAnswered ? selected : "—"}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className={`w-2.5 h-2.5 rounded-full ${quizSubmitted ? "bg-green-500 animate-pulse" : "bg-amber-400"}`}></div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">
                      {quizSubmitted ? "Validated for MATATAG Curriculum v2.0" : "In Progress Assessment"}
                    </span>
                  </div>
                </div>

              </div>

              {/* Score Summary and Submit Area */}
              <div className="border-t border-slate-200 pt-5 mt-3 flex flex-col items-center justify-center text-center gap-4">
                {!quizSubmitted ? (
                  <div className="w-full max-w-md bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex flex-col gap-3.5">
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">
                      May {Object.keys(selectedAnswers).length} out of {currentQuiz.questions.length} katanungan na nasagutan.
                    </p>
                    <button
                      onClick={handleSubmitQuiz}
                      className="w-full py-3.5 px-6 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-md transition duration-150 cursor-pointer"
                    >
                      Submit Assessment (Ipasa ang Quiz)
                    </button>
                  </div>
                ) : (
                  <div className="w-full max-w-lg bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col items-center gap-4">
                    {/* Interactive Score Medal */}
                    <div className="flex items-center gap-4">
                      <div className="h-16 w-16 rounded-full bg-blue-50 border-2 border-blue-400 flex items-center justify-center font-display text-2xl font-black text-blue-700 shadow-sm animate-bounce">
                        {calculateScore()}/5
                      </div>
                      <div className="text-left">
                        <h4 className="font-black text-slate-800 font-display text-base">
                          {calculateScore() === 5 && "Kahanga-hanga! Perfect Score! 🏆"}
                          {calculateScore() === 4 && "Napakahusay! Halos perpekto! 🌟"}
                          {calculateScore() === 3 && "Magaling! Mag-aral pa upang mas gumaling! 👍"}
                          {calculateScore() < 3 && "Ipagpatuloy ang pag-aaral! Kaya mo iyan! 💪"}
                        </h4>
                        <p className="text-xs text-slate-500 leading-relaxed font-medium">
                          Graded according to Philippine K-12 MATATAG Standards for SY 2026-2027.
                        </p>
                      </div>
                    </div>

                    <div className="w-full flex gap-2">
                      <button
                        onClick={handleResetQuiz}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 px-4 border border-slate-300 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-bold transition cursor-pointer"
                      >
                        <RotateCcw className="h-4 w-4" />
                        <span>Magsimula Muli (Reset)</span>
                      </button>
                      <button
                        onClick={() => {
                          setIsQuizModalOpen(false);
                          setActiveTab("print");
                          setLasSettings(prev => ({ ...prev, showAnswerKey: true, showExplanations: true }));
                        }}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow transition cursor-pointer"
                      >
                        <Printer className="h-4 w-4" />
                        <span>Worksheet Formatter</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
