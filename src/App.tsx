import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Bold, Copy, Check, Layers } from 'lucide-react';

// --- Constants & Maps ---
const stdUpper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const stdLower = "abcdefghijklmnopqrstuvwxyz";
const stdDigits = "0123456789";

function generateMap(upper: string | null = null, lower: string | null = null, digits: string | null = null, extra?: Record<string, string>) {
  const map: Record<string, string> = {};
  if (upper) {
    const uArr = Array.from(upper);
    for (let i = 0; i < 26; i++) map[stdUpper[i]] = uArr[i];
  }
  if (lower) {
    const lArr = Array.from(lower);
    for (let i = 0; i < 26; i++) map[stdLower[i]] = lArr[i];
  }
  if (digits) {
    const dArr = Array.from(digits);
    for (let i = 0; i < 10; i++) map[stdDigits[i]] = dArr[i];
  }
  if (extra) {
    for (let key in extra) map[key] = extra[key];
  }
  return map;
}

const maps: Record<string, Record<string, string>> = {
  small: {
    'a': 'ᵃ', 'b': 'ᵇ', 'c': 'ᶜ', 'd': 'ᵈ', 'e': 'ᵉ', 'f': 'ᶠ', 'g': 'ᵍ', 'h': 'ʰ', 'i': 'ᶦ', 'j': 'ʲ', 'k': 'ᵏ', 'l': 'ˡ', 'm': 'ᵐ',
    'n': 'ⁿ', 'o': 'ᵒ', 'p': 'ᵖ', 'q': 'ᵠ', 'r': 'ʳ', 's': 'ˢ', 't': 'ᵗ', 'u': 'ᵘ', 'v': 'ᵛ', 'w': 'ʷ', 'x': 'ˣ', 'y': 'ʸ', 'z': 'ᶻ',
    'A': 'ᴬ', 'B': 'ᴮ', 'C': 'ᶜ', 'D': 'ᴰ', 'E': 'ᴱ', 'F': 'ᶠ', 'G': 'ᴳ', 'H': 'ᴴ', 'I': 'ᴵ', 'J': 'ᴶ', 'K': 'ᴷ', 'L': 'ᴸ', 'M': 'ᴹ',
    'N': 'ᴺ', 'O': 'ᴼ', 'P': 'ᴾ', 'Q': 'ǫ', 'R': 'ᴿ', 'S': 'ˢ', 'T': 'ᵀ', 'U': 'ᵁ', 'V': 'ⱽ', 'W': 'ᵂ', 'X': 'ˣ', 'Y': 'ʸ', 'Z': 'ᶻ',
    '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉',
    '+': '⁺', '-': '⁻', '=': '⁼', '(': '⁽', ')': '⁾'
  },
  sans: generateMap("𝗔𝗕𝗖𝗗𝗘𝗙𝗚𝗛𝗜𝗝𝗞𝗟𝗠𝗡𝗢𝗣𝗤𝗥𝗦𝗧𝗨𝗩𝗪𝗫𝗬𝗭", "𝗮𝗯𝗰𝗱𝗲𝗳𝗴𝗵𝗶𝗷𝗸𝗹𝗺𝗻𝗼𝗽𝗾𝗿𝘀𝘁𝘂𝘃𝘄𝘅𝘆𝘇", "𝟬𝟭𝟮𝟯𝟰𝟱𝟲𝟳𝟴𝟵", { '+': '➕', '-': '➖', '/': '➗', '*': '✖', '!': '❗', '?': '❓' }),
  mono: generateMap("𝙰𝙱𝙲𝙳𝙴𝙵𝙶𝙷𝙸𝙹𝙺𝙻𝙼𝙽𝙾𝙿𝚀𝚁𝚂𝚃𝚄𝚅𝚆𝚇𝚈𝚉", "𝚊𝚋𝚌𝚍𝚎𝚏𝚐𝚑𝚒𝚓𝚔𝚕𝚖𝚗𝚘𝚙𝚚𝚛𝚜𝚝𝚞𝚟𝚠𝚡𝚢𝚣", "𝟶𝟷𝟸𝟹𝟺𝟻𝟼𝟽𝟾𝟿"),
  script: generateMap("𝒜𝐵𝒞𝒟𝐸𝐹𝒢𝐻𝐼𝒥𝒦𝐿𝑀𝒩𝒪𝒫𝒬𝑅𝒮𝒯𝒰𝒱𝒲𝒳𝒴𝒵", "𝒶𝒷𝒸𝒹𝑒𝒻𝑔𝒽𝒾𝒿𝓀𝓁𝓂𝓃𝑜𝓅𝓆𝓇𝓈𝓉𝓊𝓋𝓌𝓍𝓎𝓏"),
  bscript: generateMap("𝓐𝓑𝓒𝓓𝓔𝓕𝓖𝓗𝓘𝓙𝓚𝓛𝓜𝓝𝓞𝓟𝓠𝓡𝓢𝓣𝓤𝓥𝓦𝓧𝓨𝓩", "𝓪𝓫𝓬𝓭𝓮𝓯𝓰𝓱𝓲𝓳𝓴𝓵𝓶𝓷𝓸𝓹𝓺𝓻𝓼𝓽𝓾𝓿𝔀𝔁𝔂𝓏"),
  fraktur: generateMap("𝔄𝔅ℭ𝔇𝔈𝔉𝔊ℌℑ𝔍𝔎𝔏𝔐𝔑𝔒𝔓𝔔ℜ𝔖𝔗𝔘𝔙𝔚𝔛𝔜ℨ", "𝔞𝔟𝔠𝔡𝔢𝔣𝔤𝔥𝔦𝔧𝔨𝔩𝔪𝔫𝔬𝔭𝔮𝔯𝔰𝔱𝔲𝔳𝔴𝔵𝔶𝔷"),
  bfraktur: generateMap("𝕬𝕭𝕮𝕯𝕰𝕱𝕲𝕳𝕴𝕵𝕶𝕷𝕸𝕹𝕺𝕻𝕼𝕽𝕾𝕿𝖀𝖁𝖂𝖃𝖄𝖅", "𝖆𝖇𝖈𝖉𝖊𝖋𝖌𝖍𝖎𝖏𝖐𝖑𝖒𝖓𝖔𝖕𝖖𝖗𝖘𝖙𝖚𝖛𝖜𝖝𝖞𝖟"),
  squared: generateMap("🄰🄱🄲🄳🄴🄵🄶🄷🄸🄹🄺🄻🄼🄽🄾🄿🅀🅁🅂🅃🅄🅅🅆🅇🅈🅉", "🄰🄱🄲🄳🄴🄵🄶🄷🄸🄹🄺🄻🄼🄽🄾🄿🅀🅁🅂🅃🅄🅅🅆🅇🅈🅉", "➓➊➋➌➍➎➏➐➑➒", { '[': '⟎', ']': '⟏', '(': '⟎', ')': '⟏', '*': '⊠', '.': '⊡', '+': '⊞', '-': '⊟' }),
  circled: generateMap("ⒶⒷⒸⒹⒺⒻⒼⒽⒾⒿⓀⓁⓂⓃⓄⓅⓆⓇⓈⓉⓊⓋⓌⓍⓎⓏ", "ⓐⓑⓒⓓⓔⓕⓖⓗⓘⓙⓚⓛⓜⓝⓞⓟⓠⓡⓢⓣⓤⓥⓦⓧⓨⓩ", "⓪①②③④⑤⑥⑦⑧⑨", { '+': '⊕', '-': '⊖', '*': '⊗', '/': '⊘', '.': '⊙', '=': '⊜' }),
  double: generateMap("𝔸𝔹ℂ𝔻𝔼𝔽𝔾ℍ𝕀𝕁𝕂𝕃𝕄ℕ𝕆ℙℚℝ𝕊𝕋𝕌𝕍𝕎𝕏𝕐ℤ", "𝕒𝕓𝕔𝕕𝕖𝕗𝕘𝕙𝕚𝕛𝕜𝕝𝕞𝕟𝕠𝕡𝕢𝕣𝕤𝕥𝕦𝕧𝕨𝕩𝕪𝕫", "𝟘𝟙𝟚𝟛𝟜𝟝𝟞𝟟𝟠𝟡")
};

