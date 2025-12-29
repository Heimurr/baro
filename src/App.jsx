import React, { useState } from 'react';
import { Heart, Shield, Zap, Star, Sparkles, Swords, Wind, Eye, Moon, ShieldOff, Target, RefreshCw, Plus, Minus, Edit3, Save, ChevronDown, ChevronUp, Settings, Feather, User, Map, Award, Scroll, X, Clover, Anchor } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('profile');

  // SHARED STATE
  const [profBonus, setProfBonus] = useState(3);
  const [monkLevel, setMonkLevel] = useState(6);
  
  const [stats, setStats] = useState({
    str: { base: 13, item: 0, itemName: '' },
    dex: { base: 14, item: 0, itemName: '' },
    con: { base: 14, item: 0, itemName: '' },
    int: { base: 8, item: 0, itemName: '' },
    wis: { base: 15, item: 3, itemName: 'Amulet' },
    cha: { base: 12, item: 0, itemName: '' }
  });

  // PROFILE STATE
  const [characterImage, setCharacterImage] = useState(null);
  const [worldMapImage, setWorldMapImage] = useState(null);
  const [expandedFeat, setExpandedFeat] = useState(null);
  const [editingInfo, setEditingInfo] = useState(false);
  
  const [character, setCharacter] = useState({
    name: 'Baro',
    title: 'The Pirate',
    race: 'Human',
    class: 'Monk',
    subclass: 'Warrior of Shadow',
    level: 6,
    background: 'Sailor',
    alignment: 'Chaotic Neutral'
  });

  // COMBAT STATE
  const [totalHP, setTotalHP] = useState(52);
  const [currentHP, setCurrentHP] = useState(52);
  const [tempHP, setTempHP] = useState(0);
  const [damageInput, setDamageInput] = useState('');
  const [healInput, setHealInput] = useState('');
  const [maxFocus, setMaxFocus] = useState(6);
  const [focusPoints, setFocusPoints] = useState(6);
  const [luckyPoints, setLuckyPoints] = useState(3);
  const [heroicInspiration, setHeroicInspiration] = useState(2);
  const [reactionUsed, setReactionUsed] = useState(false);
  const [uncannyUsed, setUncannyUsed] = useState(false);
  const [editingStats, setEditingStats] = useState(false);
  const [showShadowArts, setShowShadowArts] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [editingWeapon, setEditingWeapon] = useState(null);
  
  const [weapons, setWeapons] = useState({
    unarmed: { name: 'Unarmed Strike', dice: '1d8', damageType: 'Bludgeoning/Force', useDex: true, bonus: 0 },
    weapon: { name: '', dice: '', damageType: '', useDex: true, bonus: 0 }
  });

  // CALCULATIONS
  const getTotal = (stat) => stats[stat].base + stats[stat].item;
  const getMod = (stat) => Math.floor((getTotal(stat) - 10) / 2);
  const getModStr = (stat) => { const m = getMod(stat); return m >= 0 ? `+${m}` : `${m}`; };
  const ac = 10 + getMod('dex') + getMod('wis');
  const attackBonus = profBonus + getMod('dex');
  const stunDC = 8 + profBonus + getMod('wis');
  const deflectAmount = `1d10+${getMod('dex')}+${monkLevel}`;
  const slowFallReduction = monkLevel * 5;

  // HANDLERS
  const applyDamage = () => {
    const dmg = parseInt(damageInput) || 0;
    if (dmg > 0) {
      if (tempHP > 0) {
        const rem = Math.max(0, dmg - tempHP);
        setTempHP(Math.max(0, tempHP - dmg));
        setCurrentHP(Math.max(0, currentHP - rem));
      } else {
        setCurrentHP(Math.max(0, currentHP - dmg));
      }
      setDamageInput('');
    }
  };

  const applyHeal = () => {
    const h = parseInt(healInput) || 0;
    if (h > 0) { setCurrentHP(Math.min(totalHP, currentHP + h)); setHealInput(''); }
  };

  const updateStat = (stat, field, value) => {
    setStats(prev => ({
      ...prev,
      [stat]: { ...prev[stat], [field]: field === 'itemName' ? value : (parseInt(value) || 0) }
    }));
  };

  const handleImageUpload = (e, type) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (type === 'character') setCharacterImage(reader.result);
        else setWorldMapImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // DATA
  const feats = [
    { id: 'tavern-brawler', name: 'Tavern Brawler', type: 'Origin Feat', Icon: Swords, color: 'rose',
      benefits: [
        { name: 'Enhanced Unarmed Strike', desc: '1d4 + STR Bludgeoning damage.' },
        { name: 'Damage Rerolls', desc: '1 gelirse tekrar at.' },
        { name: 'Improvised Weaponry', desc: 'Doğaçlama silah proficiency.' },
        { name: 'Push', desc: 'Hedefi 5 ft it (turda 1x).' }
      ]
    },
    { id: 'lucky', name: 'Lucky', type: 'Origin Feat', Icon: Clover, color: 'amber',
      benefits: [
        { name: 'Luck Points', desc: '3 LP, Long Rest ile yenilenir.' },
        { name: 'Advantage', desc: '1 LP = Advantage.' },
        { name: 'Disadvantage', desc: '1 LP = Düşmana Disadvantage.' }
      ]
    },
    { id: 'observant', name: 'Observant', type: 'General Feat', Icon: Eye, color: 'sky',
      benefits: [
        { name: 'Ability +1', desc: 'INT veya WIS +1.' },
        { name: 'Keen Observer', desc: 'Perception Expertise.' },
        { name: 'Quick Search', desc: 'Search = Bonus Action.' }
      ]
    }
  ];

  const proficiencies = {
    weapons: ['Simple Weapons', 'Martial (Light)'],
    tools: ["Cartographer's", "Navigator's"],
    savingThrows: ['Strength', 'Dexterity'],
    skills: ['Acrobatics', 'Stealth', 'Insight', 'Perception★', 'Sleight of Hand']
  };

  // COMPONENTS
  const TabButton = ({ id, label, Icon }) => (
    <button onClick={() => setActiveTab(id)}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${activeTab === id ? 'bg-amber-600/80 text-white' : 'bg-slate-800/50 text-slate-400 hover:bg-slate-700/50'}`}>
      <Icon size={18} />
      <span className="font-medium">{label}</span>
    </button>
  );

  const ResourceDots = ({ current, max, onChange, colorClass }) => (
    <div className="flex gap-1 flex-wrap">
      {[...Array(max)].map((_, i) => (
        <button key={i} onClick={() => onChange(i + 1 === current ? i : i + 1)}
          className={`w-5 h-5 rounded-full border-2 transition-all ${i < current ? `${colorClass} border-transparent` : 'bg-slate-700/50 border-slate-600'}`} />
      ))}
    </div>
  );

  const ActionCard = ({ title, cost, description, subtext, color, Icon, important }) => {
    const colorClasses = {
      attack: 'border-l-rose-400/70 bg-gradient-to-r from-rose-950/40 to-slate-800/60',
      bonus: 'border-l-violet-400/70 bg-gradient-to-r from-violet-950/40 to-slate-800/60',
      reaction: 'border-l-sky-400/70 bg-gradient-to-r from-sky-950/40 to-slate-800/60',
    };
    const typeColors = { attack: 'text-rose-300', bonus: 'text-violet-300', reaction: 'text-sky-300' };
    
    return (
      <div className={`rounded-lg border-l-4 ${colorClasses[color]} p-3 mb-2 ${important ? 'ring-1 ring-amber-500/50' : ''}`}>
        <div className="flex justify-between items-start mb-1">
          <div className="flex items-center gap-2">
            {Icon && <Icon size={15} className={typeColors[color]} />}
            <span className="font-semibold text-slate-100">{title}</span>
            {important && <span className="text-xs text-amber-400">★</span>}
          </div>
          {cost && (
            <span className={`text-xs px-2 py-0.5 rounded-full ${cost.includes('Ücretsiz') || cost.includes('Pasif') ? 'bg-emerald-900/60 text-emerald-300' : 'bg-violet-900/60 text-violet-300'}`}>
              {cost}
            </span>
          )}
        </div>
        <p className="text-sm text-slate-300">{description}</p>
        {subtext && <p className="text-xs text-slate-500 mt-1">{subtext}</p>}
      </div>
    );
  };

  const ImageUploadBox = ({ image, onUpload, onClear, label, Icon, aspectRatio = 'aspect-square' }) => (
    <div className={`relative ${aspectRatio} bg-slate-800/50 rounded-xl border border-slate-700 overflow-hidden group`}>
      {image ? (
        <>
          <img src={image} alt={label} className="w-full h-full object-cover" />
          <button onClick={onClear} className="absolute top-2 right-2 p-1.5 bg-slate-900/80 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-900/80">
            <X size={16} className="text-slate-300" />
          </button>
        </>
      ) : (
        <label className="absolute inset-0 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-700/30 transition-colors">
          <Icon size={32} className="text-slate-500 mb-2" />
          <span className="text-sm text-slate-400">{label}</span>
          <span className="text-xs text-slate-500 mt-1">Tıkla ve yükle</span>
          <input type="file" accept="image/*" onChange={onUpload} className="hidden" />
        </label>
      )}
    </div>
  );

  const FeatCard = ({ feat }) => {
    const isExpanded = expandedFeat === feat.id;
    const colors = { rose: 'border-rose-700/50', amber: 'border-amber-700/50', sky: 'border-sky-700/50' };
    const bgColors = { rose: 'from-rose-900/20', amber: 'from-amber-900/20', sky: 'from-sky-900/20' };
    const iconColors = { rose: 'text-rose-400', amber: 'text-amber-400', sky: 'text-sky-400' };
    return (
      <div className={`bg-gradient-to-br ${bgColors[feat.color]} to-slate-800/50 rounded-xl border ${colors[feat.color]} overflow-hidden`}>
        <button onClick={() => setExpandedFeat(isExpanded ? null : feat.id)} className="w-full p-3 flex items-center justify-between hover:bg-slate-700/20">
          <div className="flex items-center gap-3">
            <feat.Icon size={20} className={iconColors[feat.color]} />
            <div className="text-left">
              <h3 className="font-semibold text-slate-100 text-sm">{feat.name}</h3>
              <p className="text-xs text-slate-500">{feat.type}</p>
            </div>
          </div>
          {isExpanded ? <ChevronUp size={16} className="text-slate-400" /> : <ChevronDown size={16} className="text-slate-400" />}
        </button>
        {isExpanded && (
          <div className="px-3 pb-3 space-y-2">
            {feat.benefits.map((b, i) => (
              <div key={i} className="bg-slate-800/50 rounded-lg p-2">
                <h4 className="text-xs font-medium text-slate-200">{b.name}</h4>
                <p className="text-xs text-slate-400">{b.desc}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const WeaponCard = ({ weapon, type, onEdit }) => {
    if (!weapon.name && type === 'weapon') {
      return (
        <div onClick={() => onEdit(type)} className="bg-slate-800/50 border-2 border-dashed border-slate-600 rounded-lg p-4 text-center cursor-pointer hover:border-slate-500">
          <Plus size={24} className="mx-auto text-slate-500 mb-2" />
          <span className="text-slate-500 text-sm">Silah Ekle</span>
        </div>
      );
    }
    return (
      <div className="bg-gradient-to-r from-rose-900/30 to-slate-800/50 rounded-lg p-3 border border-rose-800/50">
        <div className="flex justify-between items-start mb-2">
          <span className="font-semibold text-slate-100">{weapon.name}</span>
          <button onClick={() => onEdit(type)} className="text-slate-400 hover:text-slate-200"><Edit3 size={14} /></button>
        </div>
        <div className="grid grid-cols-2 gap-2 text-center">
          <div className="bg-slate-800/60 rounded p-2">
            <div className="text-xs text-slate-400">Damage</div>
            <div className="text-lg font-bold text-rose-300">{weapon.dice}</div>
          </div>
          <div className="bg-slate-800/60 rounded p-2">
            <div className="text-xs text-slate-400">DEX</div>
            <div className="text-lg font-bold text-slate-100">+{attackBonus}</div>
          </div>
        </div>
        <div className="text-xs text-slate-500 mt-2 text-center">{weapon.damageType}</div>
      </div>
    );
  };

  const WeaponEditor = ({ weapon, onSave, onCancel }) => {
    const [form, setForm] = useState(weapon);
    return (
      <div className="bg-slate-700/50 rounded-lg p-3 space-y-2 border border-slate-600">
        <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Silah Adı" className="w-full bg-slate-800 border border-slate-600 rounded px-2 py-1 text-slate-100 text-sm" />
        <div className="grid grid-cols-2 gap-2">
          <input type="text" value={form.dice} onChange={(e) => setForm({ ...form, dice: e.target.value })} placeholder="Hasar" className="bg-slate-800 border border-slate-600 rounded px-2 py-1 text-slate-100 text-sm" />
          <input type="text" value={form.damageType} onChange={(e) => setForm({ ...form, damageType: e.target.value })} placeholder="Tip" className="bg-slate-800 border border-slate-600 rounded px-2 py-1 text-slate-100 text-sm" />
        </div>
        <div className="flex gap-2 justify-end">
          <button onClick={onCancel} className="px-3 py-1 bg-slate-600 rounded text-sm text-slate-200">İptal</button>
          <button onClick={() => onSave(form)} className="px-3 py-1 bg-emerald-700 rounded text-sm text-emerald-100">Kaydet</button>
        </div>
      </div>
    );
  };

  // PROFILE PAGE
  const ProfilePage = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-4 space-y-4">
          <ImageUploadBox image={characterImage} onUpload={(e) => handleImageUpload(e, 'character')} onClear={() => setCharacterImage(null)} label="Karakter Resmi" Icon={User} aspectRatio="aspect-[3/4]" />
          
          <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700">
            <div className="flex justify-between items-center mb-3">
              <h2 className="text-lg font-semibold text-amber-400/80">Künye</h2>
              <button onClick={() => setEditingInfo(!editingInfo)} className={`text-xs px-2 py-1 rounded ${editingInfo ? 'bg-emerald-700/60 text-emerald-200' : 'bg-slate-700 text-slate-300'}`}>
                {editingInfo ? 'Kaydet' : 'Düzenle'}
              </button>
            </div>
            {editingInfo ? (
              <div className="space-y-2">
                {[['name', 'İsim'], ['title', 'Lakap'], ['race', 'Irk'], ['class', 'Sınıf'], ['subclass', 'Alt Sınıf'], ['background', 'Background'], ['alignment', 'Alignment']].map(([key, label]) => (
                  <div key={key}>
                    <label className="text-xs text-slate-400">{label}</label>
                    <input type="text" value={character[key]} onChange={(e) => setCharacter({ ...character, [key]: e.target.value })} className="w-full bg-slate-700 border border-slate-600 rounded px-2 py-1 text-slate-100 text-sm" />
                  </div>
                ))}
                <div>
                  <label className="text-xs text-slate-400">Level</label>
                  <input type="number" value={character.level} onChange={(e) => setCharacter({ ...character, level: parseInt(e.target.value) || 1 })} className="w-full bg-slate-700 border border-slate-600 rounded px-2 py-1 text-slate-100 text-sm" />
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="text-center pb-3 border-b border-slate-700">
                  <h3 className="text-xl font-bold text-slate-100">{character.name}</h3>
                  <p className="text-sm text-slate-400 italic">"{character.title}"</p>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="bg-slate-700/30 rounded-lg p-2"><span className="text-xs text-slate-500 block">Irk</span><span className="text-slate-200">{character.race}</span></div>
                  <div className="bg-slate-700/30 rounded-lg p-2"><span className="text-xs text-slate-500 block">Level</span><span className="text-slate-200">{character.level}</span></div>
                  <div className="bg-slate-700/30 rounded-lg p-2 col-span-2">
                    <span className="text-xs text-slate-500 block">Sınıf</span>
                    <span className="text-slate-200">{character.class}</span>
                    <span className="text-violet-400/80 text-xs ml-2">({character.subclass})</span>
                  </div>
                  <div className="bg-slate-700/30 rounded-lg p-2"><span className="text-xs text-slate-500 block">Background</span><span className="text-slate-200">{character.background}</span></div>
                  <div className="bg-slate-700/30 rounded-lg p-2"><span className="text-xs text-slate-500 block">Alignment</span><span className="text-slate-200">{character.alignment}</span></div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="md:col-span-4 space-y-4">
          <div className="bg-gradient-to-br from-orange-900/20 to-slate-800/50 rounded-xl p-4 border border-orange-700/30">
            <div className="flex items-center gap-2 mb-3">
              <User size={18} className="text-orange-400" />
              <h2 className="text-lg font-semibold text-orange-400/80">Human</h2>
            </div>
            <div className="space-y-2 text-sm">
              {[['Resourceful', 'Heroic Inspiration: Long Rest\'te 1 kazan.'], ['Skillful', '1 ekstra skill proficiency.'], ['Versatile', '1 ekstra Origin Feat.']].map(([n, d]) => (
                <div key={n} className="bg-slate-800/50 rounded-lg p-3">
                  <h4 className="text-slate-200 font-medium mb-1">{n}</h4>
                  <p className="text-xs text-slate-400">{d}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center gap-2 mb-3">
              <Anchor size={18} className="text-slate-400" />
              <h2 className="text-lg font-semibold text-slate-300">Sailor Background</h2>
            </div>
            <div className="bg-slate-700/30 rounded-lg p-3">
              <h4 className="text-slate-200 font-medium mb-1">Ship's Passage</h4>
              <p className="text-xs text-slate-400">Sen ve partyin için ücretsiz gemi yolculuğu.</p>
            </div>
          </div>

          <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700">
            <div className="flex items-center gap-2 mb-3">
              <Shield size={18} className="text-emerald-400" />
              <h2 className="text-lg font-semibold text-emerald-400/80">Proficiencies</h2>
            </div>
            <div className="space-y-2">
              <div><h4 className="text-xs text-slate-500 uppercase mb-1">Silahlar</h4><div className="flex flex-wrap gap-1">{proficiencies.weapons.map((p, i) => <span key={i} className="text-xs bg-rose-900/30 text-rose-300/80 px-2 py-0.5 rounded">{p}</span>)}</div></div>
              <div><h4 className="text-xs text-slate-500 uppercase mb-1">Aletler</h4><div className="flex flex-wrap gap-1">{proficiencies.tools.map((p, i) => <span key={i} className="text-xs bg-amber-900/30 text-amber-300/80 px-2 py-0.5 rounded">{p}</span>)}</div></div>
              <div><h4 className="text-xs text-slate-500 uppercase mb-1">Saves</h4><div className="flex flex-wrap gap-1">{proficiencies.savingThrows.map((p, i) => <span key={i} className="text-xs bg-violet-900/30 text-violet-300/80 px-2 py-0.5 rounded">{p}</span>)}</div></div>
              <div><h4 className="text-xs text-slate-500 uppercase mb-1">Skills</h4><div className="flex flex-wrap gap-1">{proficiencies.skills.map((p, i) => <span key={i} className={`text-xs px-2 py-0.5 rounded ${p.includes('★') ? 'bg-yellow-900/30 text-yellow-300/80' : 'bg-sky-900/30 text-sky-300/80'}`}>{p}</span>)}</div></div>
            </div>
          </div>
        </div>

        <div className="md:col-span-4 space-y-4">
          <div className="flex items-center gap-2 mb-3">
            <Award size={18} className="text-amber-400" />
            <h2 className="text-lg font-semibold text-amber-400/80">Feats</h2>
          </div>
          <div className="space-y-2">
            {feats.map(feat => <FeatCard key={feat.id} feat={feat} />)}
          </div>
        </div>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-3">
          <Map size={18} className="text-emerald-400" />
          <h2 className="text-lg font-semibold text-emerald-400/80">Dünya Haritası</h2>
        </div>
        <ImageUploadBox image={worldMapImage} onUpload={(e) => handleImageUpload(e, 'worldmap')} onClear={() => setWorldMapImage(null)} label="Dünya Haritası" Icon={Map} aspectRatio="aspect-[21/9]" />
      </div>
    </div>
  );

  // COMBAT PAGE
  const CombatPage = () => (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button onClick={() => setShowSettings(!showSettings)} className={`p-2 rounded-lg ${showSettings ? 'bg-amber-700/50' : 'bg-slate-700/50 hover:bg-slate-600/50'}`}>
          <Settings size={18} className="text-slate-300" />
        </button>
      </div>

      {showSettings && (
        <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700">
          <h3 className="text-amber-400/80 font-semibold mb-3">Ayarlar</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[['Total HP', totalHP, setTotalHP], ['Max Focus', maxFocus, setMaxFocus], ['Monk Level', monkLevel, setMonkLevel], ['Prof Bonus', profBonus, setProfBonus]].map(([label, val, setter]) => (
              <div key={label}>
                <label className="text-xs text-slate-400 block mb-1">{label}</label>
                <input type="number" value={val} onChange={(e) => setter(Math.max(1, parseInt(e.target.value) || 1))} className="w-full bg-slate-700 border border-slate-600 rounded px-2 py-1 text-slate-100 text-center" />
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-12 gap-3">
        <div className="col-span-12 md:col-span-5 bg-gradient-to-br from-rose-900/30 to-slate-800/50 rounded-xl p-3 border border-rose-800/30">
          <div className="flex items-center justify-between mb-2">
            <Heart className="text-rose-400/80" size={20} />
            <div className="flex items-center gap-1">
              <span className="text-2xl font-bold text-slate-100">{currentHP}</span>
              <span className="text-slate-400">/{totalHP}</span>
              {tempHP > 0 && <span className="text-cyan-400/80 text-sm">(+{tempHP})</span>}
            </div>
          </div>
          <div className="w-full h-2 bg-slate-700/50 rounded-full overflow-hidden mb-2">
            <div className="h-full bg-gradient-to-r from-rose-600/80 to-rose-400/80 transition-all" style={{ width: `${(currentHP / totalHP) * 100}%` }} />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="flex gap-1">
              <input type="number" value={damageInput} onChange={(e) => setDamageInput(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && applyDamage()} placeholder="Hasar" className="w-full bg-slate-700/50 border border-slate-600 rounded px-2 py-1 text-slate-100 text-center text-sm" />
              <button onClick={applyDamage} className="bg-rose-700/60 hover:bg-rose-600/60 px-2 rounded"><Minus size={14} /></button>
            </div>
            <div className="flex gap-1">
              <input type="number" value={healInput} onChange={(e) => setHealInput(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && applyHeal()} placeholder="Heal" className="w-full bg-slate-700/50 border border-slate-600 rounded px-2 py-1 text-slate-100 text-center text-sm" />
              <button onClick={applyHeal} className="bg-emerald-700/60 hover:bg-emerald-600/60 px-2 rounded"><Plus size={14} /></button>
            </div>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-xs text-cyan-400/70">Temp HP:</span>
            <input type="number" value={tempHP} onChange={(e) => setTempHP(Math.max(0, parseInt(e.target.value) || 0))} className="w-14 bg-slate-700/50 border border-slate-600 rounded px-2 py-1 text-slate-100 text-center text-xs" />
          </div>
        </div>

        <div className="col-span-4 md:col-span-2 bg-gradient-to-br from-sky-900/30 to-slate-800/50 rounded-xl p-3 border border-sky-800/30 flex flex-col items-center justify-center">
          <Shield className="text-sky-400/80 mb-1" size={24} />
          <span className="text-3xl font-bold text-slate-100">{ac}</span>
          <span className="text-xs text-sky-300/70">AC</span>
        </div>

        <div className="col-span-8 md:col-span-5 bg-slate-800/50 rounded-xl p-3 border border-amber-800/30">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2"><Zap size={15} className="text-violet-400/80" /><span className="text-sm text-slate-300">Focus</span></div>
              <ResourceDots current={focusPoints} max={maxFocus} onChange={setFocusPoints} colorClass="bg-violet-500/70" />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2"><Star size={15} className="text-amber-400/80" /><span className="text-sm text-slate-300">Lucky</span></div>
              <ResourceDots current={luckyPoints} max={3} onChange={setLuckyPoints} colorClass="bg-amber-500/70" />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2"><Sparkles size={15} className="text-orange-400/80" /><span className="text-sm text-slate-300">Heroic</span></div>
              <ResourceDots current={heroicInspiration} max={2} onChange={setHeroicInspiration} colorClass="bg-orange-500/70" />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2"><ShieldOff size={15} className="text-sky-400/80" /><span className="text-sm text-slate-300">Reaction</span></div>
              <button onClick={() => setReactionUsed(!reactionUsed)} className={`w-5 h-5 rounded-full border-2 ${!reactionUsed ? 'bg-sky-500/70 border-transparent' : 'bg-slate-700/50 border-slate-600'}`} />
            </div>
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-sm font-semibold text-rose-300/80 mb-2 flex items-center gap-2"><Swords size={15} /> SİLAHLAR</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {editingWeapon === 'unarmed' ? <WeaponEditor weapon={weapons.unarmed} onSave={(w) => { setWeapons({ ...weapons, unarmed: w }); setEditingWeapon(null); }} onCancel={() => setEditingWeapon(null)} /> : <WeaponCard weapon={weapons.unarmed} type="unarmed" onEdit={setEditingWeapon} />}
          {editingWeapon === 'weapon' ? <WeaponEditor weapon={weapons.weapon} onSave={(w) => { setWeapons({ ...weapons, weapon: w }); setEditingWeapon(null); }} onCancel={() => setEditingWeapon(null)} /> : <WeaponCard weapon={weapons.weapon} type="weapon" onEdit={setEditingWeapon} />}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <h2 className="text-sm font-semibold text-rose-300/80 mb-2 flex items-center gap-1"><Target size={15} /> ACTION</h2>
          <ActionCard title="Attack (Extra)" color="attack" Icon={Swords} important description="2 kez saldır." />
          <ActionCard title="Stunning Strike" color="attack" Icon={Zap} cost="1 Focus" description={`CON DC ${stunDC}. Fail=Stunned`} />
          <ActionCard title="Empowered Strikes" color="attack" Icon={Sparkles} cost="Pasif" description="Force damage." />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-violet-300/80 mb-2 flex items-center gap-1"><Zap size={15} /> BONUS ACTION</h2>
          <ActionCard title="Flurry of Blows" color="bonus" Icon={Swords} cost="1 Focus" important description="2 ekstra strike." />
          <ActionCard title="Martial Arts" color="bonus" Icon={Swords} cost="Ücretsiz" description="1 strike." />
          <ActionCard title="Shadow Step" color="bonus" Icon={Moon} cost="Ücretsiz" important description="60ft teleport + Adv." />
          <ActionCard title="Patient Defense" color="bonus" Icon={Shield} cost="Ücretsiz/1FP" description="Disengage/+Dodge" />
          <ActionCard title="Step of the Wind" color="bonus" Icon={Wind} cost="Ücretsiz/1FP" description="Dash/+Disengage" />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-sky-300/80 mb-2 flex items-center gap-1"><ShieldOff size={15} /> REACTION</h2>
          <ActionCard title="Deflect Attacks" color="reaction" Icon={ShieldOff} cost="Ücretsiz/1FP" important description={`${deflectAmount} azalt.`} subtext="0=geri yönlendir" />
          <ActionCard title="Slow Fall" color="reaction" Icon={Feather} cost="Ücretsiz" description={`${slowFallReduction} düşme hasarı azalt.`} />
          <ActionCard title="Opportunity Attack" color="reaction" Icon={Swords} cost="Ücretsiz" description="1 melee." />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className={`bg-gradient-to-r from-emerald-900/30 to-slate-800/50 rounded-lg p-3 border ${uncannyUsed ? 'border-slate-700 opacity-50' : 'border-emerald-700/50'}`}>
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <RefreshCw size={16} className="text-emerald-400/80" />
              <span className="font-semibold text-slate-100">Uncanny Metabolism</span>
            </div>
            <button onClick={() => setUncannyUsed(!uncannyUsed)} className={`text-xs px-2 py-1 rounded ${uncannyUsed ? 'bg-slate-600 text-slate-400' : 'bg-emerald-700/60 text-emerald-200'}`}>
              {uncannyUsed ? 'Kullanıldı' : 'Kullan'}
            </button>
          </div>
          <p className="text-xs text-slate-400 mt-1">Initiative: Tüm Focus + 1d8+{monkLevel} HP</p>
        </div>
        <button onClick={() => setShowShadowArts(!showShadowArts)} className="bg-gradient-to-r from-violet-900/30 to-slate-800/50 rounded-lg p-3 flex justify-between items-center border border-violet-700/50">
          <div className="flex items-center gap-2">
            <Eye size={16} className="text-violet-400/80" />
            <span className="font-semibold text-slate-100">Shadow Arts</span>
            <span className="text-xs bg-violet-900/60 text-violet-300 px-2 py-0.5 rounded-full">1 FP</span>
          </div>
          {showShadowArts ? <ChevronUp size={16} className="text-slate-400" /> : <ChevronDown size={16} className="text-slate-400" />}
        </button>
      </div>

      {showShadowArts && (
        <div className="grid grid-cols-3 gap-2">
          {[['Darkness', 'Karanlık, içini gör'], ['Darkvision', '60 ft görüş'], ['Shadowy Figments', 'Minor Illusion']].map(([n, d]) => (
            <div key={n} className="bg-slate-800/50 rounded-lg p-3 text-center border border-violet-700/30">
              <span className="text-violet-300/90 font-medium">{n}</span>
              <p className="text-xs text-slate-400 mt-1">{d}</p>
            </div>
          ))}
        </div>
      )}

      <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm text-slate-400">STATS</span>
          <button onClick={() => setEditingStats(!editingStats)} className={`p-1 rounded ${editingStats ? 'bg-emerald-700/60' : 'bg-slate-700/50'}`}>
            {editingStats ? <Save size={14} className="text-emerald-300" /> : <Edit3 size={14} className="text-slate-400" />}
          </button>
        </div>
        {editingStats ? (
          <div className="space-y-2">
            {Object.entries(stats).map(([key, val]) => (
              <div key={key} className="grid grid-cols-12 gap-2 items-center">
                <span className="col-span-2 text-xs text-amber-400/80 uppercase">{key}</span>
                <input type="number" value={val.base} onChange={(e) => updateStat(key, 'base', e.target.value)} className="col-span-2 bg-slate-700 border border-slate-600 rounded px-2 py-1 text-slate-100 text-center text-sm" />
                <input type="number" value={val.item} onChange={(e) => updateStat(key, 'item', e.target.value)} className="col-span-2 bg-slate-700 border border-slate-600 rounded px-2 py-1 text-slate-100 text-center text-sm" />
                <input type="text" value={val.itemName} onChange={(e) => updateStat(key, 'itemName', e.target.value)} className="col-span-4 bg-slate-700 border border-slate-600 rounded px-2 py-1 text-slate-100 text-sm" placeholder="Item" />
                <span className="col-span-2 text-center text-amber-400/80 font-semibold">{getTotal(key)} ({getModStr(key)})</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex justify-between items-center">
            <div className="grid grid-cols-6 gap-4 flex-1">
              {Object.entries(stats).map(([key, val]) => (
                <div key={key} className="text-center">
                  <div className="text-xs text-slate-500 uppercase">{key}</div>
                  <div className="text-lg font-bold text-amber-400/80">{getModStr(key)}</div>
                  <div className="text-xs text-slate-500">{getTotal(key)}</div>
                  {val.item > 0 && <div className="text-xs text-violet-400/70">{val.base}+{val.item}</div>}
                </div>
              ))}
            </div>
            <div className="border-l border-slate-700 pl-4 ml-4 text-center">
              <div className="text-xs text-slate-500">STUN DC</div>
              <div className="text-lg font-bold text-rose-400/80">{stunDC}</div>
            </div>
          </div>
        )}
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-slate-800/95 border-t border-slate-700 p-3 backdrop-blur-sm">
        <div className="flex justify-center gap-2 md:gap-3 flex-wrap">
          <button onClick={() => setFocusPoints(Math.max(0, focusPoints - 1))} disabled={focusPoints === 0} className="bg-violet-700/60 hover:bg-violet-600/60 disabled:bg-slate-700 disabled:opacity-50 px-3 md:px-4 py-2 rounded-lg text-sm font-medium text-violet-100">-1 Focus</button>
          <button onClick={() => setLuckyPoints(Math.max(0, luckyPoints - 1))} disabled={luckyPoints === 0} className="bg-amber-700/60 hover:bg-amber-600/60 disabled:bg-slate-700 disabled:opacity-50 px-3 md:px-4 py-2 rounded-lg text-sm font-medium text-amber-100">-1 Lucky</button>
          <button onClick={() => setHeroicInspiration(Math.max(0, heroicInspiration - 1))} disabled={heroicInspiration === 0} className="bg-orange-700/60 hover:bg-orange-600/60 disabled:bg-slate-700 disabled:opacity-50 px-3 md:px-4 py-2 rounded-lg text-sm font-medium text-orange-100">-1 Heroic</button>
          <button onClick={() => { setFocusPoints(maxFocus); setLuckyPoints(3); setHeroicInspiration(2); setCurrentHP(totalHP); setTempHP(0); setReactionUsed(false); setUncannyUsed(false); }} className="bg-emerald-700/60 hover:bg-emerald-600/60 px-3 md:px-4 py-2 rounded-lg text-sm font-medium text-emerald-100">🌙 Rest</button>
        </div>
      </div>
    </div>
  );

  // MAIN RENDER
  return (
    <div className="min-h-screen bg-slate-900 text-slate-100">
      <div className="sticky top-0 z-10 bg-slate-900/95 backdrop-blur-sm border-b border-slate-700 p-3">
        <div className="flex items-center justify-between max-w-6xl mx-auto">
          <h1 className="text-xl font-bold text-amber-400/90">🏴‍☠️ Baro</h1>
          <div className="flex gap-2">
            <TabButton id="profile" label="Profile" Icon={User} />
            <TabButton id="combat" label="Combat" Icon={Swords} />
          </div>
        </div>
      </div>
      <div className="p-4 pb-24 max-w-6xl mx-auto">
        {activeTab === 'profile' && <ProfilePage />}
        {activeTab === 'combat' && <CombatPage />}
      </div>
    </div>
  );
}
