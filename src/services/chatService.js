import { apiRequest } from './apiClient.js';
import { advisors as defaultAdvisors } from '../data/advisors.js';

const CITY_ALIASES = [
  ['bel air', 'Los Angeles'],
  ['beverly hills', 'Los Angeles'],
  ['los angeles', 'Los Angeles'],
  ['california', 'Los Angeles'],
  ['manhattan', 'New York'],
  ['new york', 'New York'],
  ['nyc', 'New York'],
  ['park avenue', 'New York'],
  ['miami', 'Miami'],
  ['biscayne', 'Miami'],
  ['venetian', 'Miami'],
  ['florida', 'Miami'],
  ['aspen', 'Aspen'],
  ['colorado', 'Aspen'],
  ['red mountain', 'Aspen'],
  ['dubai', 'Dubai'],
  ['palm jumeirah', 'Dubai'],
  ['uae', 'Dubai'],
  ['antibes', 'Antibes'],
  ['riviera', 'Antibes'],
  ['france', 'Antibes'],
  ['cannes', 'Antibes']
];

const KNOWN_AMENITIES = [
  'Infinity Pool', 'Wine Cellar', 'Private Spa', 'Spa', 'Private Beach',
  'Deep Water Dock', 'Ski Access', 'Geothermal Heating', 'Indoor Pool',
  'Tennis Court', 'Private Elevator', 'Concierge', 'Rooftop Deck',
  'EV Fast Charging', 'Auto Gallery', 'Smart Home', 'Staff Quarters'
];

function extractAmount(regex, text) {
  const m = text.match(regex);
  if (!m) return null;
  const val = parseFloat(m[1]);
  const unit = (m[2] || '').toLowerCase();
  if (unit.startsWith('b')) return val * 1_000_000_000;
  if (unit.startsWith('k')) return val * 1_000;
  if (unit.startsWith('m') || val < 500) return val * 1_000_000;
  return val;
}

function mergePreferences(lower, prior = null) {
  const prefs = {
    maxBudget: prior?.maxBudget ?? null,
    minBudget: prior?.minBudget ?? null,
    preferredCity: prior?.preferredCity ?? null,
    preferredType: prior?.preferredType ?? null,
    minBeds: prior?.minBeds ?? null,
    amenities: Array.isArray(prior?.amenities) ? [...prior.amenities] : [],
    lifestyle: prior?.lifestyle ?? null
  };

  const maxB = extractAmount(/(?:under|below|max|maximum|up to|less than|<=?)\s*\$?\s*(\d+(?:\.\d+)?)\s*(m|million|k|b)?/i, lower);
  if (maxB !== null) prefs.maxBudget = maxB;

  const minB = extractAmount(/(?:over|above|min|minimum|at least|from|>=?)\s*\$?\s*(\d+(?:\.\d+)?)\s*(m|million|k|b)?/i, lower);
  if (minB !== null) prefs.minBudget = minB;

  const bedMatch = lower.match(/(\d+)\s*\+?\s*(?:bed|beds|bedroom|bedrooms|br)\b/i);
  if (bedMatch) prefs.minBeds = parseInt(bedMatch[1], 10);

  for (const [alias, city] of CITY_ALIASES) {
    if (lower.includes(alias)) {
      prefs.preferredCity = city;
      break;
    }
  }

  if (/penthouse|skyline|high-rise/.test(lower)) prefs.preferredType = 'Penthouse';
  else if (/waterfront|bayfront|yacht|beach|ocean/.test(lower)) prefs.preferredType = 'Waterfront';
  else if (/villa/.test(lower)) prefs.preferredType = 'Villa';
  else if (/modern estate|alpine|chalet|ski|mountain/.test(lower)) prefs.preferredType = 'Modern Estate';

  const amenitySet = new Set(prefs.amenities);
  if (lower.includes('pool')) amenitySet.add('Infinity Pool');
  if (lower.includes('wine') || lower.includes('cellar')) amenitySet.add('Wine Cellar');
  if (lower.includes('spa') || lower.includes('sauna') || lower.includes('wellness')) amenitySet.add('Private Spa');
  if (lower.includes('beach') || lower.includes('shoreline')) amenitySet.add('Private Beach');
  if (lower.includes('dock') || lower.includes('yacht') || lower.includes('boat')) amenitySet.add('Deep Water Dock');
  if (lower.includes('ski')) amenitySet.add('Ski Access');
  if (/geothermal|solar|eco|sustain|energy/.test(lower)) amenitySet.add('Geothermal Heating');
  if (lower.includes('tennis')) amenitySet.add('Tennis Court');
  if (lower.includes('elevator')) amenitySet.add('Private Elevator');
  if (/garage|car|auto/.test(lower)) amenitySet.add('Auto Gallery');
  if (/ev|electric car/.test(lower)) amenitySet.add('EV Fast Charging');
  for (const a of KNOWN_AMENITIES) {
    if (lower.includes(a.toLowerCase())) amenitySet.add(a);
  }
  prefs.amenities = [...amenitySet];

  if (/family|kids|spacious/.test(lower)) prefs.lifestyle = 'family';
  else if (/entertain|party|host/.test(lower)) prefs.lifestyle = 'entertaining';
  else if (/quiet|private|seclud|retreat/.test(lower)) prefs.lifestyle = 'privacy';
  else if (/eco|green|sustain|efficient/.test(lower)) prefs.lifestyle = 'sustainability';
  else if (/invest|value|best price|cheapest/.test(lower)) prefs.lifestyle = 'value';

  return prefs;
}

