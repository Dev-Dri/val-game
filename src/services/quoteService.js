/**
 * Love quotes service - fetches romantic quotes
 * Uses a combination of local quotes and API fallback
 */

// Beautiful curated love quotes (fallback & mix)
const LOCAL_QUOTES = [
  { text: "You are my sun, my moon, and all my stars.", author: "E.E. Cummings" },
  { text: "In all the world, there is no heart for me like yours.", author: "Maya Angelou" },
  { text: "I have found the one whom my soul loves.", author: "Song of Solomon" },
  { text: "Whatever our souls are made of, his and mine are the same.", author: "Emily Brontë" },
  { text: "You don't love someone for their looks, or their clothes, or for their fancy car, but because they sing a song only you can hear.", author: "Oscar Wilde" },
  { text: "The best thing to hold onto in life is each other.", author: "Audrey Hepburn" },
  { text: "Love is composed of a single soul inhabiting two bodies.", author: "Aristotle" },
  { text: "I would rather spend one lifetime with you, than face all the ages of this world alone.", author: "J.R.R. Tolkien" },
  { text: "You are the finest, loveliest, tenderest, and most beautiful person I have ever known.", author: "F. Scott Fitzgerald" },
  { text: "If I know what love is, it is because of you.", author: "Hermann Hesse" },
  { text: "I saw that you were perfect, and so I loved you. Then I saw that you were not perfect and I loved you even more.", author: "Angelita Lim" },
  { text: "Love is not about how many days, months, or years you have been together. Love is about how much you love each other every single day.", author: "Unknown" },
  { text: "To love and be loved is to feel the sun from both sides.", author: "David Viscott" },
  { text: "You are my heart, my life, my one and only thought.", author: "Arthur Conan Doyle" },
  { text: "I love you not because of who you are, but because of who I am when I am with you.", author: "Roy Croft" },
  { text: "Every love story is beautiful, but ours is my favorite.", author: "Unknown" },
  { text: "In your light, I learn how to love.", author: "Rumi" },
  { text: "You are the last thought in my mind before I drift off to sleep and the first thought when I wake up each morning.", author: "Unknown" },
  { text: "Loved you yesterday, love you still, always have, always will.", author: "Elaine Davis" },
  { text: "My heart is and always will be yours.", author: "Jane Austen" },
  { text: "I fell in love the way you fall asleep: slowly, and then all at once.", author: "John Green" },
  { text: "You make me want to be a better person.", author: "Melvin Udall" },
  { text: "When I saw you, I fell in love, and you smiled because you knew.", author: "Arrigo Boito" },
  { text: "A flower cannot blossom without sunshine, and man cannot live without love.", author: "Max Muller" },
  { text: "Love recognizes no barriers.", author: "Maya Angelou" },
  { text: "Where there is love there is life.", author: "Mahatma Gandhi" },
  { text: "The greatest thing you'll ever learn is just to love and be loved in return.", author: "Nat King Cole" },
  { text: "Love is friendship that has caught fire.", author: "Ann Landers" },
  { text: "You had me at hello.", author: "Jerry Maguire" },
  { text: "I choose you. And I'll choose you over and over. Without pause, without doubt, in a heartbeat. I'll keep choosing you.", author: "Unknown" },
];

// Track used quotes to avoid repetition
let usedIndices = new Set();

/**
 * Get a random quote (tries API first, falls back to local)
 */
export async function getRandomQuote() {
  // Try fetching from API
  try {
    const quote = await fetchQuoteFromAPI();
    if (quote) return quote;
  } catch (e) {
    console.log('API unavailable, using local quotes');
  }
  
  // Fallback to local quotes
  return getLocalQuote();
}

/**
 * Fetch quote from a free API
 */
async function fetchQuoteFromAPI() {
  try {
    // Using quotable.io - free, no API key needed
    const response = await fetch('https://api.quotable.io/random?tags=love', {
      signal: AbortSignal.timeout(3000) // 3 second timeout
    });
    
    if (!response.ok) throw new Error('API error');
    
    const data = await response.json();
    return {
      text: data.content,
      author: data.author
    };
  } catch (e) {
    // Try alternative API
    try {
      const response = await fetch('https://type.fit/api/quotes', {
        signal: AbortSignal.timeout(3000)
      });
      
      if (!response.ok) throw new Error('API error');
      
      const quotes = await response.json();
      // Filter for shorter, love-related quotes
      const loveKeywords = ['love', 'heart', 'soul', 'happiness', 'joy', 'life', 'dream'];
      const filtered = quotes.filter(q => 
        q.text && q.text.length < 150 && 
        loveKeywords.some(kw => q.text.toLowerCase().includes(kw))
      );
      
      if (filtered.length > 0) {
        const quote = filtered[Math.floor(Math.random() * filtered.length)];
        return {
          text: quote.text,
          author: quote.author || 'Unknown'
        };
      }
    } catch (e2) {
      // Both APIs failed
    }
    
    return null;
  }
}

/**
 * Get a local quote (cycles through without repeating)
 */
function getLocalQuote() {
  // Reset if all quotes used
  if (usedIndices.size >= LOCAL_QUOTES.length) {
    usedIndices.clear();
  }
  
  // Find unused quote
  let index;
  do {
    index = Math.floor(Math.random() * LOCAL_QUOTES.length);
  } while (usedIndices.has(index));
  
  usedIndices.add(index);
  return LOCAL_QUOTES[index];
}

/**
 * Preload quotes for faster access
 */
export function preloadQuotes(count = 5) {
  const promises = [];
  for (let i = 0; i < count; i++) {
    promises.push(getRandomQuote());
  }
  return Promise.all(promises);
}
