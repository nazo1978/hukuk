import React, { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const YargitaySearchPage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [searchParams, setSearchParams] = useState({
        aranan: '',
        esasYil: '',
        esasIlkSiraNo: '',
        esasSonSiraNo: '',
        kararYil: '',
        kararIlkSiraNo: '',
        kararSonSiraNo: '',
        baslangicTarihi: '',
        bitisTarihi: '',
        birimYrgKurulDaire: '',
        birimYrgHukukDaire: '',
        birimYrgCezaDaire: '',
        siralama: '3', // Default: Karar Tarihi
        siralamaDirection: 'desc',
        useAndLogic: false,
        pageSize: '50',
        pageNumber: 1
    });

    const [results, setResults] = useState([]);
    const [totalResults, setTotalResults] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [selectedDecision, setSelectedDecision] = useState(null);
    const [selectedId, setSelectedId] = useState(null);
    const [fetchingDecision, setFetchingDecision] = useState(false);

    const chambers_hukuk = Array.from({ length: 23 }, (_, i) => i + 1);
    const chambers_ceza = Array.from({ length: 23 }, (_, i) => i + 1);
    const boards = [
        { id: '0', name: 'Hukuk Genel Kurulu' },
        { id: '1', name: 'Ceza Genel Kurulu' },
        { id: '2', name: 'Ceza Daireleri Başkanlar Kurulu' },
        { id: '3', name: 'Hukuk Daireleri Başkanlar Kurulu' },
        { id: '4', name: 'Büyük Genel Kurulu' }
    ];

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;

        setSearchParams(prev => {
            let newState = {
                ...prev,
                [name]: type === 'checkbox' ? checked : value
            };

            // Clear competing unit selections
            if (name === 'birimYrgKurulDaire' && value !== '') {
                newState.birimYrgHukukDaire = '';
                newState.birimYrgCezaDaire = '';
            } else if (name === 'birimYrgHukukDaire' && value !== '') {
                newState.birimYrgKurulDaire = '';
                newState.birimYrgCezaDaire = '';
            } else if (name === 'birimYrgCezaDaire' && value !== '') {
                newState.birimYrgKurulDaire = '';
                newState.birimYrgHukukDaire = '';
            }

            return newState;
        });
    };

    const handleSearch = async (e, isLoadMore = false) => {
        if (e) e.preventDefault();
        setLoading(true);
        setError(null);
        if (!isLoadMore) {
            setSelectedDecision(null);
            setResults([]);
        }

        try {
            const token = localStorage.getItem('token');
            const currentPage = isLoadMore ? searchParams.pageNumber + 1 : 1;

            const dataToSend = {
                ...searchParams,
                pageNumber: currentPage
            };

            // Update page number in params for next load more
            if (isLoadMore) {
                setSearchParams(prev => ({ ...prev, pageNumber: currentPage }));
            } else {
                setSearchParams(prev => ({ ...prev, pageNumber: 1 }));
            }

            // Apply AND logic formatting if requested
            if (searchParams.useAndLogic && searchParams.aranan) {
                const words = searchParams.aranan.trim().split(/\s+/).filter(w => w.length > 0);
                if (words.length > 1) {
                    dataToSend.aranan = words.map(w => w.startsWith('+') ? w : `+"${w}"`).join(' ');
                } else if (words.length === 1 && !words[0].startsWith('+')) {
                    dataToSend.aranan = `+"${words[0]}"`;
                }
            }

            const response = await axios.post('/yargitay/search', dataToSend, {
                headers: { Authorization: `Bearer ${token}` },
                timeout: 30000
            });

            if (response.data.success) {
                const newResults = response.data.data.data || [];
                setResults(prev => isLoadMore ? [...prev, ...newResults] : newResults);
                setTotalResults(response.data.data.recordsTotal || 0);
            } else {
                setError('Arama sırasında bir hata oluştu.');
            }
        } catch (err) {
            console.error('Yargıtay arama hatası:', err);
            if (err.response?.status === 429) {
                setError('Yargıtay çok fazla istek gönderdiğiniz için geçici olarak engelledi. Lütfen birkaç dakika bekleyin.');
            } else {
                setError('Bağlantı hatası veya yetkisiz erişim.');
            }
        } finally {
            setLoading(false);
        }
    };

    const fetchDecisionContent = async (id) => {
        setSelectedId(id);
        setFetchingDecision(true);
        setError(null);
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`/yargitay/decision?id=${id}`, {
                headers: { Authorization: `Bearer ${token}` },
                timeout: 30000
            });

            if (response.data.success) {
                setSelectedDecision(response.data.data.data);
                setTimeout(() => {
                    document.getElementById('decision-content')?.scrollIntoView({ behavior: 'smooth' });
                }, 100);
            }
        } catch (err) {
            console.error('Karar getirme hatası:', err);
            setError('Karar metni yüklenemedi.');
        } finally {
            setFetchingDecision(false);
        }
    };

    const downloadPdf = async (id) => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`/yargitay/download-pdf?id=${id}`, {
                headers: { Authorization: `Bearer ${token}` },
                timeout: 30000
            });

            if (response.data.html) {
                const printWindow = window.open('', '_blank');
                printWindow.document.write(`
                  <html>
                    <head><title>Yargıtay Kararı</title></head>
                    <body style="font-family: Arial; padding: 20px;">${response.data.html}</body>
                  </html>
                `);
                printWindow.document.close();
                printWindow.print();
            }
        } catch (err) {
            console.error('Download error:', err);
            alert('İndirme sırasında bir hata oluştu.');
        }
    };

    return (
        <div className="min-h-screen bg-[#F0F2F5]">
            <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center">
                        <button onClick={() => navigate('/dashboard')} className="mr-4 p-2 rounded-full hover:bg-gray-100 transition-colors text-gray-600">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                            </svg>
                        </button>
                        <h1 className="text-xl font-bold text-gray-800 flex items-center">
                            <span className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-xl flex items-center justify-center mr-3 text-white shadow-lg shadow-indigo-200">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                            </span>
                            Yargıtay Gelişmiş İçtihat Arama
                        </h1>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto py-8 px-6">
                {/* Advanced Search Form */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-8 transition-all hover:shadow-md">
                    <div className="bg-indigo-50/50 px-8 py-4 border-b border-indigo-100">
                        <h3 className="text-sm font-semibold text-indigo-900 uppercase tracking-wider flex items-center">
                            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M9 9a2 2 0 114 0 2 2 0 01-4 0z" />
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a4 4 0 00-3.446 6.032l-2.261 2.26a1 1 0 101.414 1.415l2.261-2.261A4 4 0 1011 5z" clipRule="evenodd" />
                            </svg>
                            Arama Kriterleri
                        </h3>
                    </div>

                    <form onSubmit={handleSearch} className="p-8 space-y-8">
                        <div className="grid grid-cols-1 gap-6">
                            <div className="relative group">
                                <label className="block text-sm font-bold text-gray-700 mb-2 ml-1">Aranacak Kelime veya İbare</label>
                                <div className="relative">
                                    <input
                                        type="text"
                                        name="aranan"
                                        value={searchParams.aranan}
                                        onChange={handleInputChange}
                                        className="w-full pl-12 pr-4 py-4 bg-gray-50 border-gray-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all text-gray-800 placeholder-gray-400 font-medium"
                                        placeholder="Dosya içeriğinde geçmesini istediğiniz kelimeleri yazın..."
                                    />
                                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-600 transition-colors">
                                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                                        </svg>
                                    </div>
                                </div>
                                <div className="flex items-center mt-3 ml-2">
                                    <input
                                        id="useAndLogic"
                                        name="useAndLogic"
                                        type="checkbox"
                                        checked={searchParams.useAndLogic}
                                        onChange={handleInputChange}
                                        className="h-5 w-5 text-indigo-600 border-gray-300 rounded-lg"
                                    />
                                    <label htmlFor="useAndLogic" className="ml-3 text-sm font-medium text-gray-600 cursor-pointer">
                                        Kelimelerin tamamı mutlaka geçsin (VE mantığı)
                                    </label>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2 ml-1">Kurullar</label>
                                <select
                                    name="birimYrgKurulDaire"
                                    value={searchParams.birimYrgKurulDaire}
                                    onChange={handleInputChange}
                                    className="w-full bg-gray-50 border-gray-200 rounded-xl py-3 px-4 focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
                                >
                                    <option value="">Kurul seçiniz</option>
                                    {boards.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2 ml-1">Hukuk Daireleri</label>
                                <select
                                    name="birimYrgHukukDaire"
                                    value={searchParams.birimYrgHukukDaire}
                                    onChange={handleInputChange}
                                    className="w-full bg-gray-50 border-gray-200 rounded-xl py-3 px-4 focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
                                >
                                    <option value="">Hukuk Dairesi seçiniz</option>
                                    {chambers_hukuk.map(n => <option key={n} value={n}>{n}. Hukuk Dairesi</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2 ml-1">Ceza Daireleri</label>
                                <select
                                    name="birimYrgCezaDaire"
                                    value={searchParams.birimYrgCezaDaire}
                                    onChange={handleInputChange}
                                    className="w-full bg-gray-50 border-gray-200 rounded-xl py-3 px-4 focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
                                >
                                    <option value="">Ceza Dairesi seçiniz</option>
                                    {chambers_ceza.map(n => <option key={n} value={n}>{n}. Ceza Dairesi</option>)}
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            <div className="space-y-2">
                                <label className="block text-sm font-bold text-gray-700 ml-1">Esas Numarası</label>
                                <div className="flex items-center space-x-2">
                                    <input
                                        type="text"
                                        name="esasYil"
                                        placeholder="Yıl"
                                        value={searchParams.esasYil}
                                        onChange={handleInputChange}
                                        className="w-1/3 bg-gray-50 border-gray-200 rounded-lg py-3 text-center"
                                    />
                                    <span className="text-gray-400">/</span>
                                    <input
                                        type="text"
                                        name="esasIlkSiraNo"
                                        placeholder="İl No"
                                        value={searchParams.esasIlkSiraNo}
                                        onChange={handleInputChange}
                                        className="w-1/2 bg-gray-50 border-gray-200 rounded-lg py-3 px-2"
                                    />
                                    <span className="text-gray-400">-</span>
                                    <input
                                        type="text"
                                        name="esasSonSiraNo"
                                        placeholder="Son"
                                        value={searchParams.esasSonSiraNo}
                                        onChange={handleInputChange}
                                        className="w-1/2 bg-gray-50 border-gray-200 rounded-lg py-3 px-2"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="block text-sm font-bold text-gray-700 ml-1">Karar Numarası</label>
                                <div className="flex items-center space-x-2">
                                    <input
                                        type="text"
                                        name="kararYil"
                                        placeholder="Yıl"
                                        value={searchParams.kararYil}
                                        onChange={handleInputChange}
                                        className="w-1/3 bg-gray-50 border-gray-200 rounded-lg py-3 text-center"
                                    />
                                    <span className="text-gray-400">/</span>
                                    <input
                                        type="text"
                                        name="kararIlkSiraNo"
                                        placeholder="İl No"
                                        value={searchParams.kararIlkSiraNo}
                                        onChange={handleInputChange}
                                        className="w-1/2 bg-gray-50 border-gray-200 rounded-lg py-3 px-2"
                                    />
                                    <span className="text-gray-400">-</span>
                                    <input
                                        type="text"
                                        name="kararSonSiraNo"
                                        placeholder="Son"
                                        value={searchParams.kararSonSiraNo}
                                        onChange={handleInputChange}
                                        className="w-1/2 bg-gray-50 border-gray-200 rounded-lg py-3 px-2"
                                    />
                                </div>
                            </div>

                            <div className="lg:col-span-2 space-y-2">
                                <label className="block text-sm font-bold text-gray-700 ml-1">Karar Tarihi Aralığı</label>
                                <div className="flex items-center space-x-3">
                                    <input
                                        type="text"
                                        name="baslangicTarihi"
                                        placeholder="Başlangıç (GG.AA.YYYY)"
                                        value={searchParams.baslangicTarihi}
                                        onChange={handleInputChange}
                                        className="flex-1 bg-gray-50 border-gray-200 rounded-lg py-3 px-4"
                                    />
                                    <span className="text-gray-400">-</span>
                                    <input
                                        type="text"
                                        name="bitisTarihi"
                                        placeholder="Bitiş (GG.AA.YYYY)"
                                        value={searchParams.bitisTarihi}
                                        onChange={handleInputChange}
                                        className="flex-1 bg-gray-50 border-gray-200 rounded-lg py-3 px-4"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="pt-6 border-t border-gray-100 flex flex-col md:flex-row items-center justify-between gap-6">
                            <div className="flex items-center space-x-6">
                                <div className="flex items-center">
                                    <span className="text-sm font-bold text-gray-500 mr-2">Sırala:</span>
                                    <select
                                        name="siralama"
                                        value={searchParams.siralama}
                                        onChange={handleInputChange}
                                        className="bg-transparent border-none text-sm font-bold text-indigo-700 focus:ring-0"
                                    >
                                        <option value="3">Karar Tarihine Göre</option>
                                        <option value="1">Esas No'ya Göre</option>
                                        <option value="2">Karar No'ya Göre</option>
                                    </select>
                                </div>
                                <select
                                    name="siralamaDirection"
                                    value={searchParams.siralamaDirection}
                                    onChange={handleInputChange}
                                    className="bg-transparent border-none text-sm font-bold text-indigo-700 focus:ring-0"
                                >
                                    <option value="desc">Büyükten Küçüğe</option>
                                    <option value="asc">Küçükten Büyüğe</option>
                                </select>
                                <div className="flex items-center">
                                    <span className="text-sm font-bold text-gray-500 mr-2">Sayfa:</span>
                                    <select
                                        name="pageSize"
                                        value={searchParams.pageSize}
                                        onChange={handleInputChange}
                                        className="bg-transparent border-none text-sm font-bold text-indigo-700 focus:ring-0"
                                    >
                                        <option value="10">10</option>
                                        <option value="20">20</option>
                                        <option value="50">50</option>
                                        <option value="100">100</option>
                                    </select>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full md:w-auto min-w-[200px] bg-gradient-to-r from-indigo-600 to-indigo-800 text-white px-10 py-4 rounded-2xl hover:from-indigo-700 hover:to-indigo-900 disabled:opacity-50 transition-all font-bold shadow-xl flex items-center justify-center transform hover:-translate-y-1 active:scale-95"
                            >
                                {loading ? 'Sorgulanıyor...' : 'Sorgula'}
                            </button>
                        </div>
                    </form>
                </div>

                {error && (
                    <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-8 rounded-xl animate-pulse">
                        <div className="flex items-center">
                            <svg className="h-5 w-5 text-red-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                            </svg>
                            <p className="text-sm text-red-700 font-medium">{error}</p>
                        </div>
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-1 gap-8">
                    {/* Results List */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden min-h-[400px]">
                        <div className="p-6 border-b border-gray-50 flex items-center justify-between">
                            <h2 className="text-lg font-bold text-gray-800">Sonuçlar {totalResults > 0 && `(Toplam ${totalResults} Kayıt)`}</h2>
                        </div>

                        {loading && results.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-20 space-y-4">
                                <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
                                <p className="text-gray-500 font-medium italic">Yargıtay arşivi taranıyor, lütfen bekleyin...</p>
                            </div>
                        ) : results.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead className="bg-gray-50/50">
                                        <tr>
                                            <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Daire</th>
                                            <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Esas No</th>
                                            <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Karar No</th>
                                            <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Karar Tarihi</th>
                                            <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase">İşlem</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-50">
                                        {results.map((item) => (
                                            <tr key={item.id} className="hover:bg-indigo-50/30 transition-colors group">
                                                <td className="px-6 py-4">
                                                    <span className="text-sm font-bold text-gray-700">{item.daire || 'Yargıtay'}</span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="text-sm text-gray-600 font-medium">{item.esasNo}</span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="text-sm text-gray-600 font-medium">{item.kararNo}</span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="text-sm text-gray-600 font-medium">{item.kararTarihi}</span>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <button
                                                        onClick={() => fetchDecisionContent(item.id)}
                                                        className="inline-flex items-center px-4 py-2 bg-indigo-50 text-indigo-700 rounded-lg hover:bg-indigo-600 hover:text-white transition-all text-xs font-bold"
                                                    >
                                                        Görüntüle
                                                        <svg className="w-3 h-3 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                                        </svg>
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>

                                {/* Load More Button */}
                                {results.length > 0 && results.length < totalResults && (
                                    <div className="p-6 border-t border-gray-50 flex justify-center">
                                        <button
                                            onClick={(e) => handleSearch(e, true)}
                                            disabled={loading}
                                            className="px-8 py-3 bg-white border-2 border-indigo-600 text-indigo-600 rounded-xl hover:bg-indigo-600 hover:text-white transition-all font-bold text-sm disabled:opacity-50"
                                        >
                                            {loading ? 'Yükleniyor...' : 'Daha Fazla Karar Yükle'}
                                        </button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-20">
                                <span className="text-5xl mb-4">🔍</span>
                                <p className="text-gray-400 font-medium text-lg">Arama kriterlerine uygun sonuç bulunamadı.</p>
                            </div>
                        )}
                    </div>

                    {/* Decision Content View */}
                    {selectedDecision && (
                        <div id="decision-content" className="bg-white rounded-2xl shadow-lg border border-indigo-100 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500 mt-8">
                            <div className="bg-gradient-to-r from-gray-800 to-gray-900 px-8 py-6 flex items-center justify-between text-white">
                                <div>
                                    <h2 className="text-xl font-bold flex items-center">
                                        <svg className="w-6 h-6 mr-3 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                        </svg>
                                        Yargıtay Karar İçeriği
                                    </h2>
                                    <p className="text-gray-400 text-sm mt-1">E. {selectedDecision.esasNo} | K. {selectedDecision.kararNo}</p>
                                </div>
                                <button
                                    onClick={() => downloadPdf(selectedId)}
                                    className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2.5 rounded-xl transition-all font-bold text-sm flex items-center shadow-lg shadow-indigo-900/20"
                                >
                                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                                    </svg>
                                    PDF Olarak İndir
                                </button>
                            </div>

                            <div className="p-10 bg-white">
                                <div className="max-w-4xl mx-auto prosec-custom">
                                    <div
                                        className="text-gray-800 leading-relaxed text-lg whitespace-pre-wrap font-serif"
                                        dangerouslySetInnerHTML={{ __html: selectedDecision.icerik }}
                                    />
                                </div>
                            </div>

                            <div className="bg-gray-50 px-8 py-4 border-t border-gray-100 flex justify-center">
                                <button
                                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                                    className="text-indigo-600 font-bold text-sm hover:underline flex items-center"
                                >
                                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                                    </svg>
                                    Arama Formuna Dön
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </main>

            {fetchingDecision && (
                <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-[100] flex items-center justify-center">
                    <div className="bg-white p-8 rounded-2xl shadow-2xl flex flex-col items-center space-y-4">
                        <div className="w-12 h-12 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
                        <p className="text-gray-700 font-bold">Karar metni yükleniyor...</p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default YargitaySearchPage;
