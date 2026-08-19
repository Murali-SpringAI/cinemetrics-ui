const FILM_NAMES = [
  "Galactic Frontier", "Midnight Pulse", "Neon Horizon", "Shadow Protocol", "Iron Colossus 4", 
  "Drift King", "Cyber Strike", "Retro Wave", "Primal Hunt", "Legends of the Deep", 
  "Fracture Point", "A Family Reborn", "Neon Dynasty", "The Quiet Storm", "Midnight Sonata", 
  "Speed Protocol", "The Last Accord"
];

export const breakIntoParagraphs = (text) => {
  if (!text) return text;
  
  const hasDoubleNewlines = text.includes('\n\n');
  const hasSingleNewlines = text.includes('\n');
  
  if (hasSingleNewlines && !hasDoubleNewlines) {
    const lines = text.split('\n');
    let formattedLines = [];
    let inList = false;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      const isListItem = line.startsWith('*') || line.startsWith('-') || /^\d+\./.test(line);
      
      if (isListItem) {
        if (!inList && formattedLines.length > 0) {
          formattedLines[formattedLines.length - 1] += '\n';
        }
        inList = true;
        formattedLines.push(lines[i]);
      } else {
        inList = false;
        if (line === '') {
          formattedLines.push('');
        } else {
          formattedLines.push(lines[i]);
        }
      }
    }
    
    let output = '';
    for (let i = 0; i < formattedLines.length; i++) {
      const current = formattedLines[i];
      const next = formattedLines[i + 1];
      output += current;
      if (i < formattedLines.length - 1) {
        const currentTrim = current.trim();
        const nextTrim = next ? next.trim() : '';
        const isCurrentList = currentTrim.startsWith('*') || currentTrim.startsWith('-') || /^\d+\./.test(currentTrim);
        const isNextList = nextTrim.startsWith('*') || nextTrim.startsWith('-') || /^\d+\./.test(nextTrim);
        
        if (currentTrim === '' || nextTrim === '') {
          output += '\n';
        } else if (isCurrentList && isNextList) {
          output += '\n';
        } else {
          output += '\n\n';
        }
      }
    }
    return output;
  }
  
  if (!hasSingleNewlines) {
    const sentences = text.match(/[^.!?]+[.!?]+(\s+|$)/g) || [text];
    let result = '';
    let count = 0;
    
    for (let i = 0; i < sentences.length; i++) {
      result += sentences[i];
      count++;
      if (count >= 3 && i < sentences.length - 1) {
        result += '\n\n';
        count = 0;
      }
    }
    return result;
  }
  
  return text;
};

export const boldFilmNames = (text, filmNames = []) => {
  if (!text) return text;
  let formatted = text;
  
  // Clean existing bolds on film_0xx
  formatted = formatted.replace(/\*\*\s*(film_\d+)\s*\*\*/gi, '$1');
  // Bold all film_0xx
  formatted = formatted.replace(/\b(film_\d+)\b/gi, '**$1**');

  const namesToBold = filmNames && filmNames.length > 0 ? filmNames : FILM_NAMES;

  namesToBold.forEach(name => {
    const escapedName = name.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    
    // Clean existing bolds
    const cleanRegex = new RegExp(`\\*\\*\\s*(${escapedName})\\s*\\*\\*`, 'gi');
    formatted = formatted.replace(cleanRegex, '$1');
    
    // Bold occurrences (ensuring word boundaries)
    const boldRegex = new RegExp(`\\b(${escapedName})\\b`, 'gi');
    formatted = formatted.replace(boldRegex, '**$1**');
  });
  
  return formatted;
};

export const highlightNumbers = (text) => {
  if (!text) return text;
  
  // Matches dollar amounts like $250M, $18.5M, $125,935,018
  const currencyRegex = /(\$\d{1,3}(?:,\d{3})*(?:\.\d+)?[MBK]?\b)/g;
  // Matches percentage values like -43%, 56.4%, 25-32%
  const percentRegex = /(-?\d+(?:\.\d+)?(?:-\d+(?:\.\d+)?)?%)/g;

  let formatted = text;

  // Clear existing backticks around numbers first to prevent nested code tags
  formatted = formatted.replace(/`(\$\d{1,3}(?:,\d{3})*(?:\.\d+)?[MBK]?\b)`/gi, '$1');
  formatted = formatted.replace(/`(-?\d+(?:\.\d+)?(?:-\d+(?:\.\d+)?)?%)`/gi, '$1');

  // Wrap with markdown inline code backticks
  formatted = formatted.replace(currencyRegex, '`$1`');
  formatted = formatted.replace(percentRegex, '`$1`');

  return formatted;
};

export const preprocessAnswerText = (text, filmNames = []) => {
  if (!text) return text;
  
  let processed = breakIntoParagraphs(text);

  // 1. Extract existing inline code (e.g. `...`) and block code (e.g. ```...```)
  const codeBlocks = [];
  processed = processed.replace(/(`+)([\s\S]*?)\1/g, (match) => {
    codeBlocks.push(match);
    return `___CODE_PLACEHOLDER_${codeBlocks.length - 1}___`;
  });

  // 2. Extract existing bold blocks (**...**)
  const boldBlocks = [];
  processed = processed.replace(/\*\*([^*]+?)\*\*/g, (match) => {
    boldBlocks.push(match);
    return `___BOLD_PLACEHOLDER_${boldBlocks.length - 1}___`;
  });

  // 3. Process the remaining text (bold film names, highlight numbers)
  processed = boldFilmNames(processed, filmNames);
  processed = highlightNumbers(processed);

  // 4. Restore the bold blocks
  processed = processed.replace(/___BOLD_PLACEHOLDER_(\d+)___/g, (match, index) => {
    return boldBlocks[parseInt(index, 10)];
  });

  // 5. Restore the code blocks
  processed = processed.replace(/___CODE_PLACEHOLDER_(\d+)___/g, (match, index) => {
    return codeBlocks[parseInt(index, 10)];
  });

  return processed;
};
