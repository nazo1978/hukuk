import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const AddClientPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [clientType, setClientType] = useState('individual');
  const [formData, setFormData] = useState({
    // Kişisel bilgiler (Bireysel müvekkil için)
    personalInfo: {
      firstName: '',
      lastName: '',
      tcNumber: '',
      birthDate: '',
      birthPlace: '',
      nationality: 'T.C.',
      maritalStatus: 'Bekâr',
      profession: ''
    },
    // Kurumsal bilgiler (Tüzel kişi için)
    corporateInfo: {
      companyName: '',
      tradeName: '',
      taxNumber: '',
      mersisNumber: '',
      registrationNumber: '',
      establishmentDate: '',
      legalForm: 'Limited Şirket'
    },
    // İletişim bilgileri
    contactInfo: {
      address: {
        street: '',
        district: '',
        city: 'İstanbul',
        postalCode: '',
        country: 'Türkiye'
      },
      phone: '',
      mobile: '',
      email: '',
      website: ''
    },
    // Vergi bilgileri
    taxInfo: {
      taxOffice: '',
      taxNumber: ''
    },
    // Notlar ve etiketler
    notes: '',
    tags: []
  });

  const handleInputChange = (section, field, value, subField = null) => {
    setFormData(prev => {
      if (subField) {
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const submitData = {
        type: clientType,
        ...formData,
        clientType: clientType
      };

      const response = await axios.post('/clients', submitData);
      
      if (response.data.success) {
        alert('Müvekkil başarıyla eklendi!');
        navigate('/clients');
      }
    } catch (error) {
      console.error('Müvekkil ekleme hatası:', error);
      alert('Müvekkil ekleme sırasında hata oluştu: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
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
              <h1 className="text-2xl font-bold text-gray-900">Yeni Müvekkil Ekle</h1>
            </div>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="max-w-4xl mx-auto py-6 sm:px-6 lg:px-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Müvekkil Tipi Seçimi */}
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Müvekkil Tipi</h3>
            <div className="grid grid-cols-2 gap-4">
              <label className="flex items-center">
                <input
                  type="radio"
                  value="individual"
                  checked={clientType === 'individual'}
                  onChange={(e) => setClientType(e.target.value)}
                  className="mr-2"
                />
                <span>Bireysel Müvekkil</span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  value="corporate"
                  checked={clientType === 'corporate'}
                  onChange={(e) => setClientType(e.target.value)}
                  className="mr-2"
                />
                <span>Kurumsal Müvekkil</span>
              </label>
            </div>
          </div>

          {/* Bireysel Müvekkil Bilgileri */}
          {clientType === 'individual' && (
            <div className="bg-white shadow rounded-lg p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Kişisel Bilgiler</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Ad</label>
                  <input
                    type="text"
                    required
                    value={formData.personalInfo.firstName}
                    onChange={(e) => handleInputChange('personalInfo', 'firstName', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Soyad</label>
                  <input
                    type="text"
                    required
                    value={formData.personalInfo.lastName}
                    onChange={(e) => handleInputChange('personalInfo', 'lastName', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">TC Kimlik No</label>
                  <input
                    type="text"
                    pattern="[0-9]{11}"
                    value={formData.personalInfo.tcNumber}
                    onChange={(e) => handleInputChange('personalInfo', 'tcNumber', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="12345678901"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Doğum Tarihi</label>
                  <input
                    type="date"
                    value={formData.personalInfo.birthDate}
                    onChange={(e) => handleInputChange('personalInfo', 'birthDate', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Doğum Yeri</label>
                  <input
                    type="text"
                    value={formData.personalInfo.birthPlace}
                    onChange={(e) => handleInputChange('personalInfo', 'birthPlace', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Meslek</label>
                  <input
                    type="text"
                    value={formData.personalInfo.profession}
                    onChange={(e) => handleInputChange('personalInfo', 'profession', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Kurumsal Müvekkil Bilgileri */}
          {clientType === 'corporate' && (
            <div className="bg-white shadow rounded-lg p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Kurumsal Bilgiler</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Şirket Adı</label>
                  <input
                    type="text"
                    required
                    value={formData.corporateInfo.companyName}
                    onChange={(e) => handleInputChange('corporateInfo', 'companyName', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Ticaret Unvanı</label>
                  <input
                    type="text"
                    value={formData.corporateInfo.tradeName}
                    onChange={(e) => handleInputChange('corporateInfo', 'tradeName', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Vergi Numarası</label>
                  <input
                    type="text"
                    value={formData.corporateInfo.taxNumber}
                    onChange={(e) => handleInputChange('corporateInfo', 'taxNumber', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">MERSİS No</label>
                  <input
                    type="text"
                    value={formData.corporateInfo.mersisNumber}
                    onChange={(e) => handleInputChange('corporateInfo', 'mersisNumber', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* İletişim Bilgileri */}
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">İletişim Bilgileri</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Adres</label>
                <input
                  type="text"
                  value={formData.contactInfo.address.street}
                  onChange={(e) => handleInputChange('contactInfo', 'address', e.target.value, 'street')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Mahalle, Sokak, No"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">İlçe</label>
                <input
                  type="text"
                  value={formData.contactInfo.address.district}
                  onChange={(e) => handleInputChange('contactInfo', 'address', e.target.value, 'district')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">İl</label>
                <input
                  type="text"
                  value={formData.contactInfo.address.city}
                  onChange={(e) => handleInputChange('contactInfo', 'address', e.target.value, 'city')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Telefon</label>
                <input
                  type="tel"
                  value={formData.contactInfo.phone}
                  onChange={(e) => handleInputChange('contactInfo', 'phone', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="+90 212 555 0000"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Mobil</label>
                <input
                  type="tel"
                  value={formData.contactInfo.mobile}
                  onChange={(e) => handleInputChange('contactInfo', 'mobile', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="+90 532 555 0000"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">E-posta</label>
                <input
                  type="email"
                  value={formData.contactInfo.email}
                  onChange={(e) => handleInputChange('contactInfo', 'email', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Vergi Bilgileri */}
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Vergi Bilgileri</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Vergi Dairesi</label>
                <input
                  type="text"
                  value={formData.taxInfo.taxOffice}
                  onChange={(e) => handleInputChange('taxInfo', 'taxOffice', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Vergi No</label>
                <input
                  type="text"
                  value={formData.taxInfo.taxNumber}
                  onChange={(e) => handleInputChange('taxInfo', 'taxNumber', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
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
              placeholder="Müvekkil hakkında notlar..."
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
                {loading ? 'Kaydediliyor...' : 'Müvekkil Ekle'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddClientPage;