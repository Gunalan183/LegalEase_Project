const StatCard = ({ icon: Icon, label, value, hint, accent = 'navy' }) => {
  const tones = {
    navy: 'bg-navy-100 text-navy-700',
    gold: 'bg-gold-100 text-gold-700',
    green: 'bg-green-100 text-green-700',
    blue: 'bg-blue-100 text-blue-700'
  };

  return (
    <div className="card">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500">{label}</p>
          <p className="text-3xl font-bold text-navy-900 mt-1">{value}</p>
          {hint && <p className="text-xs text-gray-500 mt-2">{hint}</p>}
        </div>
        <div className={`p-3 rounded-xl ${tones[accent] || tones.navy}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
};

export default StatCard;
