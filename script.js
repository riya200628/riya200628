class ArticleWriterApp {
    constructor() {
        this.editor = document.getElementById('articleEditor');
        this.highlightLayer = document.getElementById('highlightLayer');
        this.grammarSuggestions = document.getElementById('grammarSuggestions');
        this.wordSuggestions = document.getElementById('wordSuggestions');
        this.simplifySuggestions = document.getElementById('simplifySuggestions');
        this.wordCount = document.getElementById('wordCount');
        this.charCount = document.getElementById('charCount');
        this.readabilityScore = document.getElementById('readabilityScore');

        this.grammarRules = this.initializeGrammarRules();
        this.complexWords = this.initializeComplexWords();
        this.commonMistakes = this.initializeCommonMistakes();

        this.initializeEventListeners();
        this.updateStats();
    }

    initializeEventListeners() {
        this.editor.addEventListener('input', () => {
            this.updateStats();
            this.debounce(this.performRealTimeCheck.bind(this), 500)();
        });

        document.getElementById('clearBtn').addEventListener('click', () => {
            this.editor.value = '';
            this.updateStats();
            this.clearSuggestions();
        });

        document.getElementById('checkGrammarBtn').addEventListener('click', () => {
            this.performGrammarCheck();
        });

        document.getElementById('simplifyBtn').addEventListener('click', () => {
            this.performLanguageSimplification();
        });

        document.getElementById('exportBtn').addEventListener('click', () => {
            this.showExportOptions();
        });
    }

    initializeGrammarRules() {
        return [
            // Common grammar mistakes
            { pattern: /\bthere\s+is\s+\w+s\b/gi, message: "Use 'there are' with plural nouns", type: 'grammar' },
            { pattern: /\bits\s+a\s+lot\b/gi, suggestion: "it's a lot", message: "Missing apostrophe in contraction", type: 'grammar' },
            { pattern: /\byour\s+(going|coming|being|doing)\b/gi, suggestion: "you're $1", message: "Use 'you're' (you are) instead of 'your'", type: 'grammar' },
            { pattern: /\bto\s+(much|many)\b/gi, suggestion: "too $1", message: "Use 'too' instead of 'to'", type: 'grammar' },
            { pattern: /\baffect\b/gi, message: "Consider if you mean 'effect' (noun) instead of 'affect' (verb)", type: 'grammar' },
            { pattern: /\bthen\b(?=\s*,|\s*$)/gi, suggestion: "than", message: "Use 'than' for comparisons", type: 'grammar' },
            { pattern: /\bwould\s+of\b/gi, suggestion: "would have", message: "Use 'would have' instead of 'would of'", type: 'grammar' },
            { pattern: /\bshould\s+of\b/gi, suggestion: "should have", message: "Use 'should have' instead of 'should of'", type: 'grammar' },
            { pattern: /\bcould\s+of\b/gi, suggestion: "could have", message: "Use 'could have' instead of 'could of'", type: 'grammar' },
            
            // Spelling mistakes
            { pattern: /\brecieve\b/gi, suggestion: "receive", message: "Common spelling mistake", type: 'spelling' },
            { pattern: /\boccured\b/gi, suggestion: "occurred", message: "Double 'r' in occurred", type: 'spelling' },
            { pattern: /\bneccessary\b/gi, suggestion: "necessary", message: "One 'c', two 's' in necessary", type: 'spelling' },
            { pattern: /\bseperate\b/gi, suggestion: "separate", message: "Common spelling mistake", type: 'spelling' },
            { pattern: /\bdefinately\b/gi, suggestion: "definitely", message: "Common spelling mistake", type: 'spelling' },
            { pattern: /\benvironment\b/gi, suggestion: "environment", message: "Check spelling", type: 'spelling' },
        ];
    }

    initializeComplexWords() {
        return {
            'utilize': 'use',
            'facilitate': 'help',
            'demonstrate': 'show',
            'approximately': 'about',
            'substantial': 'large',
            'numerous': 'many',
            'individuals': 'people',
            'assistance': 'help',
            'commence': 'start',
            'terminate': 'end',
            'acquire': 'get',
            'employment': 'job',
            'residence': 'home',
            'purchase': 'buy',
            'component': 'part',
            'methodology': 'method',
            'consequently': 'so',
            'furthermore': 'also',
            'nevertheless': 'but',
            'subsequently': 'then',
            'endeavor': 'try',
            'modifications': 'changes',
            'requirements': 'needs',
            'establish': 'set up',
            'implement': 'carry out',
            'fundamental': 'basic',
            'additional': 'more',
            'sufficient': 'enough',
            'immediately': 'right away',
            'concerning': 'about'
        };
    }

    initializeCommonMistakes() {
        return [
            { wrong: 'alot', correct: 'a lot' },
            { wrong: 'everytime', correct: 'every time' },
            { wrong: 'incase', correct: 'in case' },
            { wrong: 'atleast', correct: 'at least' },
            { wrong: 'aswell', correct: 'as well' },
            { wrong: 'infact', correct: 'in fact' },
            { wrong: 'ofcourse', correct: 'of course' },
            { wrong: 'alright', correct: 'all right' },
            { wrong: 'anymore', correct: 'any more' },
            { wrong: 'awhile', correct: 'a while' }
        ];
    }

    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    updateStats() {
        const text = this.editor.value;
        const words = text.trim() ? text.trim().split(/\s+/).length : 0;
        const chars = text.length;
        
        this.wordCount.textContent = `Words: ${words}`;
        this.charCount.textContent = `Characters: ${chars}`;
        
        // Simple readability calculation
        const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0).length || 1;
        const avgWordsPerSentence = words / sentences;
        
        let readability = 'Good';
        if (avgWordsPerSentence > 20) readability = 'Complex';
        else if (avgWordsPerSentence > 15) readability = 'Moderate';
        else if (avgWordsPerSentence < 8 && words > 0) readability = 'Simple';
        
        this.readabilityScore.textContent = `Readability: ${readability}`;
    }

    performRealTimeCheck() {
        this.performGrammarCheck(false);
        this.performWordSuggestions(false);
    }

    performGrammarCheck(showAlert = true) {
        const text = this.editor.value;
        const issues = [];

        // Check grammar rules
        this.grammarRules.forEach(rule => {
            const matches = [...text.matchAll(rule.pattern)];
            matches.forEach(match => {
                issues.push({
                    type: rule.type,
                    text: match[0],
                    suggestion: rule.suggestion || null,
                    message: rule.message,
                    index: match.index
                });
            });
        });

        // Check common mistakes
        this.commonMistakes.forEach(mistake => {
            const regex = new RegExp(`\\b${mistake.wrong}\\b`, 'gi');
            const matches = [...text.matchAll(regex)];
            matches.forEach(match => {
                issues.push({
                    type: 'spelling',
                    text: match[0],
                    suggestion: mistake.correct,
                    message: 'Common spelling mistake',
                    index: match.index
                });
            });
        });

        this.displayGrammarSuggestions(issues);
        
        if (showAlert && issues.length === 0) {
            this.showNotification('No grammar issues found!', 'success');
        }
    }

    performWordSuggestions(showAlert = true) {
        const text = this.editor.value;
        const words = text.toLowerCase().match(/\b\w+\b/g) || [];
        const suggestions = [];

        words.forEach(word => {
            if (this.complexWords[word]) {
                suggestions.push({
                    original: word,
                    simple: this.complexWords[word],
                    context: `Consider using "${this.complexWords[word]}" instead of "${word}"`
                });
            }
        });

        this.displayWordSuggestions(suggestions);
    }

    performLanguageSimplification() {
        const text = this.editor.value;
        const complexPhrases = [
            { complex: 'in order to', simple: 'to' },
            { complex: 'due to the fact that', simple: 'because' },
            { complex: 'in the event that', simple: 'if' },
            { complex: 'at this point in time', simple: 'now' },
            { complex: 'for the purpose of', simple: 'to' },
            { complex: 'in spite of the fact that', simple: 'although' },
            { complex: 'take into consideration', simple: 'consider' },
            { complex: 'make a decision', simple: 'decide' },
            { complex: 'come to a conclusion', simple: 'conclude' },
            { complex: 'give consideration to', simple: 'consider' }
        ];

        const suggestions = [];
        complexPhrases.forEach(phrase => {
            const regex = new RegExp(phrase.complex, 'gi');
            if (text.match(regex)) {
                suggestions.push({
                    complex: phrase.complex,
                    simple: phrase.simple,
                    message: `Replace "${phrase.complex}" with "${phrase.simple}"`
                });
            }
        });

        this.displaySimplifySuggestions(suggestions);
        
        if (suggestions.length === 0) {
            this.showNotification('Your language is already quite simple!', 'success');
        }
    }

    displayGrammarSuggestions(issues) {
        if (issues.length === 0) {
            this.grammarSuggestions.innerHTML = '<p class="no-issues">No grammar issues found. Great job!</p>';
            return;
        }

        const html = issues.map(issue => `
            <div class="suggestion-item" onclick="app.applySuggestion('${issue.text}', '${issue.suggestion || ''}')">
                <div class="error-text">"${issue.text}"</div>
                <div>${issue.message}</div>
                ${issue.suggestion ? `<div class="suggestion-text">Suggestion: "${issue.suggestion}"</div>` : ''}
            </div>
        `).join('');

        this.grammarSuggestions.innerHTML = html;
    }

    displayWordSuggestions(suggestions) {
        if (suggestions.length === 0) {
            this.wordSuggestions.innerHTML = '<p class="no-issues">No complex words found!</p>';
            return;
        }

        const uniqueSuggestions = suggestions.reduce((acc, curr) => {
            if (!acc.find(item => item.original === curr.original)) {
                acc.push(curr);
            }
            return acc;
        }, []);

        const html = uniqueSuggestions.slice(0, 5).map(suggestion => `
            <div class="suggestion-item" onclick="app.applySuggestion('${suggestion.original}', '${suggestion.simple}')">
                <div class="error-text">"${suggestion.original}"</div>
                <div class="suggestion-text">Try: "${suggestion.simple}"</div>
            </div>
        `).join('');

        this.wordSuggestions.innerHTML = html;
    }

    displaySimplifySuggestions(suggestions) {
        if (suggestions.length === 0) {
            this.simplifySuggestions.innerHTML = '<p class="no-issues">No complex phrases found!</p>';
            return;
        }

        const html = suggestions.map(suggestion => `
            <div class="suggestion-item" onclick="app.applySuggestion('${suggestion.complex}', '${suggestion.simple}')">
                <div class="error-text">"${suggestion.complex}"</div>
                <div class="suggestion-text">Simplify to: "${suggestion.simple}"</div>
            </div>
        `).join('');

        this.simplifySuggestions.innerHTML = html;
    }

    applySuggestion(original, replacement) {
        if (!replacement) return;
        
        const text = this.editor.value;
        const regex = new RegExp(original.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
        const newText = text.replace(regex, replacement);
        
        this.editor.value = newText;
        this.updateStats();
        this.performRealTimeCheck();
        
        this.showNotification('Suggestion applied!', 'success');
    }

    clearSuggestions() {
        this.grammarSuggestions.innerHTML = '<p class="no-issues">No grammar issues found. Great job!</p>';
        this.wordSuggestions.innerHTML = '<p class="no-issues">Start writing to get word suggestions...</p>';
        this.simplifySuggestions.innerHTML = '<p class="no-issues">Complex phrases will be suggested for simplification...</p>';
    }

    showExportOptions() {
        const text = this.editor.value;
        if (!text.trim()) {
            this.showNotification('Please write something before exporting!', 'error');
            return;
        }

        const options = [
            { format: 'TXT', action: () => this.exportAsText(text) },
            { format: 'HTML', action: () => this.exportAsHTML(text) },
            { format: 'Markdown', action: () => this.exportAsMarkdown(text) }
        ];

        const modal = document.createElement('div');
        modal.style.cssText = `
            position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(0,0,0,0.5); display: flex; align-items: center;
            justify-content: center; z-index: 1000;
        `;

        const content = document.createElement('div');
        content.style.cssText = `
            background: white; padding: 30px; border-radius: 10px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3); max-width: 400px;
        `;

        content.innerHTML = `
            <h3 style="margin-bottom: 20px; text-align: center;">Export Options</h3>
            ${options.map(opt => `
                <button class="btn btn-primary" style="width: 100%; margin-bottom: 10px;" 
                        onclick="app.${opt.action.name}('${text.replace(/'/g, "\\'")}'); document.body.removeChild(this.closest('[style*=\"position: fixed\"]'));">
                    Export as ${opt.format}
                </button>
            `).join('')}
            <button class="btn btn-secondary" style="width: 100%;" 
                    onclick="document.body.removeChild(this.closest('[style*=\"position: fixed\"]'));">
                Cancel
            </button>
        `;

        modal.appendChild(content);
        document.body.appendChild(modal);

        // Close on outside click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                document.body.removeChild(modal);
            }
        });
    }

    exportAsText(text) {
        this.downloadFile(text, 'article.txt', 'text/plain');
    }

    exportAsHTML(text) {
        const html = `
<!DOCTYPE html>
<html>
<head>
    <title>Article</title>
    <style>
        body { font-family: Georgia, serif; line-height: 1.6; max-width: 800px; margin: 0 auto; padding: 20px; }
    </style>
</head>
<body>
    <div>${text.replace(/\n/g, '</p><p>').replace(/^<\/p>/, '').replace(/<p>$/, '')}</div>
</body>
</html>`;
        this.downloadFile(html, 'article.html', 'text/html');
    }

    exportAsMarkdown(text) {
        // Simple markdown conversion
        const markdown = text
            .replace(/^(.+)$/gm, '$1\n')
            .replace(/\n\n+/g, '\n\n');
        
        this.downloadFile(markdown, 'article.md', 'text/markdown');
    }

    downloadFile(content, filename, contentType) {
        const blob = new Blob([content], { type: contentType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showNotification(`File downloaded: ${filename}`, 'success');
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed; top: 20px; right: 20px; z-index: 1000;
            padding: 15px 20px; border-radius: 8px; color: white;
            font-weight: 600; max-width: 300px; opacity: 0;
            transform: translateX(100%); transition: all 0.3s ease;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        `;

        const colors = {
            success: '#10b981',
            error: '#ef4444',
            info: '#3b82f6'
        };

        notification.style.background = colors[type] || colors.info;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.opacity = '1';
            notification.style.transform = 'translateX(0)';
        }, 100);

        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (document.body.contains(notification)) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new ArticleWriterApp();
});

// Make functions available globally for onclick handlers
window.applySuggestion = (original, replacement) => {
    if (window.app) window.app.applySuggestion(original, replacement);
};

window.exportAsText = (text) => {
    if (window.app) window.app.exportAsText(text);
};

window.exportAsHTML = (text) => {
    if (window.app) window.app.exportAsHTML(text);
};

window.exportAsMarkdown = (text) => {
    if (window.app) window.app.exportAsMarkdown(text);
};
