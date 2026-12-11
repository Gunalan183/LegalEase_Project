import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MapPin, Search, Star } from 'lucide-react';
import toast from 'react-hot-toast';
import { getLawyers, lawyerConstants } from '../../services/lawyerService';

const EXPERIENCE_OPTIONS = [
  { label: 'Any experience', value: '' },
  { label: '0+ years', value: 0 },
  { label: '5+ years', value: 5 },
  { label: '10+ years', value: 10 },
  { label: '15+ years', value: 15 }
];

const Lawyers = () => {
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('search') || '');
  const [specialization, setSpecialization] = useState(searchParams.get('specialization') || '');
  const [city, setCity] = useState(searchParams.get('city') || '');
  const [experience, setExperience] = useState(searchParams.get('experience') || '');
  const [lawyers, setLawyers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setQuery(searchParams.get('search') || '');
    setSpecialization(searchParams.get('specialization') || '');
    setCity(searchParams.get('city') || '');
    setExperience(searchParams.get('experience') || '');
  }, [searchParams]);

  useEffect(() => {
    const loadLawyers = async () => {
      setLoading(true);
      const result = await getLawyers({
        search: query,
        specialization,
        city,
        minExperience: experience === '' ? undefined : experience
      });
      setLawyers(result.lawyers);
      if (!result.success) toast(result.message);
      setLoading(false);
    };

    const timer = setTimeout(loadLawyers, query ? 300 : 0);
    return () => clearTimeout(timer);
  }, [query, specialization, city, experience]);

  const cities = useMemo(() => [...new Set(lawyers.map((lawyer) => lawyer.city).filter(Boolean))], [lawyers]);
  const specializations = lawyerConstants.SPECIALIZATIONS;

  return (
    <div className="min-h-screen bg-gray-50">
      <section className="bg-navy-900 text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-3">Find a Verified Lawyer</h1>
          <p className="text-gray-300 max-w-2xl">
            Search by name, city, practice area, or experience and review verified professional profiles.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="card mb-8 grid md:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="relative xl:col-span-2">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
            <input
              className="input-field pl-9"
              placeholder="Search name, city, or bar council number"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <select className="input-field" value={specialization} onChange={(e) => setSpecialization(e.target.value)}>
            <option value="">All specializations</option>
            {specializations.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-3">
            <select className="input-field" value={city} onChange={(e) => setCity(e.target.value)}>
              <option value="">All cities</option>
              {cities.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <select className="input-field" value={experience} onChange={(e) => setExperience(e.target.value)}>
              {EXPERIENCE_OPTIONS.map((item) => (
                <option key={item.label} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <p className="text-sm text-gray-500 mb-4">
          {loading ? 'Loading lawyers...' : `${lawyers.length} lawyers found`}
        </p>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {lawyers.map((lawyer) => (
            <div key={lawyer.id} className="card flex flex-col">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h2 className="text-lg font-semibold text-navy-900">{lawyer.name}</h2>
                  <p className="text-sm text-gray-500">{lawyer.specialization?.join(' · ') || 'General practice'}</p>
                </div>
                <div className="flex items-center text-gold-600 text-sm font-medium">
                  <Star className="w-4 h-4 fill-gold-500 mr-1" />
                  {lawyer.rating?.toFixed?.(1) ?? lawyer.rating}
                </div>
              </div>
              <p className="text-sm text-gray-600 flex items-center gap-1 mb-3">
                <MapPin className="w-4 h-4" />
                {lawyer.city}{lawyer.state ? `, ${lawyer.state}` : ''}
              </p>
              <p className="text-sm text-gray-600 mb-2">{lawyer.experience ?? 0} years experience</p>
              <p className="text-sm text-gray-600 mb-4 line-clamp-3">{lawyer.about}</p>
              <div className="mt-auto flex items-center justify-between">
                <p className="font-semibold text-navy-900">₹{lawyer.consultationFee}</p>
                <Link to={`/lawyers/${lawyer.id}`} className="btn-primary text-sm">
                  View profile
                </Link>
              </div>
            </div>
          ))}
        </div>

        {!loading && lawyers.length === 0 && (
          <div className="card text-center text-gray-600 py-12">
            No verified lawyers match your search. Try another specialization or city.
          </div>
        )}
      </div>
    </div>
  );
};

export default Lawyers;