const reverseMap: Record<string, string> = {};
for (const mode in maps) {
  for (const [standard, custom] of Object.entries(maps[mode])) {
    if (!reverseMap[custom]) reverseMap[custom] = standard;
  }
}

interface StyleOption {
  id: string;
  name: string;
  ex: string;
  isGroup?: boolean;
  subOptions?: StyleOption[];
}

const styleOptions: StyleOption[] = [
  { id: 'small', name: 'Small Text', ex: 'ᴬᴮᶜ / ᵃᵇᶜ' },
  { id: 'sans', name: 'Sans-Serif Bold', ex: '𝗔𝗕𝗖 / 𝗮𝗯𝗰' },
  {
    id: 'zalgo', name: 'Zalgo Text', ex: 'C̴a̴n̴ / c̸̛̖a̶͉͝n̵̈́ͅ', isGroup: true,
    subOptions: [
      { id: 'zalgo1', name: 'Level 1 (Tildes)', ex: 'C̴a̴n̴ / c̴a̴n̴' },
      { id: 'zalgo2', name: 'Level 2 (Moderate)', ex: 'C̸̛̖a̶͉͝ / c̸̛̖a̶͉͝' },
      { id: 'zalgo3', name: 'Level 3 (Swarm)', ex: 'C̴̸̖̿a̴̶͉̿ / c̴̸̖̿a̴̶͉̿' }
    ]
  },
  { id: 'script', name: 'Script (Bold Aware)', ex: '𝒜𝐵𝒞 / 𝒶𝒷𝒸' },
  { id: 'fraktur', name: 'Fraktur (Bold Aware)', ex: '𝔄𝔅ℭ / 𝔞𝔟𝔠' },
  { id: 'squared', name: 'Squared Letters', ex: '🄰🄱🄲 (Caps)' },
  { id: 'circled', name: 'Circled', ex: 'ⒶⒷⒸ / ⓐⓑⓒ' },
  { id: 'double', name: 'Double-Struck', ex: '𝔸𝔹ℂ / 𝕒𝕓𝕔' },
  { id: 'mono', name: 'Monospace', ex: '𝙰𝙱𝙲 / 𝚊𝚋𝚌' }
];

