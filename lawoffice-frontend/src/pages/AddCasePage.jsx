import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const AddCasePage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [clients, setClients] = useState([]);
  const [lawyers, setLawyers] = useState([]);
  
  const [formData, setFormData] = useState({
    clientInfo: {
      clientId: '',
      clientRole: 'davacı'
    },
    caseType: {
      legalType: 'hukuk',
      courtType: 'Asliye Hukuk Mhk.',
      subject: '',
      description: ''
    },
    court: {
      province: 'İstanbul',
      district: '',
      courtName: '',
      courtNumber: 1
    },
    dateInfo: {
      caseDate: '',
      filingDate: ''
    },
    opposingParties: [{
      name: '',
      role: 'davalı',
      address: '',
      phone: '',
      lawyer: {
        name: '',
        barNumber: '',
        phone: ''
      }
    }],
    assignedLawyers: [],
    financial: {
      agreedFee: {
        amount: 0,
        currency: 'TRY',
        paymentTerms: '',
        paymentStatus: 'pending'
      },
      expenses: {
        advanceAmount: 0
      }
    },
    priority: 'medium',
    notes: '',
    tags: []
  });

  useEffect(() => {
    fetchClients();
    fetchLawyers();
  }, []);

  const fetchClients = async () => {
    try {
      const response = await axios.get('/clients');
      if (response.data.success) {
        setClients(response.data.data);
      }
    } catch (error) {
      console.error('Müvekkil listesi alınamadı:', error);
    }
  };

  const fetchLawyers = async () => {
    try {
      const response = await axios.get('/users?role=lawyer');
      if (response.data.success) {
        setLawyers(response.data.data);
      }
    } catch (error) {
      console.error('Avukat listesi alınamadı:', error);
    }
  };

  const handleInputChange = (section, field, value, index = null, subField = null) => {
    setFormData(prev => {
      if (index !== null) {
        // Array field güncelleme
        const newArray = [...prev[section]];
        if (subField) {
          newArray[index] = {
            ...newArray[index],
            [field]: {
              ...newArray[index][field],
              [subField]: value
            }
          };
        } else {
          newArray[index] = {
            ...newArray[index],
            [field]: value
          };
        }
        return {
          ...prev,
          [section]: newArray
        };
      } else if (subField) {
        // Nested object güncelleme
        return {
          ...prev,
          [section]: {
            ...prev[section],
            [field]: {
              ...prev[section][field],
              [subField]: value
            }
          }
        };
      } else {
        // Normal field güncelleme
        return {
          ...prev,
          [section]: {
            ...prev[section],
            [field]: value
          }
        };
      }
    });
  };

  const addOpposingParty = () => {
    setFormData(prev => ({
      ...prev,
      opposingParties: [
        ...prev.opposingParties,
        {
          name: '',
          role: 'davalı',
          address: '',
          phone: '',
          lawyer: {
            name: '',
            barNumber: '',
            phone: ''
          }
        }
      ]
    }));
  };

  const removeOpposingParty = (index) => {
    setFormData(prev => ({
      ...prev,
      opposingParties: prev.opposingParties.filter((_, i) => i !== index)
    }));
  };

  const handleLawyerAssignment = (lawyerId) => {
    const lawyer = lawyers.find(l => l._id === lawyerId);
    if (lawyer && !formData.assignedLawyers.find(al => al.lawyerId === lawyerId)) {
      setFormData(prev => ({
        ...prev,
        assignedLawyers: [
          ...prev.assignedLawyers,
          {
            lawyerId: lawyerId,
            assignmentDate: new Date().toISOString().split('T')[0],
            isPrimary: prev.assignedLawyers.length === 0,
            authorizationStatus: 'pending'
          }
        ]
      }));
    }
  };

  const removeLawyer = (lawyerId) => {
    setFormData(prev => ({
      ...prev,
      assignedLawyers: prev.assignedLawyers.filter(al => al.lawyerId !== lawyerId)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post('/cases', formData);
      
      if (response.data.success) {
        alert('Dava başarıyla eklendi!');
        navigate('/cases');
      }
    } catch (error) {
      console.error('Dava ekleme hatası:', error);
      alert('Dava ekleme sırasında hata oluştu: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const caseTypeColors = {
    'hukuk': 'bg-green-500',
    'ceza': 'bg-red-500',
    'idari': 'bg-blue-900'
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <button
                onClick={() => navigate('/dashboard')}
                className="mr-4 text-gray-600 hover:text-gray-900"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <h1 className="text-2xl font-bold text-gray-900">Yeni Dava Ekle</h1>
            </div>
            <div className={`px-3 py-1 rounded-full text-white text-sm ${caseTypeColors[formData.caseType.legalType]}`}>
              {formData.caseType.legalType.charAt(0).toUpperCase() + formData.caseType.legalType.slice(1)} Davası
            </div>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="max-w-6xl mx-auto py-6 sm:px-6 lg:px-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Müvekkil Seçimi */}
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Müvekkil Bilgileri</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Müvekkil</label>
                <select
                  required
                  value={formData.clientInfo.clientId}
                  onChange={(e) => handleInputChange('clientInfo', 'clientId', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Müvekkil seçiniz</option>
                  {clients.map(client => (
                    <option key={client._id} value={client._id}>
                      {client.type === 'individual' 
                        ? `${client.personalInfo?.firstName} ${client.personalInfo?.lastName}`
                        : client.corporateInfo?.companyName
                      }
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Müvekkil Rolü</label>
                <select
                  value={formData.clientInfo.clientRole}
                  onChange={(e) => handleInputChange('clientInfo', 'clientRole', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="davacı">Davacı</option>
                  <option value="davalı">Davalı</option>
                  <option value="müdahil">Müdahil</option>
                  <option value="üçüncü kişi">Üçüncü Kişi</option>
                </select>
              </div>
            </div>
          </div>

          {/* Dava Türü */}
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Dava Türü</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Hukuk Türü</label>
                <select
                  value={formData.caseType.legalType}
                  onChange={(e) => handleInputChange('caseType', 'legalType', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="hukuk">Hukuk</option>
                  <option value="ceza">Ceza</option>
                  <option value="idari">İdari</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Mahkeme Türü</label>
                <select
                  value={formData.caseType.courtType}
                  onChange={(e) => handleInputChange('caseType', 'courtType', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="Asliye Hukuk Mhk.">Asliye Hukuk Mahkemesi</option>
                  <option value="Asliye Ceza Mhk.">Asliye Ceza Mahkemesi</option>
                  <option value="Ağır Ceza Mhk.">Ağır Ceza Mahkemesi</option>
                  <option value="İdare Mhk.">İdare Mahkemesi</option>
                  <option value="Vergi Mhk.">Vergi Mahkemesi</option>
                  <option value="Ticaret Mhk.">Ticaret Mahkemesi</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Dava Konusu</label>
                <input
                  type="text"
                  required
                  value={formData.caseType.subject}
                  onChange={(e) => handleInputChange('caseType', 'subject', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Örn: Sözleşmeden Doğan Alacak Davası"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Dava Açıklaması</label>
                <textarea
                  value={formData.caseType.description}
                  onChange={(e) => handleInputChange('caseType', 'description', e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Dava hakkında detaylı açıklama..."
                />
              </div>
            </div>
          </div>

          {/* Mahkeme Bilgileri */}
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Mahkeme Bilgileri</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">İl</label>
                <input
                  type="text"
                  value={formData.court.province}
                  onChange={(e) => handleInputChange('court', 'province', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">İlçe</label>
                <input
                  type="text"
                  value={formData.court.district}
                  onChange={(e) => handleInputChange('court', 'district', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Mahkeme No</label>
                <input
                  type="number"
                  min="1"
                  value={formData.court.courtNumber}
                  onChange={(e) => handleInputChange('court', 'courtNumber', parseInt(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div className="md:col-span-3">
                <label className="block text-sm font-medium text-gray-700 mb-2">Mahkeme Adı</label>
                <input
                  type="text"
                  value={formData.court.courtName}
                  onChange={(e) => handleInputChange('court', 'courtName', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Örn: İstanbul Kadıköy 2. Asliye Hukuk Mahkemesi"
                />
              </div>
            </div>
          </div>

          {/* Karşı Taraf Bilgileri */}
          <div className="bg-white shadow rounded-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-gray-900">Karşı Taraf Bilgileri</h3>
              <button
                type="button"
                onClick={addOpposingParty}
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 text-sm"
              >
                + Karşı Taraf Ekle
              </button>
            </div>
            
            {formData.opposingParties.map((party, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4 mb-4">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="font-medium text-gray-900">Karşı Taraf {index + 1}</h4>
                  {formData.opposingParties.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeOpposingParty(index)}
                      className="text-red-600 hover:text-red-800"
                    >
                      Sil
                    </button>
                  )}
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Ad/Şirket</label>
                    <input
                      type="text"
                      required
                      value={party.name}
                      onChange={(e) => handleInputChange('opposingParties', 'name', e.target.value, index)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Rol</label>
                    <select
                      value={party.role}
                      onChange={(e) => handleInputChange('opposingParties', 'role', e.target.value, index)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="davalı">Davalı</option>
                      <option value="davacı">Davacı</option>
                      <option value="müdahil">Müdahil</option>
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Adres</label>
                    <input
                      type="text"
                      value={party.address}
                      onChange={(e) => handleInputChange('opposingParties', 'address', e.target.value, index)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Telefon</label>
                    <input
                      type="tel"
                      value={party.phone}
                      onChange={(e) => handleInputChange('opposingParties', 'phone', e.target.value, index)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Avukat Adı</label>
                    <input
                      type="text"
                      value={party.lawyer.name}
                      onChange={(e) => handleInputChange('opposingParties', 'lawyer', e.target.value, index, 'name')}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Avukat Atamaları */}
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Atanan Avukatlar</h3>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Avukat Ekle</label>
              <select
                onChange={(e) => e.target.value && handleLawyerAssignment(e.target.value)}
                value=""
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Avukat seçiniz</option>
                {lawyers.map(lawyer => (
                  <option key={lawyer._id} value={lawyer._id}>
                    {lawyer.firstName} {lawyer.lastName} ({lawyer.profile?.barNumber})
                  </option>
                ))}
              </select>
            </div>
            
            {formData.assignedLawyers.length > 0 && (
              <div className="space-y-2">
                {formData.assignedLawyers.map((assignment, index) => {
                  const lawyer = lawyers.find(l => l._id === assignment.lawyerId);
                  return (
                    <div key={index} className="flex items-center justify-between bg-gray-50 p-3 rounded">
                      <div>
                        <span className="font-medium">
                          {lawyer?.firstName} {lawyer?.lastName}
                        </span>
                        {assignment.isPrimary && (
                          <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                            Sorumlu Avukat
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeLawyer(assignment.lawyerId)}
                        className="text-red-600 hover:text-red-800"
                      >
                        Kaldır
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Mali Bilgiler */}
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Mali Bilgiler</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Anlaşılan Ücret (TL)</label>
                <input
                  type="number"
                  min="0"
                  value={formData.financial.agreedFee.amount}
                  onChange={(e) => handleInputChange('financial', 'agreedFee', parseFloat(e.target.value) || 0, null, 'amount')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Avans Tutarı (TL)</label>
                <input
                  type="number"
                  min="0"
                  value={formData.financial.expenses.advanceAmount}
                  onChange={(e) => handleInputChange('financial', 'expenses', parseFloat(e.target.value) || 0, null, 'advanceAmount')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Ödeme Koşulları</label>
                <input
                  type="text"
                  value={formData.financial.agreedFee.paymentTerms}
                  onChange={(e) => handleInputChange('financial', 'agreedFee', e.target.value, null, 'paymentTerms')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Örn: %50 peşin, %50 dava sonunda"
                />
              </div>
            </div>
          </div>

          {/* Tarih Bilgileri ve Öncelik */}
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Tarih Bilgileri</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Dava Tarihi</label>
                <input
                  type="date"
                  value={formData.dateInfo.caseDate}
                  onChange={(e) => handleInputChange('dateInfo', 'caseDate', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Dosyalama Tarihi</label>
                <input
                  type="date"
                  value={formData.dateInfo.filingDate}
                  onChange={(e) => handleInputChange('dateInfo', 'filingDate', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Öncelik</label>
                <select
                  value={formData.priority}
                  onChange={(e) => setFormData(prev => ({ ...prev, priority: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="low">Düşük</option>
                  <option value="medium">Orta</option>
                  <option value="high">Yüksek</option>
                  <option value="urgent">Acil</option>
                </select>
              </div>
            </div>
          </div>

          {/* Notlar */}
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Notlar</h3>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              placeholder="Dava hakkında önemli notlar..."
            />
          </div>

          {/* Kaydet Butonu */}
          <div className="bg-white shadow rounded-lg p-6">
            <div className="flex justify-end space-x-4">
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
              >
                İptal
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? 'Kaydediliyor...' : 'Dava Ekle'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddCasePage;