import { useState, useEffect, useMemo } from 'react';

const STORAGE_KEY = 'sonik_kent_field_logs_v1';

const CATEGORIES = {
  deniz: { label: 'Deniz / Vapur', bg: 'bg-[#054ff0]', text: 'text-[#fcf7f5]' },
  rayli: { label: 'Raylı Sistem', bg: 'bg-[#dcfc75]', text: 'text-[#000000]' },
  kentsel: { label: 'Kentsel Yankı', bg: 'bg-[#e1d2f3]', text: 'text-[#000000]' },
  doga: { label: 'Rüzgâr & Doğa', bg: 'bg-[#fcf7f5]', text: 'text-[#000000]' },
  mekanik: { label: 'Mekanik Uğultu', bg: 'bg-[#000000]', text: 'text-[#fcf7f5]' },
};

const INITIAL_LOGS = [
  {
    id: 'SK-001',
    district: 'Karaköy İskelesi',
    coordinates: '41.0225° N, 28.9760° E',
    date: '2026-12-08',
    decibel: 72,
    category: 'deniz',
    dominantSound: 'Vapur düdüğü ve halat gıcırtısı',
    notes: 'Düşük frekanslı motor titreşimi suya yansıyor. Martı sesleri 2.5 kHz bandında keskin pik yapıyor.',
  },
  {
    id: 'SK-002',
    district: 'Galata / Yüksek Kaldırım',
    coordinates: '41.0256° N, 28.9741° E',
    date: '2026-12-09',
    decibel: 64,
    category: 'kentsel',
    dominantSound: 'Taş cephelerden seken ayak sesleri',
    notes: 'Dar sokak morfolojisi nedeniyle ani sessizlik cepleri ve yüksek yankılanma süresi gözlemlendi.',
  },
  {
    id: 'SK-003',
    district: 'Kadıköy – Moda Sahili',
    coordinates: '40.9801° N, 29.0254° E',
    date: '2026-12-10',
    decibel: 58,
    category: 'doga',
    dominantSound: 'Geniş bantlı rüzgâr ve kıyı dalgası',
    notes: 'Açık alan akustiği; uzak şehir uğultusu (125 Hz) arka planda sabit bir taban oluşturuyor.',
  },
];

export default function App() {
  const [logs, setLogs] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_LOGS;
    } catch {
      return INITIAL_LOGS;
    }
  });

  const [district, setDistrict] = useState('');
  const [coordinates, setCoordinates] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [decibel, setDecibel] = useState(65);
  const [category, setCategory] = useState('deniz');
  const [dominantSound, setDominantSound] = useState('');
  const [notes, setNotes] = useState('');

  const [filterCategory, setFilterCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
  }, [logs]);

  const handleAddLog = (e) => {
    e.preventDefault();
    if (!district.trim() || !dominantSound.trim()) return;

    const newEntry = {
      id: `SK-${String(logs.length + 1).padStart(3, '0')}`,
      district: district.trim(),
      coordinates: coordinates.trim() || '41.0082° N, 28.9784° E',
      date,
      decibel: Number(decibel),
      category,
      dominantSound: dominantSound.trim(),
      notes: notes.trim() || 'Saha gözlemi kaydedildi.',
    };

    setLogs([newEntry, ...logs]);
    setDistrict('');
    setCoordinates('');
    setDominantSound('');
    setNotes('');
  };

  const handleDelete = (id) => {
    setLogs(logs.filter((item) => item.id !== id));
  };

  const handleExportJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(logs, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', 'sonik_kent_akustik_veri.json');
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const filteredLogs = useMemo(() => {
    return logs.filter((item) => {
      const matchesCat = filterCategory === 'all' || item.category === filterCategory;
      const matchesSearch =
        item.district.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.dominantSound.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.notes.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCat && matchesSearch;
    });
  }, [logs, filterCategory, searchQuery]);

  const stats = useMemo(() => {
    if (logs.length === 0) return { count: 0, avgDb: 0, maxDistrict: '-' };
    const totalDb = logs.reduce((acc, item) => acc + item.decibel, 0);
    const loudest = [...logs].sort((a, b) => b.decibel - a.decibel)[0];
    return {
      count: logs.length,
      avgDb: Math.round(totalDb / logs.length),
      maxDistrict: `${loudest.district} (${loudest.decibel} dBA)`,
    };
  }, [logs]);

  return (
    <div className="min-h-screen bg-[#fcf7f5] text-[#000000] p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Üst Başlık */}
        <header className="border-2 border-[#000000] bg-[#fcf7f5] p-6 shadow-[6px_6px_0px_#000000] flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="inline-block bg-[#054ff0] text-[#fcf7f5] font-mono-tech text-xs px-2.5 py-1 mb-2 uppercase tracking-wider">
              URBAN SOUNDSCAPE LOG // V1.0
            </div>
            <h1 className="text-2xl md:text-4xl font-bold tracking-tight">
              SONİK KENT
            </h1>
            <p className="text-sm md:text-base mt-1 text-neutral-800">
              Kentsel Ses Ekolojisi & Binaural Saha Kaydı Not Defteri
            </p>
          </div>
          <button
            onClick={handleExportJSON}
            className="self-start md:self-center border-2 border-[#000000] bg-[#dcfc75] hover:bg-[#054ff0] hover:text-[#fcf7f5] transition-colors px-4 py-2 font-mono-tech text-xs font-semibold shadow-[3px_3px_0px_#000000] cursor-pointer"
          >
            [JSON VERİSİNİ İNDİR]
          </button>
        </header>

        {/* Özet İstatistik Kartları */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="border-2 border-[#000000] bg-[#e1d2f3] p-4 shadow-[4px_4px_0px_#000000]">
            <span className="font-mono-tech text-xs uppercase block">Toplam Saha Kaydı</span>
            <span className="text-3xl font-bold mt-1 block">{stats.count} Nokta</span>
          </div>
          <div className="border-2 border-[#000000] bg-[#dcfc75] p-4 shadow-[4px_4px_0px_#000000]">
            <span className="font-mono-tech text-xs uppercase block">Ortalama Ses Şiddeti</span>
            <span className="text-3xl font-bold mt-1 block">{stats.avgDb} dBA</span>
          </div>
          <div className="border-2 border-[#000000] bg-[#054ff0] text-[#fcf7f5] p-4 shadow-[4px_4px_0px_#000000]">
            <span className="font-mono-tech text-xs uppercase block">En Yüksek Eşik</span>
            <span className="text-lg font-bold mt-2 block truncate">{stats.maxDistrict}</span>
          </div>
        </section>

        {/* Ana İçerik: Sol Form + Sağ Kayıt Listesi */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Yeni Kayıt Formu */}
          <form
            onSubmit={handleAddLog}
            className="lg:col-span-5 border-2 border-[#000000] bg-[#fcf7f5] p-5 shadow-[6px_6px_0px_#000000] space-y-4"
          >
            <h2 className="text-lg font-bold border-b-2 border-[#000000] pb-2">
              + Yeni Akustik Saha Kaydı
            </h2>

            <div>
              <label className="block font-mono-tech text-xs font-semibold mb-1">
                SEMT / KONUM *
              </label>
              <input
                type="text"
                required
                placeholder="Örn: Beşiktaş İskelesi"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full border-2 border-[#000000] bg-white px-3 py-2 text-sm focus:outline-none focus:bg-[#e1d2f3]/30"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-mono-tech text-xs font-semibold mb-1">
                  TARİH
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full border-2 border-[#000000] bg-white px-3 py-2 text-sm font-mono-tech"
                />
              </div>
              <div>
                <label className="block font-mono-tech text-xs font-semibold mb-1">
                  DESİBEL ({decibel} dBA)
                </label>
                <input
                  type="range"
                  min="30"
                  max="105"
                  value={decibel}
                  onChange={(e) => setDecibel(e.target.value)}
                  className="w-full accent-[#054ff0] mt-2 cursor-pointer"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-mono-tech text-xs font-semibold mb-1">
                  SES EKOLOJİSİ SINIFI
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full border-2 border-[#000000] bg-white px-2.5 py-2 text-sm"
                >
                  {Object.entries(CATEGORIES).map(([key, val]) => (
                    <option key={key} value={key}>
                      {val.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-mono-tech text-xs font-semibold mb-1">
                  KOORDİNAT (OPSİYONEL)
                </label>
                <input
                  type="text"
                  placeholder="41.0422° N, 29.0067° E"
                  value={coordinates}
                  onChange={(e) => setCoordinates(e.target.value)}
                  className="w-full border-2 border-[#000000] bg-white px-3 py-2 text-sm font-mono-tech"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono-tech text-xs font-semibold mb-1">
                BASKIN SES İMZASI *
              </label>
              <input
                type="text"
                required
                placeholder="Örn: Tramvay çanı ve yağmur sesi"
                value={dominantSound}
                onChange={(e) => setDominantSound(e.target.value)}
                className="w-full border-2 border-[#000000] bg-white px-3 py-2 text-sm focus:outline-none focus:bg-[#e1d2f3]/30"
              />
            </div>

            <div>
              <label className="block font-mono-tech text-xs font-semibold mb-1">
                MEKÂNSAL & SPEKTRAL NOTLAR
              </label>
              <textarea
                rows="3"
                placeholder="Frekans yoğunluğu, cephe yankısı veya atmosfer gözlemi..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full border-2 border-[#000000] bg-white px-3 py-2 text-sm focus:outline-none focus:bg-[#e1d2f3]/30"
              />
            </div>

            <button
              type="submit"
              className="w-full border-2 border-[#000000] bg-[#054ff0] text-[#fcf7f5] hover:bg-[#000000] transition-colors py-2.5 font-semibold text-sm shadow-[4px_4px_0px_#000000] cursor-pointer"
            >
              KAYDI ARŞİVE EKLE
            </button>
          </form>

          {/* Sağ Taraf: Filtreleme ve Kayıt Kartları */}
          <div className="lg:col-span-7 space-y-4">
            {/* Arama ve Kategori Filtresi */}
            <div className="border-2 border-[#000000] bg-[#fcf7f5] p-4 shadow-[4px_4px_0px_#000000] space-y-3">
              <input
                type="text"
                placeholder="Semt, ses türü veya notlarda ara..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full border-2 border-[#000000] bg-white px-3 py-2 text-sm"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setFilterCategory('all')}
                  className={`border-2 border-[#000000] px-2.5 py-1 font-mono-tech text-xs cursor-pointer ${
                    filterCategory === 'all' ? 'bg-[#000000] text-[#fcf7f5]' : 'bg-white'
                  }`}
                >
                  TÜMÜ ({logs.length})
                </button>
                {Object.entries(CATEGORIES).map(([key, val]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setFilterCategory(key)}
                    className={`border-2 border-[#000000] px-2.5 py-1 font-mono-tech text-xs cursor-pointer ${
                      filterCategory === key ? `${val.bg} ${val.text} font-bold` : 'bg-white'
                    }`}
                  >
                    {val.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Kayıt Listesi */}
            {filteredLogs.length === 0 ? (
              <div className="border-2 border-[#000000] bg-white p-8 text-center font-mono-tech text-sm">
                Eşleşen saha kaydı bulunamadı.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredLogs.map((item) => {
                  const badge = CATEGORIES[item.category] || CATEGORIES.kentsel;
                  return (
                    <article
                      key={item.id}
                      className="border-2 border-[#000000] bg-white p-5 shadow-[5px_5px_0px_#000000] transition-transform hover:-translate-y-0.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-300 pb-3">
                        <div className="flex items-center gap-2">
                          <span className="font-mono-tech text-xs bg-[#000000] text-[#fcf7f5] px-2 py-0.5">
                            {item.id}
                          </span>
                          <span
                            className={`border border-[#000000] px-2.5 py-0.5 font-mono-tech text-xs font-semibold ${badge.bg} ${badge.text}`}
                          >
                            {badge.label}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 font-mono-tech text-xs">
                          <span>{item.date}</span>
                          <span className="bg-[#dcfc75] border border-[#000000] px-2 py-0.5 font-bold">
                            {item.decibel} dBA
                          </span>
                          <button
                            onClick={() => handleDelete(item.id)}
                            className="text-red-600 hover:underline font-bold cursor-pointer"
                            title="Kaydı Sil"
                          >
                            [SİL]
                          </button>
                        </div>
                      </div>

                      <div className="mt-3">
                        <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between">
                          <h3 className="text-lg font-bold">{item.district}</h3>
                          <span className="font-mono-tech text-xs text-neutral-600">
                            {item.coordinates}
                          </span>
                        </div>
                        <p className="text-sm font-semibold text-[#054ff0] mt-1">
                          Baskın Ses: {item.dominantSound}
                        </p>
                        <p className="text-sm text-neutral-800 mt-2 leading-relaxed">
                          {item.notes}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}