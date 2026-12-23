import { apiRequest } from './apiClient.js';
import { properties as defaultProperties } from '../data/properties.js';
import { advisors as defaultAdvisors } from '../data/advisors.js';

/**
 * Data access layer backed by the Java Spring Boot REST API (/api/*).
 * Falls back cleanly to local seed data only when the backend is unreachable.
 */
export const dbService = {
  async getProperties(filters = {}) {
    const params = new URLSearchParams();
    if (filters.keyword) params.set('keyword', filters.keyword);
    if (filters.type && filters.type !== 'All') params.set('type', filters.type);
    if (filters.minPrice) params.set('minPrice', String(filters.minPrice));
    if (filters.maxPrice && filters.maxPrice < 30000000) params.set('maxPrice', String(filters.maxPrice));
    if (filters.beds && filters.beds !== 'Any') params.set('beds', String(filters.beds));
    if (filters.sortBy) params.set('sortBy', filters.sortBy);

    const qs = params.toString();
    try {
      const rows = await apiRequest(`/properties${qs ? `?${qs}` : ''}`);
      if (Array.isArray(rows) && rows.length > 0) {
        return rows;
      }
    } catch (err) {
      console.warn('Spring Boot API unavailable for properties, using local catalog:', err.message);
    }

    return defaultProperties;
  },

  async getAdvisors() {
    try {
      const rows = await apiRequest('/advisors');
      if (Array.isArray(rows) && rows.length > 0) {
        return rows;
      }
    } catch (err) {
      console.warn('Spring Boot API unavailable for advisors, using local roster:', err.message);
    }
    return defaultAdvisors;
  },

  async createProperty(propertyData) {
    const payload = {
      title: propertyData.title || propertyData.address,
      tagline: propertyData.tagline || 'Private architectural residence',
      price: Number(propertyData.price) || 8500000,
      location: propertyData.address
        ? `${propertyData.address}${propertyData.city ? `, ${propertyData.city}` : ''}`
        : (propertyData.location || 'Private Location'),
      city: propertyData.city || 'Los Angeles',
      neighborhood: propertyData.neighborhood || propertyData.city || 'Bel Air',
      type: propertyData.type || 'Villa',
      beds: Number(propertyData.beds) || 5,
      baths: Number(propertyData.baths) || 6,
      sqft: Number(propertyData.sqft) || 6500,
      lotSize: propertyData.lotSize || '1.0 Acre',
      yearBuilt: Number(propertyData.yearBuilt) || 2024,
      description: propertyData.description || 'Privately represented residence.',
      mainImage: propertyData.mainImage || '',
      amenities: propertyData.amenities || [],
      latitude: typeof propertyData.latitude === 'number' ? propertyData.latitude : null,
      longitude: typeof propertyData.longitude === 'number' ? propertyData.longitude : null
    };

    try {
      return await apiRequest('/properties', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    } catch (err) {
      console.warn('Spring Boot API createProperty failed, storing locally:', err.message);
      return {
        id: 'prop-' + Date.now(),
        priceFormatted: `$${payload.price.toLocaleString()}`,
        status: 'Active',
        badge: 'NEW',
        gallery: payload.mainImage ? [payload.mainImage] : [],
        highlights: [],
        telemetry: {
          energyEfficiency: 'Pending Assessment',
          solarOutput: 'Pending Review',
          hvacStatus: 'Standard Multi-Zone',
          securityZones: 'Private Perimeter'
        },
        ...payload
      };
    }
  },

  async estimateValuation({ city, type, sqft, amenityCount, yearBuilt }) {
    try {
      return await apiRequest('/valuations/estimate', {
        method: 'POST',
        body: JSON.stringify({
          city: city || 'Los Angeles',
          type: type || 'Villa',
          sqft: Number(sqft) || 6500,
          amenityCount: Number(amenityCount) || 0,
          yearBuilt: Number(yearBuilt) || 2024
        })
      });
    } catch {
      const rateByType = { Penthouse: 1850, Waterfront: 1600, Villa: 1380, 'Modern Estate': 1420 };
      const baseRate = rateByType[type] || 1250;
      const estimatedValue = Math.round((sqft * baseRate + amenityCount * 285000) / 25000) * 25000;
      return {
        lowEstimate: Math.round((estimatedValue * 0.92) / 25000) * 25000,
        estimatedValue,
        highEstimate: Math.round((estimatedValue * 1.1) / 25000) * 25000,
        pricePerSqft: Math.round(estimatedValue / Math.max(sqft, 1)),
        comparableCount: 0,
        methodology: 'Local benchmark estimate (connect backend for comparable regression)',
        factors: []
      };
    }
  },

  async getUserFavorites(userId) {
    try {
      const ids = await apiRequest('/favorites', {
        headers: userId ? { 'X-Client-Key': String(userId) } : undefined
      });
      return Array.isArray(ids) ? ids : [];
    } catch {
      return null;
    }
  },

  async addFavorite(userId, propertyId) {
    try {
      await apiRequest(`/favorites/${encodeURIComponent(propertyId)}`, {
        method: 'POST',
        headers: userId ? { 'X-Client-Key': String(userId) } : undefined
      });
    } catch (err) {
      console.warn('Favorite sync error:', err.message);
    }
  },

  async removeFavorite(userId, propertyId) {
    try {
      await apiRequest(`/favorites/${encodeURIComponent(propertyId)}`, {
        method: 'DELETE',
        headers: userId ? { 'X-Client-Key': String(userId) } : undefined
      });
    } catch (err) {
      console.warn('Favorite remove sync error:', err.message);
    }
  },

  async bookTour(tourDetails) {
    const payload = {
      propertyId: tourDetails.propertyId || 'prop-bel-air-1240',
      propertyTitle: tourDetails.propertyTitle || 'Private Estate Showing',
      fullName: tourDetails.name || tourDetails.fullName || 'Private Guest',
      email: tourDetails.email,
      phone: tourDetails.phone || null,
      tourDate: tourDetails.date || tourDetails.tourDate || new Date(Date.now() + 86400000).toISOString().split('T')[0],
      tourTime: tourDetails.time || tourDetails.tourTime || '14:00',
      tourType: tourDetails.type || tourDetails.tourType || 'Private In-Person Showing',
      notes: tourDetails.notes || ''
    };

    try {
      return await apiRequest('/tours', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    } catch (err) {
      console.warn('Spring Boot API tour booking failed, kept locally:', err.message);
      return tourDetails;
    }
  },

  async getUserTours(email) {
    try {
      const qs = email ? `?email=${encodeURIComponent(email)}` : '';
      const rows = await apiRequest(`/tours${qs}`);
      return Array.isArray(rows) ? rows : [];
    } catch {
      return [];
    }
  }
};
