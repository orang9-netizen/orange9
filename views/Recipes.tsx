
import React, { useState, useEffect } from 'react';
import { generateRecipe } from '../geminiService';
import { 
  SparklesIcon, 
  ClockIcon, 
  FireIcon, 
  BeakerIcon, 
  LinkIcon, 
  AcademicCapIcon,
  HeartIcon,
  BoltIcon,
  SunIcon,
  BookmarkIcon,
  TrashIcon
} from '@heroicons/react/24/outline';
import { Recipe } from '../types';

const AI_KITCHEN_GOALS = [
  { id: 'muscle', label: 'Muscle Recovery', icon: BoltIcon, color: 'text-blue-600', bg: 'bg-blue-50' },
  { id: 'focus', label: 'Cognitive Focus', icon: AcademicCapIcon, color: 'text-indigo-600', bg: 'bg-indigo-50' },
  { id: 'energy', label: 'Steady Energy', icon: SunIcon, color: 'text-amber-600', bg: 'bg-amber-50' },
  { id: 'longevity', label: 'Low Inflammation', icon: HeartIcon, color: 'text-rose-600', bg: 'bg-rose-50' },
];

const Recipes: React.FC = () => {
  const [ingredients, setIngredients] = useState('');
  const [restrictions, setRestrictions] = useState('');
  const [selectedGoal, setSelectedGoal] = useState('energy');
  const [isGenerating, setIsGenerating] = useState(false);
  const [recipeResult, setRecipeResult] = useState<{recipe: Recipe, sources: any[]} | null>(null);
  const [savedRecipes, setSavedRecipes] = useState<Recipe[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('orang9_saved_recipes');
    if (saved) setSavedRecipes(JSON.parse(saved));
  }, []);

  const handleGenerate = async () => {
    if (!ingredients.trim()) return;
    setIsGenerating(true);
    setRecipeResult(null);
    try {
      // Pass the goal context into the prompt via the restrictions field
      const goalText = AI_KITCHEN_GOALS.find(g => g.id === selectedGoal)?.label;
      const combinedContext = `${restrictions}. Metabolic Goal: ${goalText}.`;
      const res = await generateRecipe(ingredients, combinedContext, 500);
      setRecipeResult(res);
    } catch (err) {
      console.error(err);
      alert("Metabolic Culinary Engine failed. Check link and try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const saveRecipe = () => {
    if (!recipeResult) return;
    const updated = [recipeResult.recipe, ...savedRecipes];
    setSavedRecipes(updated);
    localStorage.setItem('orang9_saved_recipes', JSON.stringify(updated));
  };

  const deleteSaved = (idx: number) => {
    const updated = savedRecipes.filter((_, i) => i !== idx);
    setSavedRecipes(updated);
    localStorage.setItem('orang9_saved_recipes', JSON.stringify(updated));
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1">
          <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">AI Kitchen</h2>
          <p className="text-slate-500">Advanced metabolic recipe engineering lab.</p>
        </div>
        <div className="flex gap-2">
           {AI_KITCHEN_GOALS.map((goal) => (
             <button 
               key={goal.id}
               onClick={() => setSelectedGoal(goal.id)}
               className={`p-3 rounded-2xl transition-all border ${selectedGoal === goal.id ? `ring-2 ring-offset-2 ring-blue-500 ${goal.bg} border-transparent` : 'bg-white border-slate-100'}`}
               title={goal.label}
             >
               <goal.icon className={`w-5 h-5 ${selectedGoal === goal.id ? goal.color : 'text-slate-300'}`} />
             </button>
           ))}
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Lab Controls */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-[40px] p-8 border border-slate-100 shadow-sm space-y-6">
            <div className="space-y-4">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Inbound Ingredients</label>
              <textarea 
                className="w-full bg-slate-50 border-none rounded-3xl p-6 text-sm font-medium focus:ring-4 focus:ring-blue-100 h-40 resize-none placeholder:text-slate-200"
                placeholder="List what you have (e.g., Salmon, Kale, Quinoa, Avocado...)"
                value={ingredients}
                onChange={(e) => setIngredients(e.target.value)}
              />
            </div>
            
            <div className="space-y-4">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Biological Constraints</label>
              <input 
                type="text"
                className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm font-bold focus:ring-4 focus:ring-blue-100 placeholder:text-slate-200"
                placeholder="Allergies or Diet (e.g., Nut-free, Keto)"
                value={restrictions}
                onChange={(e) => setRestrictions(e.target.value)}
              />
            </div>

            <button 
              onClick={handleGenerate}
              disabled={isGenerating || !ingredients}
              className="w-full bg-blue-600 text-white py-5 rounded-[28px] font-black text-sm hover:bg-blue-700 disabled:opacity-50 transition-all flex items-center justify-center space-x-3 shadow-xl shadow-blue-100"
            >
              {isGenerating ? (
                <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
              ) : (
                <><SparklesIcon className="w-5 h-5" /> <span>Synthesize Recipe</span></>
              )}
            </button>
          </div>

          {/* Saved Recipes Vault */}
          <div className="bg-slate-900 rounded-[40px] p-8 text-white space-y-6">
             <div className="flex justify-between items-center">
                <h4 className="text-sm font-black uppercase tracking-widest text-slate-400">Recipe Vault</h4>
                <BookmarkIcon className="w-4 h-4 text-blue-400" />
             </div>
             
             <div className="space-y-3 max-h-64 overflow-y-auto custom-scrollbar pr-2">
                {savedRecipes.length > 0 ? savedRecipes.map((r, i) => (
                  <div key={i} className="group flex justify-between items-center p-4 bg-white/5 rounded-2xl hover:bg-white/10 transition-all border border-transparent hover:border-white/10 cursor-pointer" onClick={() => setRecipeResult({recipe: r, sources: []})}>
                     <div>
                        <p className="text-xs font-black truncate max-w-[120px]">{r.name}</p>
                        <p className="text-[9px] font-bold text-slate-500 uppercase">{r.calories} KCAL</p>
                     </div>
                     <button onClick={(e) => { e.stopPropagation(); deleteSaved(i); }} className="opacity-0 group-hover:opacity-100 p-2 hover:text-rose-400 transition-all">
                        <TrashIcon className="w-4 h-4" />
                     </button>
                  </div>
                )) : (
                  <div className="py-10 text-center opacity-20 italic text-xs">No saved formulas.</div>
                )}
             </div>
          </div>
        </div>

        {/* Display Area */}
        <div className="lg:col-span-8 min-h-[500px]">
          {isGenerating ? (
            <div className="h-full bg-white rounded-[40px] flex flex-col items-center justify-center border border-slate-100 animate-pulse p-12 text-center">
              <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mb-6">
                <BeakerIcon className="w-10 h-10 text-blue-500 animate-bounce" />
              </div>
              <h3 className="text-2xl font-black text-slate-800">Calculating Bio-Availability...</h3>
              <p className="text-slate-400 max-w-sm mt-2">Optimizing macronutrient ratios for your selected metabolic goal.</p>
            </div>
          ) : recipeResult ? (
            <div className="bg-white rounded-[40px] p-8 md:p-12 border border-slate-100 shadow-xl animate-in zoom-in-95 duration-500">
              <div className="flex flex-col md:flex-row justify-between items-start gap-6 mb-10">
                <div className="space-y-2">
                  <div className="inline-flex items-center px-3 py-1 bg-emerald-100 text-emerald-700 text-[9px] font-black uppercase tracking-widest rounded-full">
                    Neural Composition Ready
                  </div>
                  <h3 className="text-4xl font-black text-slate-900 leading-tight">{recipeResult.recipe.name}</h3>
                </div>
                <div className="flex gap-4">
                   <div className="text-right">
                      <p className="text-3xl font-black text-blue-600">{recipeResult.recipe.calories}</p>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">KCAL</p>
                   </div>
                   <button 
                     onClick={saveRecipe}
                     className="bg-slate-50 p-4 rounded-3xl hover:bg-blue-50 hover:text-blue-600 transition-all border border-slate-100"
                   >
                     <BookmarkIcon className="w-6 h-6" />
                   </button>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-10 border-y border-slate-50 py-8">
                 <MacroStat label="Protein" value={`${recipeResult.recipe.protein}g`} color="text-rose-600" />
                 <MacroStat label="Carbs" value={`${recipeResult.recipe.carbs}g`} color="text-amber-600" />
                 <MacroStat label="Fat" value={`${recipeResult.recipe.fat}g`} color="text-emerald-600" />
                 <MacroStat label="Prep Time" value={recipeResult.recipe.prepTime} color="text-slate-900" icon={<ClockIcon className="w-4 h-4" />} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
                <div className="md:col-span-5 space-y-6">
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-50 pb-2">Molecular Elements</h4>
                  <ul className="space-y-4">
                    {recipeResult.recipe.ingredients.map((ing, i) => (
                      <li key={i} className="flex items-center gap-3 text-sm font-bold text-slate-700">
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                        {ing}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="md:col-span-7 space-y-6">
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-50 pb-2">Synthesization Protocol</h4>
                  <ol className="space-y-6">
                    {recipeResult.recipe.instructions.map((step, i) => (
                      <li key={i} className="flex gap-4">
                        <span className="shrink-0 w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-black text-xs">{i + 1}</span>
                        <p className="text-sm text-slate-600 leading-relaxed font-medium">{step}</p>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              {recipeResult.sources.length > 0 && (
                <div className="mt-12 pt-8 border-t border-slate-50">
                  <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-4">Scientific Context Sources:</p>
                  <div className="flex flex-wrap gap-2">
                    {recipeResult.sources.map((source, i) => (
                      source.web && (
                        <a key={i} href={source.web.uri} target="_blank" rel="noopener noreferrer" className="text-[10px] font-bold bg-slate-50 text-slate-500 border border-slate-100 px-4 py-2 rounded-full hover:bg-blue-50 hover:text-blue-600 transition-all flex items-center gap-2">
                          <LinkIcon className="w-3 h-3" />
                          {source.web.title?.substring(0, 35)}...
                        </a>
                      )
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="h-full bg-slate-100/50 rounded-[40px] border-4 border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-300 gap-4 p-12 text-center">
              <SparklesIcon className="w-20 h-20 opacity-10" />
              <div className="space-y-2">
                <p className="font-black text-xl text-slate-400">Waiting for Lab Data</p>
                <p className="text-sm max-w-xs font-medium">Input your inventory to generate metabolic fuel tailored to your biological needs.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const MacroStat = ({ label, value, color, icon }: any) => (
  <div className="text-center">
     <div className="flex items-center justify-center gap-2 mb-1">
        {icon}
        <span className={`text-2xl font-black ${color}`}>{value}</span>
     </div>
     <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{label}</span>
  </div>
);

export default Recipes;
