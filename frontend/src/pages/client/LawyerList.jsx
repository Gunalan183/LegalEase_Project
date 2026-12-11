import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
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
  Loader2,
  Scale,
  X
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
  const [searchParams] = useSearchParams();
  const [lawyers, setLawyers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid'); // grid or list
  const [filters, setFilters] = useState(() => {
    const specializationParam = searchParams.get('specialization');
    return {
      specialization: specializationParam ? [specializationParam] : [],
      experience: searchParams.get('experience') || '',
      city: searchParams.get('city') || '',
      search: searchParams.get('search') || '',
      sortBy: searchParams.get('sortBy') || 'rating',
      page: 1,
      limit: 12
    };
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    pages: 0
  });
  const [showFilters, setShowFilters] = useState(false);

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

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchLawyers();
    }, 0);
    return () => clearTimeout(timeoutId);
  }, [filters]);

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

  const inputClass =
    'w-full pl-11 pr-4 py-3 border border-slate-200 rounded-xl bg-slate-50/50 text-slate-900 placeholder-slate-400 transition focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400 focus:bg-white';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-navy-50/40 to-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 text-white px-6 py-6 sm:px-10 sm:py-8 mb-8 shadow-xl shadow-navy-900/20">
          <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-gold-500/15 blur-3xl" />
          <div className="absolute -bottom-20 left-1/4 w-56 h-56 rounded-full bg-white/5 blur-3xl" />

          <div className="relative flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gold-500 flex items-center justify-center shadow-lg shadow-gold-500/30 flex-shrink-0">
              <Scale className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Find Your Legal Expert</h1>
              <p className="text-navy-100/80 text-sm mt-1">Browse verified lawyers and book consultations with confidence</p>
            </div>
          </div>
        </div>

        {/* Search and Controls */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 sm:p-5 mb-6">
          <div className="flex flex-col lg:flex-row gap-3">
            {/* Search Bar */}
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                placeholder="Search by lawyer name, specialization..."
                className={inputClass}
              />
            </div>

            {/* Sort */}
            <select
              value={filters.sortBy}
              onChange={(e) => handleFilterChange('sortBy', e.target.value)}
              className="px-4 py-3 border border-slate-200 rounded-xl bg-slate-50/50 text-slate-900 font-medium min-w-[180px] transition focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400 focus:bg-white cursor-pointer"
            >
              <option value="rating">Highest Rated</option>
              <option value="experience">Most Experienced</option>
              <option value="name">Name (A-Z)</option>
              <option value="newest">Newest</option>
            </select>

            {/* Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm transition-all ${
                showFilters
                  ? 'bg-navy-800 text-white shadow-md shadow-navy-900/20'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <Filter className="w-4 h-4" />
              <span>Filters</span>
              {activeFiltersCount > 0 && (
                <span className="bg-gold-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {activeFiltersCount}
                </span>
              )}
            </button>

            {/* View Mode Toggle */}
            <div className="flex border border-slate-200 rounded-xl overflow-hidden bg-slate-50/50">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-3 transition-all ${
                  viewMode === 'grid'
                    ? 'bg-navy-800 text-white'
                    : 'text-slate-500 hover:bg-slate-100'
                }`}
                title="Grid View"
              >
                <Grid className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-3 transition-all ${
                  viewMode === 'list'
                    ? 'bg-navy-800 text-white'
                    : 'text-slate-500 hover:bg-slate-100'
                }`}
                title="List View"
              >
                <ListIcon className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 sm:p-6 mb-6">
            <div className="flex justify-between items-center mb-5">
              <div>
                <h3 className="text-lg font-bold text-navy-900">Filter Results</h3>
                <p className="text-sm text-slate-500">Narrow down your search</p>
              </div>
              {activeFiltersCount > 0 && (
                <button
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1.5 text-sm text-red-600 hover:text-red-700 font-semibold transition-colors"
                >
                  <X className="w-4 h-4" />
                  Clear All
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Specialization */}
              <div>
                <label className="block text-sm font-bold text-navy-900 mb-3">
                  Practice Area
                  {filters.specialization.length > 0 && (
                    <span className="ml-2 text-xs bg-navy-100 text-navy-700 px-2 py-1 rounded-full">
                      {filters.specialization.length} selected
                    </span>
                  )}
                </label>
                <div className="space-y-1 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
                  {SPECIALIZATIONS.map(spec => (
                    <label
                      key={spec}
                      className="flex items-center gap-3 cursor-pointer p-2 rounded-lg hover:bg-slate-50 transition-colors group"
                    >
                      <input
                        type="checkbox"
                        checked={filters.specialization.includes(spec)}
                        onChange={() => handleSpecializationToggle(spec)}
                        className="w-4 h-4 text-navy-700 border-slate-300 rounded focus:ring-gold-400"
                      />
                      <span className="text-sm text-slate-600 group-hover:text-navy-900 transition-colors">
                        {spec}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Experience */}
              <div>
                <label className="block text-sm font-bold text-navy-900 mb-3">
                  Experience Level
                </label>
                <div className="space-y-2">
                  <select
                    value={filters.experience}
                    onChange={(e) => handleFilterChange('experience', e.target.value)}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-slate-50/50 text-slate-900 font-medium transition focus:outline-none focus:ring-2 focus:ring-gold-400/50 focus:border-gold-400 focus:bg-white cursor-pointer"
                  >
                    <option value="">Any Experience</option>
                    <option value="0-5">Starting Out (0-5 years)</option>
                    <option value="5-10">Experienced (5-10 years)</option>
                    <option value="10-20">Senior (10-20 years)</option>
                    <option value="20-70">Expert (20+ years)</option>
                  </select>
                </div>
                <p className="text-xs text-slate-400 mt-2">More experience often means specialized expertise</p>
              </div>

              {/* City */}
              <div>
                <label className="block text-sm font-bold text-navy-900 mb-3">
                  Location
                </label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                  <input
                    type="text"
                    value={filters.city}
                    onChange={(e) => handleFilterChange('city', e.target.value)}
                    placeholder="Enter city name"
                    className={inputClass}
                  />
                </div>
                <p className="text-xs text-slate-400 mt-2">Find lawyers near you for in-person consultations</p>
              </div>
            </div>
          </div>
        )}

        {/* Results */}
        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm py-20 flex flex-col items-center justify-center">
            <Loader2 className="w-10 h-10 animate-spin text-navy-700 mb-4" />
            <p className="text-slate-500 font-medium">Finding the best lawyers for you...</p>
          </div>
        ) : lawyers.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-12 text-center">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Briefcase className="w-10 h-10 text-slate-400" />
            </div>
            <h3 className="text-2xl font-bold text-navy-900 mb-2">No Lawyers Found</h3>
            <p className="text-slate-500 mb-6 max-w-md mx-auto">
              We couldn't find any lawyers matching your criteria. Try adjusting your filters or search terms.
            </p>
            <button
              onClick={clearFilters}
              className="inline-flex items-center gap-2 bg-navy-800 hover:bg-navy-900 text-white px-6 py-3 rounded-xl font-semibold transition-all shadow-md hover:shadow-lg"
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <>
            {/* Results Count */}
            <div className="mb-6 flex items-center justify-between flex-wrap gap-2">
              <p className="text-slate-600">
                Showing <span className="font-bold text-navy-900">{lawyers.length}</span> of{' '}
                <span className="font-bold text-navy-900">{pagination.total}</span> verified lawyers
              </p>
              {activeFiltersCount > 0 && (
                <button
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-navy-900 font-medium transition-colors"
                >
                  <span>{activeFiltersCount} active filter{activeFiltersCount > 1 ? 's' : ''}</span>
                  <X className="w-3.5 h-3.5 text-red-500" />
                </button>
              )}
            </div>

            {/* Grid View */}
            {viewMode === 'grid' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
                {lawyers.map((lawyer) => (
                  <Link
                    key={lawyer._id}
                    to={`/client/lawyers/${lawyer._id}`}
                    className="group bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-lg hover:border-navy-200 transition-all overflow-hidden"
                  >
                    <div className="p-5">
                      {/* Header */}
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-lg text-navy-900 mb-2 group-hover:text-navy-700 transition-colors truncate">
                            {lawyer.userId?.fullName}
                          </h3>
                          <div className="flex flex-col gap-1.5 text-sm text-slate-500">
                            <div className="flex items-center gap-1.5">
                              <Briefcase className="w-4 h-4 flex-shrink-0 text-slate-400" />
                              <span>{lawyer.experience} years experience</span>
                            </div>
                            {lawyer.officeAddress?.city && (
                              <div className="flex items-center gap-1.5">
                                <MapPin className="w-4 h-4 flex-shrink-0 text-slate-400" />
                                <span className="truncate">{lawyer.officeAddress.city}</span>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 bg-gradient-to-r from-gold-400 to-orange-400 text-white px-2.5 py-1 rounded-full flex-shrink-0 ml-2">
                          <Star className="w-3.5 h-3.5 fill-current" />
                          <span className="font-bold text-sm">{lawyer.rating.average.toFixed(1)}</span>
                        </div>
                      </div>

                      {/* Specializations */}
                      <div className="mb-4">
                        <div className="flex flex-wrap gap-1.5">
                          {lawyer.specialization.slice(0, 2).map((spec, index) => (
                            <span
                              key={index}
                              className="px-2.5 py-1 bg-navy-50 text-navy-700 text-xs font-semibold rounded-lg border border-navy-100"
                            >
                              {spec}
                            </span>
                          ))}
                          {lawyer.specialization.length > 2 && (
                            <span className="px-2.5 py-1 bg-slate-100 text-slate-600 text-xs font-semibold rounded-lg">
                              +{lawyer.specialization.length - 2} more
                            </span>
                          )}
                        </div>
                      </div>

                      {/* About Preview */}
                      {lawyer.about && (
                        <p className="text-sm text-slate-500 mb-4 line-clamp-2">
                          {lawyer.about}
                        </p>
                      )}

                      {/* Footer */}
                      <div className="pt-4 border-t border-slate-100">
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="text-xs text-slate-400 block mb-0.5">Consultation Fee</span>
                            <span className="text-xl font-bold text-navy-900">₹{lawyer.consultationFee}</span>
                          </div>
                          <div className="text-navy-700 group-hover:text-navy-900 font-semibold text-sm flex items-center gap-1">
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

            {/* List View */}
            {viewMode === 'list' && (
              <div className="space-y-4 mb-8">
                {lawyers.map((lawyer) => (
                  <Link
                    key={lawyer._id}
                    to={`/client/lawyers/${lawyer._id}`}
                    className="group bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-lg hover:border-navy-200 transition-all p-5 flex flex-col md:flex-row gap-5"
                  >
                    {/* Avatar */}
                    <div className="flex-shrink-0">
                      <div className="w-20 h-20 bg-gradient-to-br from-navy-700 to-navy-900 rounded-2xl flex items-center justify-center text-white text-2xl font-bold group-hover:scale-105 transition-transform">
                        {lawyer.userId?.fullName?.charAt(0).toUpperCase() || 'L'}
                      </div>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between mb-3 flex-wrap gap-3">
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-xl text-navy-900 mb-2 group-hover:text-navy-700 transition-colors">
                            {lawyer.userId?.fullName}
                          </h3>
                          <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-slate-500 mb-3">
                            <div className="flex items-center gap-1.5">
                              <Briefcase className="w-4 h-4 text-slate-400" />
                              <span className="font-medium">{lawyer.experience} years exp.</span>
                            </div>
                            {lawyer.officeAddress?.city && (
                              <div className="flex items-center gap-1.5">
                                <MapPin className="w-4 h-4 text-slate-400" />
                                <span>{lawyer.officeAddress.city}</span>
                              </div>
                            )}
                            <div className="flex items-center gap-1.5">
                              <Star className="w-4 h-4 text-gold-500 fill-current" />
                              <span className="font-semibold">{lawyer.rating.average.toFixed(1)}</span>
                              <span className="text-slate-400">({lawyer.rating.count} reviews)</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 bg-gradient-to-r from-gold-400 to-orange-400 text-white px-3 py-1.5 rounded-full">
                          <Star className="w-4 h-4 fill-current" />
                          <span className="font-bold">{lawyer.rating.average.toFixed(1)}</span>
                        </div>
                      </div>

                      <div className="mb-4">
                        <div className="flex flex-wrap gap-1.5">
                          {lawyer.specialization.map((spec, index) => (
                            <span
                              key={index}
                              className="px-2.5 py-1 bg-navy-50 text-navy-700 text-xs font-semibold rounded-lg border border-navy-100"
                            >
                              {spec}
                            </span>
                          ))}
                        </div>
                      </div>

                      {lawyer.about && (
                        <p className="text-slate-500 text-sm line-clamp-2 mb-4">{lawyer.about}</p>
                      )}

                      <div className="flex items-center justify-between pt-4 border-t border-slate-100 flex-wrap gap-3">
                        <div>
                          <p className="text-xs text-slate-400 mb-0.5">Consultation Fee</p>
                          <p className="text-2xl font-bold text-navy-900">₹{lawyer.consultationFee}</p>
                        </div>
                        <button className="inline-flex items-center gap-2 bg-navy-800 hover:bg-navy-900 text-white px-5 py-2.5 rounded-xl font-semibold transition-all shadow-md hover:shadow-lg text-sm">
                          View Full Profile
                          <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </button>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-8">
                <button
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page === 1}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 text-slate-600 rounded-xl font-semibold hover:border-navy-300 hover:bg-navy-50 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:border-slate-200 disabled:hover:bg-white transition-all"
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
                              ? 'bg-navy-800 text-white shadow-md'
                              : 'bg-white border border-slate-200 text-slate-600 hover:border-navy-300 hover:bg-navy-50'
                          }`}
                        >
                          {page}
                        </button>
                      );
                    } else if (
                      page === pagination.page - 2 ||
                      page === pagination.page + 2
                    ) {
                      return <span key={page} className="px-2 py-2.5 text-slate-400 font-bold">···</span>;
                    }
                    return null;
                  })}
                </div>

                <button
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page === pagination.pages}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 text-slate-600 rounded-xl font-semibold hover:border-navy-300 hover:bg-navy-50 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:border-slate-200 disabled:hover:bg-white transition-all"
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