// --- Helper Functions ---
const zalgoAbove = ['\u030D', '\u030E', '\u0304', '\u0305', '\u033F', '\u0311', '\u0306', '\u0310', '\u0352', '\u0351', '\u0302', '\u030F', '\u0300', '\u0312', '\u0313', '\u0314', '\u0301', '\u030B', '\u030C', '\u0303', '\u0308', '\u030A', '\u0350', '\u0342', '\u0343', '\u0344', '\u034A', '\u034B', '\u034C', '\u033D', '\u0357', '\u035D', '\u035E', '\u035F', '\u0360', '\u0361', '\u0346'];
const zalgoMiddle = ['\u0315', '\u031B', '\u0340', '\u0341', '\u0358', '\u0321', '\u0322', '\u0327', '\u0328', '\u0334', '\u0335', '\u0336', '\u034F', '\u035C', '\u035D', '\u035E', '\u035F', '\u0360', '\u0362', '\u0338', '\u0337'];
const zalgoBelow = ['\u0316', '\u0317', '\u0318', '\u0319', '\u031C', '\u031D', '\u031E', '\u031F', '\u0320', '\u0324', '\u0325', '\u0326', '\u0329', '\u032A', '\u032B', '\u032C', '\u032D', '\u032E', '\u032F', '\u0330', '\u0331', '\u0332', '\u0333', '\u0339', '\u033A', '\u033B', '\u033C', '\u0345', '\u034D', '\u034E', '\u0353', '\u0354', '\u0355', '\u0356', '\u0359', '\u035A'];
const allZalgo = [...zalgoAbove, ...zalgoMiddle, ...zalgoBelow];

function applyZalgo(char: string, level: number, index: number, seedOffset: number) {
  if (!/\S/.test(char) || /^\p{M}$/u.test(char)) return char;

  let seed = char.charCodeAt(0) + (index * 137) + (seedOffset * 997);
  let random = () => {
    let x = Math.sin(seed++) * 10000;
    return x - Math.floor(x);
  };
  let pick = (arr: string[]) => arr[Math.floor(random() * arr.length)];

  let result = char;

  let min = 0, max = 0;
  if (level === 1) { min = 1; max = 3; }
  else if (level === 2) { min = 4; max = 9; }
  else if (level === 3) { min = 10; max = 25; }

  let count = min + Math.floor(random() * (max - min + 1));
  for (let i = 0; i < count; i++) {
    result += pick(allZalgo);
  }

  return result;
}

