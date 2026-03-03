import axios from 'axios';

export class YargitayService {
  private static baseURL = 'https://karararama.yargitay.gov.tr';

  /**
   * Performs the full search flow: session init -> arama init -> result list
   */
  static async search(params: {
    aranan?: string;
    esasYil?: string;
    esasNo?: string;
    esasIlkSiraNo?: string;
    esasSonSiraNo?: string;
    kararYil?: string;
    kararNo?: string;
    kararIlkSiraNo?: string;
    kararSonSiraNo?: string;
    baslangicTarihi?: string;
    bitisTarihi?: string;
    birimYrgKurulDaire?: string;
    birimYrgHukukDaire?: string;
    birimYrgCezaDaire?: string;
    siralama?: string;
    siralamaDirection?: string;
    pageSize?: number;
    pageNumber?: number;
  }) {
    // 1. Get initial session
    let cookies: string[] = [];
    try {
      const initRes = await axios.get(`${this.baseURL}/`, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        }
      });
      const setCookie = initRes.headers['set-cookie'];
      if (setCookie) {
        cookies = setCookie.map(c => c.split(';')[0]);
      }
    } catch (error: any) {
      console.error('Yargitay cookie fetch error:', error.message);
    }

    const commonHeaders = {
      'Content-Type': 'application/json; charset=UTF-8',
      'X-Requested-With': 'XMLHttpRequest',
      'Referer': `${this.baseURL}/`,
      'Origin': this.baseURL,
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Cookie': cookies.join('; ')
    };

    // Determine if it's a detailed search
    const isDetailed = !!(
      params.esasYil || params.esasNo || params.esasIlkSiraNo || params.esasSonSiraNo ||
      params.kararYil || params.kararNo || params.kararIlkSiraNo || params.kararSonSiraNo ||
      params.baslangicTarihi || params.bitisTarihi ||
      (params.birimYrgKurulDaire !== '' && params.birimYrgKurulDaire !== undefined) ||
      (params.birimYrgHukukDaire !== '' && params.birimYrgHukukDaire !== undefined) ||
      (params.birimYrgCezaDaire !== '' && params.birimYrgCezaDaire !== undefined) ||
      params.siralama || params.siralamaDirection
    );

    let initEndpoint = isDetailed ? '/detayliArama' : '/arama';
    let listEndpoint = isDetailed ? '/aramadetaylist' : '/aramalist';

    let searchData: any = {};
    if (isDetailed) {
      let birimKurul = '';
      const boards = ['Hukuk Genel Kurulu', 'Ceza Genel Kurulu', 'Ceza Daireleri Başkanlar Kurulu', 'Hukuk Daireleri Başkanlar Kurulu', 'Büyük Genel Kurulu'];
      if (params.birimYrgKurulDaire) {
        birimKurul = boards[parseInt(params.birimYrgKurulDaire)] || '';
      }

      const birimHukuk = params.birimYrgHukukDaire ? `${params.birimYrgHukukDaire}. Hukuk Dairesi` : '';
      const birimCeza = params.birimYrgCezaDaire ? `${params.birimYrgCezaDaire}. Ceza Dairesi` : '';

      searchData = {
        data: {
          arananKelime: params.aranan || '',
          esasYil: params.esasYil || '',
          esasIlkSiraNo: params.esasIlkSiraNo || params.esasNo || '',
          esasSonSiraNo: params.esasSonSiraNo || params.esasNo || '',
          kararYil: params.kararYil || '',
          kararIlkSiraNo: params.kararIlkSiraNo || params.kararNo || '',
          kararSonSiraNo: params.kararSonSiraNo || params.kararNo || '',
          baslangicTarihi: params.baslangicTarihi || '',
          bitisTarihi: params.bitisTarihi || '',
          siralama: params.siralama || '1',
          siralamaDirection: params.siralamaDirection || 'desc',
          birimYrgKurulDaire: birimKurul,
          birimYrgHukukDaire: birimHukuk,
          birimYrgCezaDaire: birimCeza,
          hukuk: birimHukuk // Yargitay portal sometimes requires this field too
        }
      };
    } else {
      searchData = {
        data: {
          aranan: params.aranan || '',
          arananKelime: params.aranan || ''
        }
      };
    }

    try {
      // 2. Initialize search (MANDATORY)
      await axios.post(`${this.baseURL}${initEndpoint}`, searchData, { headers: commonHeaders });

      // 3. Get actual result list (Add paging for listing)
      const listData = {
        data: {
          ...searchData.data,
          pageSize: params.pageSize || 50,
          pageNumber: params.pageNumber || 1
        }
      };

      const listResponse = await axios.post(`${this.baseURL}${listEndpoint}`, listData, { headers: commonHeaders });
      console.log(`Yargitay ${listEndpoint} response summary:`, {
        success: !!listResponse.data,
        resultCount: listResponse.data?.data?.data?.length,
        total: listResponse.data?.data?.recordsTotal
      });
      return listResponse.data;
    } catch (error: any) {
      console.error('Yargitay search error details:', {
        message: error.message,
        data: error.response?.data,
        status: error.response?.status
      });
      throw new Error(error.response?.data?.message || 'Yargıtay sunucusuyla bağlantı kurulamadı veya arama başarısız oldu.');
    }
  }

  static async getDecision(id: string) {
    try {
      // We might need the session here too, but often getDokuman works with just ID if session exists
      const response = await axios.get(`${this.baseURL}/getDokuman`, {
        params: { id },
        headers: {
          'X-Requested-With': 'XMLHttpRequest',
          'Referer': `${this.baseURL}/`,
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        }
      });
      return response.data;
    } catch (error: any) {
      console.error('Yargitay getDecision error:', error.message);
      throw new Error('Karar metni getirilemedi.');
    }
  }

  static async downloadAsPdf(id: string) {
    return this.getDecision(id);
  }
}
