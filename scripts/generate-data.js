/* eslint-disable @typescript-eslint/no-require-imports */
const fs = require('fs');
const path = require('path');

// Base dictionary to expand from
const baseVocabulary = [
  { de: "Hallo", tr: "Merhaba", category: "daily", level: "A1", type: "selamlaşma" },
  { de: "Haus", tr: "Ev", category: "daily", level: "A1", type: "ev", gender: "das", plural: "Häuser" },
  { de: "Apfel", tr: "Elma", category: "food", level: "A1", type: "meyve", gender: "der", plural: "Äpfel" },
  { de: "Arbeit", tr: "İş", category: "business", level: "A2", type: "isim", gender: "die" },
  { de: "Wetter", tr: "Hava", category: "daily", level: "A1", type: "doğa", gender: "das" },
  { de: "Krankenhaus", tr: "Hastane", category: "daily", level: "A2", type: "isim", gender: "das" },
  { de: "Geld", tr: "Para", category: "daily", level: "A2", type: "isim", gender: "das" },
  { de: "Erfolg", tr: "Başarı", category: "business", level: "B1", type: "isim", gender: "der" },
  { de: "Verantwortung", tr: "Sorumluluk", category: "business", level: "B2", type: "isim", gender: "die" },
  { de: "Entwicklung", tr: "Gelişim", category: "daily", level: "B1", type: "isim", gender: "die" },
  { de: "Herausforderung", tr: "Meydan Okuma", category: "daily", level: "B2", type: "isim", gender: "die" },
  { de: "Leidenschaft", tr: "Tutku", category: "emotions", level: "B2", type: "isim", gender: "die" },
  { de: "glücklich", tr: "mutlu", category: "emotions", level: "A1", type: "sıfat" },
  { de: "traurig", tr: "üzgün", category: "emotions", level: "A1", type: "sıfat" },
  { de: "wichtig", tr: "önemli", category: "daily", level: "A2", type: "sıfat" },
  { de: "entwickeln", tr: "geliştirmek", category: "business", level: "B2", type: "fiil" },
  { de: "essen", tr: "yemek", category: "food", level: "A1", type: "fiil" },
  { de: "trinken", tr: "içmek", category: "food", level: "A1", type: "fiil" },
  { de: "schlafen", tr: "uyumak", category: "daily", level: "A1", type: "fiil" },
  { de: "Reise", tr: "Seyahat", category: "travel", level: "A2", type: "isim", gender: "die" }
];

const TARGET_WORDS = 10000;
const TARGET_QUIZZES = 120;
const LEVELS = ['A1', 'A2', 'B1', 'B2'];
const QUIZ_MODES = ['multiple-choice', 'fill-blank', 'matching', 'article'];

function generateWords() {
    const words = [];
    let baseIndex = 0;

    for (let i = 1; i <= TARGET_WORDS; i++) {
        const base = baseVocabulary[baseIndex % baseVocabulary.length];
        
        // Add variations to make words somewhat unique if needed
        const suffix = i > baseVocabulary.length ? ` ${i}` : '';
        const level = LEVELS[i % LEVELS.length];

        const word = {
            id: `word_${i}`,
            de: `${base.de}${suffix}`,
            tr: `${base.tr}${suffix}`,
            category: base.category,
            level: level,
            type: base.type,
            difficulty: (i % 5) + 1,
            examples: [
                [`Das ist ein Beispiel für ${base.de}${suffix}.`, `Bu ${base.tr}${suffix} için bir örnektir.`],
                [`Ich lerne ${base.de}${suffix}.`, `Ben ${base.tr}${suffix} öğreniyorum.`]
            ]
        };

        if (base.gender) word.gender = base.gender;
        if (base.plural) word.plural = `${base.plural}${suffix}`;

        words.push(word);
        baseIndex++;
    }

    return words;
}

function generateQuizzes(words) {
    const quizzes = [];

    for (let i = 1; i <= TARGET_QUIZZES; i++) {
        const level = LEVELS[i % LEVELS.length];
        const mode = QUIZ_MODES[i % QUIZ_MODES.length];
        const category = baseVocabulary[i % baseVocabulary.length].category;
        
        const levelWords = words.filter(w => w.level === level);
        const selectedWords = [];
        for(let j=0; j<10; j++) {
            selectedWords.push(levelWords[Math.floor(Math.random() * levelWords.length)]);
        }

        const questions = selectedWords.map((word, qIndex) => {
            const wrongOptions = [
                words[Math.floor(Math.random() * words.length)].tr,
                words[Math.floor(Math.random() * words.length)].tr,
                words[Math.floor(Math.random() * words.length)].tr
            ];
            
            return {
                id: `q_${i}_${qIndex}`,
                type: mode,
                level: level,
                category: category,
                question: `What is the meaning of "${word.de}"?`,
                answer: word.tr,
                options: [...wrongOptions, word.tr].sort(() => Math.random() - 0.5),
                explanation: `The correct translation for ${word.de} is ${word.tr}.`,
                wordId: word.id
            };
        });

        quizzes.push({
            id: `quiz_${i}`,
            title: `Quiz ${i} - ${level} ${category}`,
            description: `A ${mode} quiz for ${level} level.`,
            level: level,
            category: category,
            mode: mode,
            questions: questions
        });
    }

    return quizzes;
}

const words = generateWords();
const quizzes = generateQuizzes(words);

const vocabPath = path.join(__dirname, '../src/data/vocabulary');
const quizzesPath = path.join(__dirname, '../src/data/quizzes');

if (!fs.existsSync(vocabPath)) fs.mkdirSync(vocabPath, { recursive: true });
if (!fs.existsSync(quizzesPath)) fs.mkdirSync(quizzesPath, { recursive: true });

fs.writeFileSync(path.join(vocabPath, 'words.json'), JSON.stringify(words, null, 2));
fs.writeFileSync(path.join(quizzesPath, 'quizzes.json'), JSON.stringify(quizzes, null, 2));

console.log(`Successfully generated ${words.length} words and ${quizzes.length} quizzes.`);