// --- Main Component ---
export default function App() {
  const [activeMode, setActiveMode] = useState('small');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [openSubmenu, setOpenSubmenu] = useState<string | null>(null);
  const [isBoldActive, setIsBoldActive] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [zalgoSeed, setZalgoSeed] = useState(0);
  
  const inputRef = useRef<HTMLDivElement>(null);
  const outputRef = useRef<HTMLDivElement>(null);
  const isSyncing = useRef(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const getActiveOption = useCallback(() => {
    for (const opt of styleOptions) {
      if (opt.id === activeMode) return opt;
      if (opt.subOptions) {
        const sub = opt.subOptions.find(s => s.id === activeMode);
        if (sub) return sub;
      }
    }
    return styleOptions[0];
  }, [activeMode]);

  const processNode = useCallback((node: Node, isReverse: boolean, parentIsBold: boolean = false): Node => {
    if (node.nodeType === Node.TEXT_NODE) {
      let result = '';
      let text = node.textContent || '';

      if (isReverse) {
        text = text.replace(/[\u0300-\u036F\u1AB0-\u1AFF\u1DC0-\u1DFF\u20D0-\u20FF\uFE20-\uFE2F]/g, '');
      }

      let chars = Array.from(text);
      let index = 0;

      for (let char of chars) {
        if (isReverse) {
          result += reverseMap[char] || char;
        } else {
          let mapToUse = maps[activeMode] || {};

          if (activeMode === 'script') {
            mapToUse = parentIsBold ? maps.bscript : maps.script;
          } else if (activeMode === 'fraktur') {
            mapToUse = parentIsBold ? maps.bfraktur : maps.fraktur;
          }

          let mappedChar = mapToUse[char] || char;

          if (activeMode.startsWith('zalgo')) {
            let level = parseInt(activeMode.replace('zalgo', ''));
            mappedChar = applyZalgo(mappedChar, level, index, zalgoSeed);
          }

          result += mappedChar;
        }
        index++;
      }
      return document.createTextNode(result);
    }
    else if (node.nodeType === Node.ELEMENT_NODE) {
      const element = node as HTMLElement;
      let clone = element.cloneNode(false) as HTMLElement;
      let isBold = parentIsBold;

      const tag = element.tagName.toLowerCase();
      if (tag === 'b' || tag === 'strong' || element.style.fontWeight === 'bold') {
        isBold = true;
      }

      for (let child of Array.from(node.childNodes)) {
        clone.appendChild(processNode(child, isReverse, isBold));
      }
      return clone;
    }
    return node.cloneNode(false);
  }, [activeMode, zalgoSeed]);

  const syncToOutput = useCallback(() => {
    if (isSyncing.current || !inputRef.current || !outputRef.current) return;
    isSyncing.current = true;
    outputRef.current.innerHTML = '';
    for (let child of Array.from(inputRef.current.childNodes)) {
      outputRef.current.appendChild(processNode(child, false, false));
    }
    isSyncing.current = false;
  }, [processNode]);

  const syncToInput = useCallback(() => {
    if (isSyncing.current || !inputRef.current || !outputRef.current) return;
    isSyncing.current = true;
    inputRef.current.innerHTML = '';
    for (let child of Array.from(outputRef.current.childNodes)) {
      inputRef.current.appendChild(processNode(child, true, false));
    }
    isSyncing.current = false;
  }, [processNode]);

  useEffect(() => {
    syncToOutput();
  }, [activeMode, zalgoSeed, syncToOutput]);

  const handleBold = () => {
    const selection = window.getSelection();
    const activeBox = (document.activeElement === outputRef.current) ? outputRef.current : inputRef.current;

    if (!activeBox) return;

    if (selection && selection.isCollapsed) {
      const range = document.createRange();
      range.selectNodeContents(activeBox);
      selection.removeAllRanges();
      selection.addRange(range);
    }

    document.execCommand('bold', false);
    if (selection) selection.removeAllRanges();

    setIsBoldActive(document.queryCommandState('bold'));

    if (activeBox === inputRef.current) {
      syncToOutput();
    } else {
      syncToInput();
      syncToOutput();
    }
  };

  const handleStackZalgo = () => {
    if (!outputRef.current || !inputRef.current) return;
    setZalgoSeed(prev => prev + 1);
    
    // Ensure styles are copied securely (only innerText wouldn't preserve boldness!)
    inputRef.current.innerHTML = outputRef.current.innerHTML;
    // Call sync on next frame after React updates state
    setTimeout(() => {
      syncToOutput();
    }, 0);
  };

  const handleCopy = async () => {
    if (!outputRef.current) return;
    const textToCopy = outputRef.current.innerText;
    if (!textToCopy.trim()) return;

    try {
      await navigator.clipboard.writeText(textToCopy);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const handleSelectionChange = useCallback(() => {
    if (document.activeElement === inputRef.current || document.activeElement === outputRef.current) {
      setIsBoldActive(document.queryCommandState('bold'));
    }
  }, []);

  useEffect(() => {
    document.addEventListener('selectionchange', handleSelectionChange);
    document.addEventListener('click', (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
        setOpenSubmenu(null);
      }
    });
    return () => {
      document.removeEventListener('selectionchange', handleSelectionChange);
    };
  }, [handleSelectionChange]);

  const activeOption = getActiveOption();

  return (
      <div className="converter-card">
        <div className="header">
          <h1>Text Style Generator</h1>
          <p className="subtitle">Convert your text into amazing custom styles</p>
        </div>

        {/* Custom Dropdown */}
        <div className="input-group">
          <label>Choose Style</label>
          <div 
            className={`custom-select-wrapper ${isDropdownOpen ? 'open' : ''}`} 
            ref={dropdownRef}
          >
            <div 
              className="custom-select-display" 
              onClick={() => {
                const toggled = !isDropdownOpen;
                setIsDropdownOpen(toggled);
                if (!toggled) setOpenSubmenu(null);
              }}
            >
              <span className="opt-name">{activeOption.name}</span>
              <span className="opt-example">{activeOption.ex}</span>
            </div>
            <div className="custom-select-options">
              {styleOptions.map((opt) => (
                opt.isGroup ? (
                  <div key={opt.id} className="custom-option has-submenu" onMouseEnter={() => setOpenSubmenu(opt.id)}>
                    <span className="opt-name">{opt.name}</span>
                    <span className="opt-example">{opt.ex}</span>
                    <div className={`submenu ${openSubmenu === opt.id ? 'show-submenu' : ''}`}>
                      {opt.subOptions?.map(sub => (
                        <div 
                          key={sub.id} 
                          className={`custom-option ${activeMode === sub.id ? 'selected' : ''}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveMode(sub.id);
                            setIsDropdownOpen(false);
                            setOpenSubmenu(null);
                          }}
                        >
                          <span className="opt-name">{sub.name}</span>
                          <span className="opt-example">{sub.ex}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div 
                    key={opt.id} 
                    className={`custom-option ${activeMode === opt.id ? 'selected' : ''}`}
                    onMouseEnter={() => setOpenSubmenu(null)}
                    onClick={() => {
                      setActiveMode(opt.id);
                      setIsDropdownOpen(false);
                      setOpenSubmenu(null);
                    }}
                  >
                    <span className="opt-name">{opt.name}</span>
                    <span className="opt-example">{opt.ex}</span>
                  </div>
                )
              ))}
            </div>
          </div>
        </div>

        {/* Input Section */}
        <div className="input-group editor-group">
          <label>Normal Text</label>
          <div 
            ref={inputRef}
            contentEditable
            onInput={syncToOutput}
            className="editor"
            data-placeholder="Type or format your normal text here..."
          />
        </div>

        {/* Toolbar */}
        <div className="toolbar">
          {activeMode.startsWith('zalgo') && (
            <button 
              onClick={handleStackZalgo}
              className="icon-btn"
              title="Stack Zalgo effect (applies Zalgo over current output)"
            >
              <Layers size={18} strokeWidth={2.5} />
            </button>
          )}

          <button 
            onClick={handleBold}
            className={`icon-btn ${isBoldActive ? 'active' : ''}`}
            title="Bold Text (Ctrl+B)"
          >
            <Bold size={18} strokeWidth={2.5} />
          </button>
          
          <button 
            onClick={handleCopy}
            className={`icon-btn ${isCopied ? 'copied' : ''}`}
            title="Copy Converted Output"
          >
            {isCopied ? <Check size={18} strokeWidth={2} stroke="var(--success-color)" /> : <Copy size={18} strokeWidth={2} />}
          </button>
        </div>

        {/* Output Section */}
        <div className="input-group editor-group">
          <label>Converted Output</label>
          <div 
            ref={outputRef}
            contentEditable
            onInput={syncToInput}
            className="editor"
            data-placeholder="ᵀʸᵖᵉ ᵒʳ ᶠᵒʳᵐᵃᵗ ʸᵒᵘʳ ⁿᵒʳᵐᵃˡ ᵗᵉˣᵗ ʰᵉʳᵉ..."
          />
        </div>
      </div>
  );
}
