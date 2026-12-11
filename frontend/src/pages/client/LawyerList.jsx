import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Search, 
  Filter, 
  Star, 
  MapPin, 
  Briefcase,
  Grid,
  List as ListIcon,
  ChevronLeft,
  ChevronRight,
  Loader2
} from 'lucide-react';
import { getAllLawyers } from '../../services/lawyerService';
import toast from 'react-hot-toast';

const SPECIALIZATIONS = [
  'Criminal Law',
  'Family Law',
  'Property Law',
  'Consumer Protection',
  'Cybercrime',
  'Employment Law',
  'Constitutional Law',
  'Business Law',
  'Tax Law',
  'Immigration Law',
  'Other'
];

const LawyerList = () => {
  const [lawyers, setLawyers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid'); // grid or list
  const [filters, setFilters] = useState({
    specialization: [],
    experience: '',
    city: '',
    search: '',
    sortBy: 'rating',
    page: 1,
    limit: 12
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    pages: 0
  });
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchLawyers();
  }, [filters]);

  const fetchLawyers = async () => {
    try {
      setLoading(true);
      const response = await getAllLawyers({
        ...filters,
        specialization: filters.specialization.join(',')
      });
      
      setLawyers(response.data.lawyers);
      setPagination(response.data.pagination);
    } catch (error) {
      toast.error(error.message || 'Failed to load lawyers');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
      page: 1 // Reset to first page on filter change
    }));
  };

  const handleSpecializationToggle = (spec) => {
    setFilters(prev => ({
      ...prev,
      specialization: prev.specialization.includes(spec)
        ? prev.specialization.filter(s => s !== spec)
        : [...prev.specialization, spec],
      page: 1
    }));
  };

  const handlePageChange = (newPage) => {
    setFilters(prev => ({
      ...prev,
      page: newPage
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const clearFilters = () => {
    setFilters({
      specialization: [],
      experience: '',
      city: '',
      search: '',
      sortBy: 'rating',
      page: 1,
      limit: 12
    });
  };

  const activeFiltersCount = filters.specialization.length + (filters.city ? 1 : 0) + (filters.experience ? 1 : 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/20 to-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header - More Engaging */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-navy-900 mb-3">Find Your Legal Expert</h1>
          <p className="text-lg text-gray-600">Browse 500+ verified lawyers and book consultations with confidence</p>
        </div>

        {/* Search and Controls - More Visual */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search Bar - Enhanced */}
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                placeholder="Search by lawyer name, specialization..."
                className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-navy-500 focus:border-navy-500 transition-all"
              />
            </div>

            {/* Sort - Enhanced */}
            <select
              value={filters.sortBy}
              onChange={(e) => handleFilterChange('sortBy', e.target.value)}
              className="px-4 py-3.5 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-navy-500 focus:border-navy-500 font-medium min-w-[180px]"
            >
              <option value="rating">Highest Rated</option>
              <option value="experience">Most Experienced</option>
              <option value="name">Name (A-Z)</option>
              <option value="newest">Newest</option>
            </select>

            {/* Filter Toggle - Enhanced */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-semibold transition-all ${
                showFilters 
                  ? 'bg-navy-900 text-white shadow-lg' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Filter className="w-5 h-5" />
              <span>Filters</span>
              {activeFiltersCount > 0 && (
                <span className="bg-gold-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center">
                  {activeFiltersCount}
                </span>
              )}
            </button>

            {/* View Mode Toggle - Enhanced */}
            <div className="flex border-2 border-gray-200 rounded-xl overflow-hidden">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-3 transition-all ${
                  viewMode === 'grid' 
                    ? 'bg-navy-900 text-white' 
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
                title="Grid View"
              >
                <Grid className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-3 transition-all ${
                  viewMode === 'list' 
                    ? 'bg-navy-900 text-white' 
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
                title="List View"
              >
                <ListIcon className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Filters Panel - Enhanced */}
        {showFilters && (
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6 mb-6 animate-in fade-in slide-in-from-top-4 duration-300">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-lg font-bold text-navy-900">Filter Results</h3>
                <p className="text-sm text-gray-600">Narrow down your search</p>
              </div>
              {activeFiltersCount > 0 && (
                <button 
                  onClick={clearFilters} 
                  className="text-sm text-red-600 hover:text-red-700 font-semibold flex items-center gap-1 hover:gap-2 transition-all"
                >
                  <span>Clear All</span>
                  <span className="text-xs">✕</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Specialization - Enhanced */}
              <div>
                <label className="block text-sm font-bold text-navy-900 mb-3">
                  Practice Area
                  {filters.specialization.length > 0 && (
                    <span className="ml-2 text-xs bg-navy-100 text-navy-700 px-2 py-1 rounded-full">
                      {filters.specialization.length} selected
                    </span>
                  )}
                </label>
                <div className="space-y-2.5 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
                  {SPECIALIZATIONS.map(spec => (
                    <label 
                      key={spec} 
                      className="flex items-center gap-3 cursor-pointer p-2 rounded-lg hover:bg-gray-50 transition-colors group"
                    >
                      <input
                        type="checkbox"
                        checked={filters.specialization.includes(spec)}
                        onChange={() => handleSpecializationToggle(spec)}
                        className="w-4 h-4 text-navy-600 border-gray-300 rounded focus:ring-navy-500"
                      />
                      <span className="text-sm text-gray-700 group-hover:text-navy-900 transition-colors">
                        {spec}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Experience - Enhanced */}
              <div>
                <label className="block text-sm font-bold text-navy-900 mb-3">
                  Experience Level
                </label>
                <div className="space-y-2">
                  <select
                    value={filters.experience}
                    onChange={(e) => handleFilterChange('experience', e.target.value)}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-navy-500 focus:border-navy-500 font-medium"
                  >
                    <option value="">Any Experience</option>
                    <option value="0-5">Starting Out (0-5 years)</option>
                    <option value="5-10">Experienced (5-10 years)</option>
                    <option value="10-20">Senior (10-20 years)</option>
                    <option value="20-70">Expert (20+ years)</option>
                  </select>
                </div>
                <p className="text-xs text-gray-500 mt-2">More experience often means specialized expertise</p>
              </div>

              {/* City - Enhanced */}
              <div>
                <label className="block text-sm font-bold text-navy-900 mb-3">
                  Location
                </label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    value={filters.city}
                    onChange={(e) => handleFilterChange('city', e.target.value)}
                    placeholder="Enter city name"
                    className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-navy-500 focus:border-navy-500"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-2">Find lawyers near you for in-person consultations</p>
              </div>
            </div>
          </div>
        )}

        {/* Results */}
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="text-center">
              <Loader2 className="w-12 h-12 animate-spin text-navy-600 mx-auto mb-4" />
              <p className="text-gray-600 font-medium">Finding the best lawyers for you...</p>
            </div>
          </div>
        ) : lawyers.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Briefcase className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-2xl font-bold text-navy-900 mb-2">No Lawyers Found</h3>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              We couldn't find any lawyers matching your criteria. Try adjusting your filters or search terms.
            </p>
            <button 
              onClick={clearFilters} 
              className="inline-flex items-center gap-2 bg-navy-900 text-white px-6 py-3 rounded-xl font-semibold hover:bg-navy-800 transition-all shadow-md hover:shadow-lg"
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <>
            {/* Results Count - Enhanced */}
            <div className="mb-6 flex items-center justify-between">
              <p className="text-gray-700">
                Showing <span className="font-bold text-navy-900">{lawyers.length}</span> of{' '}
                <span className="font-bold text-navy-900">{pagination.total}</span> verified lawyers
              </p>
              {activeFiltersCount > 0 && (
                <button 
                  onClick={clearFilters}
                  className="text-sm text-gray-600 hover:text-navy-900 font-medium flex items-center gap-1"
                >
                  <span>{activeFiltersCount} active filter{activeFiltersCount > 1 ? 's' : ''}</span>
                  <span className="text-red-600">✕</span>
                </button>
              )}
            </div>

            {/* Grid View - Enhanced */}
            {viewMode === 'grid' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                {lawyers.map((lawyer) => (
                  <Link
                    key={lawyer._id}
                    to={`/client/lawyers/${lawyer._id}`}
                    className="group bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-xl hover:border-navy-200 transition-all overflow-hidden"
                  >
                    <div className="p-6">
                      {/* Header */}
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-lg text-navy-900 mb-2 group-hover:text-navy-700 transition-colors truncate">
                            {lawyer.userId?.fullName}
                          </h3>
                          <div className="flex flex-col gap-2 text-sm text-gray-600">
                            <div className="flex items-center gap-1.5">
                              <Briefcase className="w-4 h-4 flex-shrink-0" />
                              <span>{lawyer.experience} years experience</span>
                            </div>
                            {lawyer.officeAddress?.city && (
                              <div className="flex items-center gap-1.5">
                                <MapPin className="w-4 h-4 flex-shrink-0" />
                                <span className="truncate">{lawyer.officeAddress.city}</span>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 bg-gradient-to-r from-gold-400 to-orange-400 text-white px-3 py-1.5 rounded-full flex-shrink-0 ml-2">
                          <Star className="w-4 h-4 fill-current" />
                          <span className="font-bold text-sm">{lawyer.rating.average.toFixed(1)}</span>
                        </div>
                      </div>

                      {/* Specializations */}
                      <div className="mb-4">
                        <div className="flex flex-wrap gap-2">
                          {lawyer.specialization.slice(0, 2).map((spec, index) => (
                            <span
                              key={index}
                              className="px-3 py-1.5 bg-navy-50 text-navy-700 text-xs font-semibold rounded-lg border border-navy-100"
                            >
                              {spec}
                            </span>
                          ))}
                          {lawyer.specialization.length > 2 && (
                            <span className="px-3 py-1.5 bg-gray-100 text-gray-700 text-xs font-semibold rounded-lg">
                              +{lawyer.specialization.length - 2} more
                            </span>
                          )}
                        </div>
                      </div>

                      {/* About Preview */}
                      {lawyer.about && (
                        <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                          {lawyer.about}
                        </p>
                      )}

                      {/* Footer */}
                      <div className="pt-4 border-t border-gray-100">
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="text-xs text-gray-500 block mb-1">Consultation Fee</span>
                            <span className="text-xl font-bold text-navy-900">₹{lawyer.consultationFee}</span>
                          </div>
                          <div className="text-navy-600 group-hover:text-navy-800 font-semibold text-sm flex items-center gap-1">
                            <span>View Profile</span>
                            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {/* List View - Enhanced */}
            {viewMode === 'list' && (
              <div className="space-y-4 mb-8">
                {lawyers.map((lawyer) => (
                  <Link
                    key={lawyer._id}
                    to={`/client/lawyers/${lawyer._id}`}
                    className="group bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-xl hover:border-navy-200 transition-all p-6 flex flex-col md:flex-row gap-6"
                  >
                    {/* Avatar Circle */}
                    <div className="flex-shrink-0">
                      <div className="w-20 h-20 bg-gradient-to-br from-navy-600 to-navy-800 rounded-2xl flex items-center justify-center text-white text-2xl font-bold group-hover:scale-105 transition-transform">
                        {lawyer.userId?.fullName?.charAt(0).toUpperCase() || 'L'}
                      </div>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between mb-3 flex-wrap gap-3">
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-xl text-navy-900 mb-2 group-hover:text-navy-700 transition-colors">
                            {lawyer.userId?.fullName}
                          </h3>
                          <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-3">
                            <div className="flex items-center gap-1.5">
                              <Briefcase className="w-4 h-4" />
                              <span className="font-medium">{lawyer.experience} years exp.</span>
                            </div>
                            {lawyer.officeAddress?.city && (
                              <div className="flex items-center gap-1.5">
                                <MapPin className="w-4 h-4" />
                                <span>{lawyer.officeAddress.city}</span>
                              </div>
                            )}
                            <div className="flex items-center gap-1.5">
                              <Star className="w-4 h-4 text-gold-500 fill-current" />
                              <span className="font-semibold">{lawyer.rating.average.toFixed(1)}</span>
                              <span className="text-gray-500">({lawyer.rating.count} reviews)</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 bg-gradient-to-r from-gold-400 to-orange-400 text-white px-4 py-2 rounded-full">
                          <Star className="w-4 h-4 fill-current" />
                          <span className="font-bold">{lawyer.rating.average.toFixed(1)}</span>
                        </div>
                      </div>

                      <div className="mb-4">
                        <div className="flex flex-wrap gap-2">
                          {lawyer.specialization.map((spec, index) => (
                            <span
                              key={index}
                              className="px-3 py-1.5 bg-navy-50 text-navy-700 text-sm font-semibold rounded-lg border border-navy-100"
                            >
                              {spec}
                            </span>
                          ))}
                        </div>
                      </div>

                      {lawyer.about && (
                        <p className="text-gray-700 text-sm line-clamp-2 mb-4">{lawyer.about}</p>
                      )}

                      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Consultation Fee</p>
                          <p className="text-2xl font-bold text-navy-900">₹{lawyer.consultationFee}</p>
                        </div>
                        <button className="inline-flex items-center gap-2 bg-navy-900 text-white px-6 py-3 rounded-xl font-semibold hover:bg-navy-800 transition-all shadow-md hover:shadow-lg">
                          View Full Profile
                          <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </button>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {/* Pagination - Enhanced */}
            {pagination.pages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-8">
                <button
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page === 1}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border-2 border-gray-200 text-gray-700 rounded-xl font-semibold hover:border-navy-300 hover:bg-navy-50 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:border-gray-200 disabled:hover:bg-white transition-all"
                >
                  <ChevronLeft className="w-5 h-5" />
                  <span className="hidden sm:inline">Previous</span>
                </button>

                <div className="flex gap-1">
                  {[...Array(pagination.pages)].map((_, index) => {
                    const page = index + 1;
                    // Show first page, last page, current page, and pages around current
                    if (
                      page === 1 ||
                      page === pagination.pages ||
                      (page >= pagination.page - 1 && page <= pagination.page + 1)
                    ) {
                      return (
                        <button
                          key={page}
                          onClick={() => handlePageChange(page)}
                          className={`min-w-[44px] px-4 py-2.5 rounded-xl font-semibold transition-all ${
                            page === pagination.page
                              ? 'bg-navy-900 text-white shadow-md'
                              : 'bg-white border-2 border-gray-200 text-gray-700 hover:border-navy-300 hover:bg-navy-50'
                          }`}
                        >
                          {page}
                        </button>
                      );
                    } else if (
                      page === pagination.page - 2 ||
                      page === pagination.page + 2
                    ) {
                      return <span key={page} className="px-2 py-2.5 text-gray-400 font-bold">···</span>;
                    }
                    return null;
                  })}
                </div>

                <button
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page === pagination.pages}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border-2 border-gray-200 text-gray-700 rounded-xl font-semibold hover:border-navy-300 hover:bg-navy-50 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:border-gray-200 disabled:hover:bg-white transition-all"
                >
                  <span className="hidden sm:inline">Next</span>
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default LawyerList;