function localRecommend(message, priorPrefs, properties) {
  const lower = message.trim().toLowerCase();
  const prefs = mergePreferences(lower, priorPrefs);

  const scored = properties.map(p => {
    let score = 50;
    const reasons = [];
    const price = Number(p.price) || 0;
    const amenities = Array.isArray(p.amenities) ? p.amenities : [];

    if (prefs.preferredCity) {
      if (p.city?.toLowerCase() === prefs.preferredCity.toLowerCase()) {
        score += 28;
        reasons.push(`Located in ${p.city}`);
      } else {
        score -= 10;
      }
    }

    if (prefs.preferredType) {
      const hasWater = amenities.some(a => /beach|dock/i.test(a));
      if (p.type?.toLowerCase() === prefs.preferredType.toLowerCase() || (prefs.preferredType === 'Waterfront' && hasWater)) {
        score += 22;
        reasons.push(`Matches ${prefs.preferredType.toLowerCase()} preference`);
      }
    }

    if (prefs.maxBudget !== null) {
      if (price <= prefs.maxBudget) {
        score += 18;
        reasons.push(`Within budget ($${price.toLocaleString()})`);
      } else {
        score -= 22;
      }
    }

    if (prefs.minBudget !== null && price >= prefs.minBudget) score += 8;

    if (prefs.minBeds !== null) {
      if (p.beds >= prefs.minBeds) {
        score += 14;
        reasons.push(`${p.beds} bedrooms meets your minimum`);
      } else {
        score -= 12;
      }
    }

    for (const desired of prefs.amenities) {
      const d = desired.toLowerCase();
      if (amenities.some(a => a.toLowerCase().includes(d) || d.includes(a.toLowerCase()))) {
        score += 12;
        reasons.push(`Includes ${desired}`);
      }
    }

    if (prefs.lifestyle === 'family' && p.beds >= 6) {
      score += 10;
      reasons.push(`Generous family layout (${p.beds} beds)`);
    } else if (prefs.lifestyle === 'entertaining' && p.sqft >= 9000) {
      score += 10;
      reasons.push(`${Number(p.sqft).toLocaleString()} sq ft entertaining scale`);
    } else if (prefs.lifestyle === 'privacy' && (String(p.lotSize).includes('Acres') || p.title.includes('Frond'))) {
      score += 10;
      reasons.push(`Strong privacy (${p.lotSize})`);
    } else if (prefs.lifestyle === 'sustainability' && String(p.telemetry?.energyEfficiency || '').startsWith('A+')) {
      score += 14;
      reasons.push(`High efficiency: ${p.telemetry.energyEfficiency}`);
    } else if (prefs.lifestyle === 'value') {
      const ppsf = price / Math.max(p.sqft || 1, 1);
      if (ppsf <= 1300) {
        score += 15;
        reasons.push(`Strong value ($${Math.round(ppsf).toLocaleString()}/sq ft)`);
      }
    }

    if (reasons.length === 0) {
      reasons.push(p.tagline || `${p.city} featured residence`);
    }

    const matchScore = Math.max(35, Math.min(99, score));
    return {
      advisorId: p.advisorId,
      score: matchScore,
      item: {
        id: p.id,
        title: p.title,
        city: p.city,
        type: p.type,
        priceFormatted: p.priceFormatted || `$${price.toLocaleString()}`,
        beds: p.beds,
        baths: p.baths,
        sqft: p.sqft,
        mainImage: p.mainImage,
        matchScore,
        matchReasons: reasons.slice(0, 3)
      }
    };
  }).sort((a, b) => b.score - a.score).slice(0, 3);

  const recommendations = scored.map(s => s.item);
  const advisorObj = defaultAdvisors.find(a => a.id === scored[0]?.advisorId) || defaultAdvisors[0];
  const advisor = advisorObj ? {
    id: advisorObj.id,
    name: advisorObj.name,
    title: advisorObj.title,
    email: advisorObj.email
  } : null;

  let reply;
  if (/^(hi|hello|hey|good morning|good evening)\b/.test(lower) && !prefs.preferredCity && prefs.maxBudget === null && !prefs.preferredType) {
    reply = "Tell me your budget, preferred city, bedroom count, or must-have features (such as a dock, ski access, wine cellar, or high energy efficiency), and I'll rank the best matches for you.";
  } else if (recommendations.length > 0) {
    const parts = [];
    if (prefs.preferredCity) parts.push(prefs.preferredCity);
    if (prefs.preferredType) parts.push(prefs.preferredType.toLowerCase());
    if (prefs.maxBudget !== null) parts.push(`under $${(prefs.maxBudget / 1_000_000).toFixed(prefs.maxBudget % 1_000_000 === 0 ? 0 : 1)}M`);
    if (prefs.minBeds !== null) parts.push(`${prefs.minBeds}+ beds`);
    const best = recommendations[0];
    const summary = parts.length ? ` (${parts.join(', ')})` : '';
    reply = `Based on your preferences${summary}, your strongest match is ${best.title} at ${best.priceFormatted} (${best.matchScore}% match).${advisor ? ` ${advisor.name} is the best advisor for these listings.` : ''}`;
  } else {
    reply = 'I could not find matching residences. Try broadening your budget or city.';
  }

  const followUpSuggestions = [];
  if (prefs.maxBudget === null) followUpSuggestions.push('Under $15M');
  if (!prefs.preferredCity) followUpSuggestions.push('Miami or Aspen');
  if (prefs.minBeds === null) followUpSuggestions.push('6+ bedrooms');
  if (!prefs.lifestyle) followUpSuggestions.push('Most energy-efficient');

  return {
    reply,
    extractedPreferences: prefs,
    recommendations,
    advisor,
    followUpSuggestions: followUpSuggestions.slice(0, 3)
  };
}

export const chatService = {
  async recommend(message, preferences, properties) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    try {
      const response = await apiRequest('/chat/recommend', {
        method: 'POST',
        body: JSON.stringify({ message, preferences }),
        signal: controller.signal
      });
      clearTimeout(timer);
      return response;
    } catch {
      clearTimeout(timer);
      return localRecommend(message, preferences, properties);
    }
  }
};
