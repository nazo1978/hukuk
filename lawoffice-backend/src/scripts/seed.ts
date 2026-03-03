import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { config } from 'dotenv';
import { User } from '../models/User';
import { Client } from '../models/Client';
import { Case } from '../models/Case';

// Load environment variables
config();

// Enhanced sample data with more comprehensive records
const seedData = {
  users: [
    {
      employeeId: 'EMP001',
      firstName: 'Murat',
      lastName: 'Hayzaran',
      email: 'murat.hayzaran@hukukburosu.com',
      password: 'admin123456',
      role: 'manager',
      profile: {
        phone: '+90 212 555 0001',
        mobile: '+90 532 555 0001',
        title: 'Kurucu Ortak Avukat',
        barNumber: 'IST12345',
        specializations: ['Ticaret Hukuku', 'Ceza Hukuku', 'İdare Hukuku']
      },
      preferences: {
        language: 'tr',
        timezone: 'Europe/Istanbul',
        notifications: {
          email: true,
          sms: true,
          whatsapp: true
        }
      },
      isActive: true
    },
    {
      employeeId: 'EMP002',
      firstName: 'Ayşe',
      lastName: 'Kaya',
      email: 'ayse.kaya@hukukburosu.com',
      password: 'lawyer123456',
      role: 'lawyer',
      profile: {
        phone: '+90 212 555 0002',
        mobile: '+90 532 555 0002',
        title: 'Kıdemli Avukat',
        barNumber: 'IST54321',
        specializations: ['Aile Hukuku', 'Miras Hukuku']
      },
      preferences: {
        language: 'tr',
        timezone: 'Europe/Istanbul',
        notifications: {
          email: true,
          sms: false,
          whatsapp: true
        }
      },
      isActive: true
    },
    {
      employeeId: 'EMP003',
      firstName: 'Mehmet',
      lastName: 'Özkan',
      email: 'mehmet.ozkan@hukukburosu.com',
      password: 'assistant123456',
      role: 'assistant',
      profile: {
        phone: '+90 212 555 0003',
        mobile: '+90 532 555 0003',
        title: 'Hukuk Asistanı',
        specializations: ['İcra Takip', 'Dosya Yönetimi']
      },
      preferences: {
        language: 'tr',
        timezone: 'Europe/Istanbul',
        notifications: {
          email: true,
          sms: false,
          whatsapp: false
        }
      },
      isActive: true
    },
    {
      employeeId: 'EMP004',
      firstName: 'Zeynep',
      lastName: 'Demir',
      email: 'zeynep.demir@hukukburosu.com',
      password: 'secretary123456',
      role: 'secretary',
      profile: {
        phone: '+90 212 555 0004',
        mobile: '+90 532 555 0004',
        title: 'Sekreter'
      },
      preferences: {
        language: 'tr',
        timezone: 'Europe/Istanbul',
        notifications: {
          email: true,
          sms: false,
          whatsapp: false
        }
      },
      isActive: true
    },
    {
      employeeId: 'EMP005',
      firstName: 'Ali',
      lastName: 'Yılmaz',
      email: 'ali.yilmaz@hukukburosu.com',
      password: 'accountant123456',
      role: 'accountant',
      profile: {
        phone: '+90 212 555 0005',
        mobile: '+90 532 555 0005',
        title: 'Mali Müşavir',
        specializations: ['Mali Müşavirlik', 'Vergi Hukuku']
      },
      preferences: {
        language: 'tr',
        timezone: 'Europe/Istanbul',
        notifications: {
          email: true,
          sms: true,
          whatsapp: false
        }
      },
      isActive: true
    }
  ],
  clients: [
    {
      digitNumber: '19',
      clientCode: 'MV-2024-001',
      type: 'individual',
      personalInfo: {
        firstName: 'Ahmet',
        lastName: 'Yılmaz',
        fullName: 'Ahmet Yılmaz',
        tcNumber: '12345678901',
        birthDate: new Date('1980-05-15'),
        birthPlace: 'İstanbul',
        nationality: 'T.C.',
        maritalStatus: 'Evli',
        profession: 'Mühendis'
      },
      contactInfo: {
        address: {
          street: 'Atatürk Caddesi No: 123/4',
          district: 'Kadıköy',
          city: 'İstanbul',
          postalCode: '34710',
          country: 'Türkiye'
        },
        phone: '+90 216 555 1234',
        mobile: '+90 532 555 1234',
        email: 'ahmet.yilmaz@email.com'
      },
      taxInfo: {
        taxOffice: 'Kadıköy Vergi Dairesi',
        taxNumber: '1234567890'
      },
      powerOfAttorney: [
        {
          vekaletId: 'VKL-2024-001',
          notaryInfo: {
            notaryName: 'İstanbul 1. Noteri',
            notaryNumber: '1',
            city: 'İstanbul',
            district: 'Kadıköy'
          },
          dateInfo: {
            issueDate: new Date('2024-01-15'),
            dailyNumber: '2024/1',
            pageNumber: '1'
          },
          validity: {
            hasExpiryDate: false,
            isActive: true
          },
          assignedLawyers: [],
          authorizations: [
            { code: 'sulh', description: 'Sulh yetkisi', isGranted: true },
            { code: 'temyiz', description: 'Temyiz yetkisi', isGranted: true },
            { code: 'icra', description: 'İcra yetkisi', isGranted: true }
          ],
          documents: []
        }
      ],
      standardAuthorizations: {
        sulh: true,
        hakimRed: false,
        davayiIslah: true,
        yeminTeklifi: true,
        yeminiKabulRed: true,
        tevkil: false,
        hacziKaldirma: true,
        iflasIsteme: false,
        tahkimSozlesme: false,
        konkordato: false,
        uzlasmaYeniden: true,
        alternatifCozum: true,
        feragat: false,
        ibra: false,
        davayiKabul: false,
        yargilamaIade: false,
        devletAleyhine: false,
        kisiselHaklar: false
      },
      clientStatus: 'active',
      clientType: 'individual',
      communicationPreferences: {
        preferredMethod: 'email',
        language: 'tr'
      },
      notes: 'Düzenli müvekkil, ödemelerinde sorun yok.',
      tags: ['düzenli-müvekkil', 'hukuk']
    },
    {
      digitNumber: '20',
      clientCode: 'MV-2024-002',
      type: 'corporate',
      corporateInfo: {
        companyName: 'ABC Teknoloji A.Ş.',
        tradeName: 'ABC Tech',
        taxNumber: '9876543210',
        mersisNumber: '0123456789123456',
        registrationNumber: 'TR-IST-2020-12345',
        establishmentDate: new Date('2020-03-10'),
        legalForm: 'Anonim Şirket',
        authorizedPersons: [
          {
            name: 'Fatma Demir',
            title: 'Genel Müdür',
            tcNumber: '98765432109',
            signatureAuthority: true
          }
        ]
      },
      contactInfo: {
        address: {
          street: 'Teknoloji Caddesi No: 45/8',
          district: 'Levent',
          city: 'İstanbul',
          postalCode: '34330',
          country: 'Türkiye'
        },
        phone: '+90 212 555 4567',
        mobile: '+90 532 555 4567',
        email: 'info@abctech.com.tr',
        website: 'www.abctech.com.tr'
      },
      taxInfo: {
        taxOffice: 'Beşiktaş Vergi Dairesi',
        taxNumber: '9876543210'
      },
      powerOfAttorney: [
        {
          vekaletId: 'VKL-2024-002',
          notaryInfo: {
            notaryName: 'İstanbul 5. Noteri',
            notaryNumber: '5',
            city: 'İstanbul',
            district: 'Beşiktaş'
          },
          dateInfo: {
            issueDate: new Date('2020-03-15'),
            dailyNumber: '2020/3',
            pageNumber: '3'
          },
          validity: {
            hasExpiryDate: false,
            isActive: true
          },
          assignedLawyers: [],
          authorizations: [
            { code: 'sulh', description: 'Sulh yetkisi', isGranted: true },
            { code: 'temyiz', description: 'Temyiz yetkisi', isGranted: true },
            { code: 'icra', description: 'İcra yetkisi', isGranted: true },
            { code: 'tahkim', description: 'Tahkim yetkisi', isGranted: true }
          ],
          documents: []
        }
      ],
      standardAuthorizations: {
        sulh: true,
        hakimRed: true,
        davayiIslah: true,
        yeminTeklifi: true,
        yeminiKabulRed: true,
        tevkil: true,
        hacziKaldirma: true,
        iflasIsteme: true,
        tahkimSozlesme: true,
        konkordato: true,
        uzlasmaYeniden: true,
        alternatifCozum: true,
        feragat: true,
        ibra: true,
        davayiKabul: true,
        yargilamaIade: true,
        devletAleyhine: true,
        kisiselHaklar: false
      },
      clientStatus: 'active',
      clientType: 'corporate',
      communicationPreferences: {
        preferredMethod: 'email',
        language: 'tr'
      },
      notes: 'Teknoloji şirketi, fikri mülkiyet konularında danışmanlık alıyor.',
      tags: ['teknoloji', 'fikri-mülkiyet', 'şirket']
    },
    {
      digitNumber: '21',
      clientCode: 'MV-2024-003',
      type: 'individual',
      personalInfo: {
        firstName: 'Elif',
        lastName: 'Kara',
        fullName: 'Elif Kara',
        tcNumber: '11122334455',
        birthDate: new Date('1985-08-20'),
        birthPlace: 'Ankara',
        nationality: 'T.C.',
        maritalStatus: 'Bekâr',
        profession: 'Doktor'
      },
      contactInfo: {
        address: {
          street: 'Kızılay Caddesi No: 67/12',
          district: 'Kızılay',
          city: 'Ankara',
          postalCode: '06420',
          country: 'Türkiye'
        },
        phone: '+90 312 555 7777',
        mobile: '+90 532 555 7777',
        email: 'elif.kara@email.com'
      },
      taxInfo: {
        taxOffice: 'Kızılay Vergi Dairesi',
        taxNumber: '5555666677'
      },
      powerOfAttorney: [
        {
          vekaletId: 'VKL-2024-003',
          notaryInfo: {
            notaryName: 'Ankara 3. Noteri',
            notaryNumber: '3',
            city: 'Ankara',
            district: 'Kızılay'
          },
          dateInfo: {
            issueDate: new Date('2024-01-20'),
            dailyNumber: '2024/3',
            pageNumber: '5'
          },
          validity: {
            hasExpiryDate: false,
            isActive: true
          },
          assignedLawyers: [],
          authorizations: [
            { code: 'sulh', description: 'Sulh yetkisi', isGranted: true },
            { code: 'temyiz', description: 'Temyiz yetkisi', isGranted: false },
            { code: 'icra', description: 'İcra yetkisi', isGranted: true }
          ],
          documents: []
        }
      ],
      standardAuthorizations: {
        sulh: true,
        hakimRed: false,
        davayiIslah: true,
        yeminTeklifi: true,
        yeminiKabulRed: true,
        tevkil: false,
        hacziKaldirma: true,
        iflasIsteme: false,
        tahkimSozlesme: false,
        konkordato: false,
        uzlasmaYeniden: true,
        alternatifCozum: true,
        feragat: false,
        ibra: false,
        davayiKabul: false,
        yargilamaIade: false,
        devletAleyhine: false,
        kisiselHaklar: true
      },
      clientStatus: 'active',
      clientType: 'individual',
      communicationPreferences: {
        preferredMethod: 'email',
        language: 'tr'
      },
      notes: 'Tıbbi malpraktis davası müvekkilimiz. Hassas konu.',
      tags: ['tıp', 'malpraktis', 'acil']
    },
    {
      digitNumber: '22',
      clientCode: 'MV-2024-004',
      type: 'corporate',
      corporateInfo: {
        companyName: 'Delta İnşaat San. ve Tic. A.Ş.',
        tradeName: 'Delta Construction',
        taxNumber: '1122334455',
        mersisNumber: '5566778899112233',
        registrationNumber: 'TR-IST-2021-67890',
        establishmentDate: new Date('2021-06-15'),
        legalForm: 'Anonim Şirket',
        authorizedPersons: [
          {
            name: 'Kemal Aksoy',
            title: 'Yönetim Kurulu Başkanı',
            tcNumber: '99988877766',
            signatureAuthority: true
          },
          {
            name: 'Selin Aksoy',
            title: 'Genel Müdür',
            tcNumber: '88877766655',
            signatureAuthority: true
          }
        ]
      },
      contactInfo: {
        address: {
          street: 'Sanayi Sitesi 3. Cad. No: 89',
          district: 'İkitelli',
          city: 'İstanbul',
          postalCode: '34490',
          country: 'Türkiye'
        },
        phone: '+90 212 555 8888',
        mobile: '+90 532 555 8888',
        email: 'info@deltainsaat.com.tr',
        website: 'www.deltainsaat.com.tr'
      },
      taxInfo: {
        taxOffice: 'İkitelli Vergi Dairesi',
        taxNumber: '1122334455'
      },
      powerOfAttorney: [
        {
          vekaletId: 'VKL-2024-004',
          notaryInfo: {
            notaryName: 'İstanbul 15. Noteri',
            notaryNumber: '15',
            city: 'İstanbul',
            district: 'İkitelli'
          },
          dateInfo: {
            issueDate: new Date('2021-06-20'),
            dailyNumber: '2021/6',
            pageNumber: '8'
          },
          validity: {
            hasExpiryDate: false,
            isActive: true
          },
          assignedLawyers: [],
          authorizations: [
            { code: 'sulh', description: 'Sulh yetkisi', isGranted: true },
            { code: 'temyiz', description: 'Temyiz yetkisi', isGranted: true },
            { code: 'icra', description: 'İcra yetkisi', isGranted: true },
            { code: 'tahkim', description: 'Tahkim yetkisi', isGranted: true },
            { code: 'iflas', description: 'İflas yetkisi', isGranted: true }
          ],
          documents: []
        }
      ],
      standardAuthorizations: {
        sulh: true,
        hakimRed: true,
        davayiIslah: true,
        yeminTeklifi: true,
        yeminiKabulRed: true,
        tevkil: true,
        hacziKaldirma: true,
        iflasIsteme: true,
        tahkimSozlesme: true,
        konkordato: true,
        uzlasmaYeniden: true,
        alternatifCozum: true,
        feragat: true,
        ibra: true,
        davayiKabul: true,
        yargilamaIade: true,
        devletAleyhine: false,
        kisiselHaklar: false
      },
      clientStatus: 'active',
      clientType: 'corporate',
      communicationPreferences: {
        preferredMethod: 'email',
        language: 'tr'
      },
      notes: 'Büyük inşaat projelerinde uzman. Düzenli hukuki danışmanlık alıyor.',
      tags: ['inşaat', 'büyük-müvekkil', 'danışmanlık']
    }
  ]
};

async function connectDB() {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/lawoffice';
    await mongoose.connect(mongoURI);
    console.log('✅ MongoDB bağlantısı başarılı');
  } catch (error) {
    console.error('❌ MongoDB bağlantı hatası:', error);
    process.exit(1);
  }
}

async function clearDatabase() {
  try {
    await User.deleteMany({});
    await Client.deleteMany({});
    await Case.deleteMany({});
    console.log('🗑️  Eski veriler temizlendi');
  } catch (error) {
    console.error('❌ Veri temizleme hatası:', error);
  }
}

async function createUsers() {
  try {
    const users = [];
    
    for (const userData of seedData.users) {
      const saltRounds = 12;
      const hashedPassword = await bcrypt.hash(userData.password, saltRounds);
      
      const user = new User({
        ...userData,
        password: hashedPassword,
        permissions: getDefaultPermissions(userData.role)
      });
      
      users.push(user);
    }
    
    await User.insertMany(users);
    console.log(`✅ ${users.length} kullanıcı oluşturuldu`);
    return users;
  } catch (error) {
    console.error('❌ Kullanıcı oluşturma hatası:', error);
    return [];
  }
}

async function createClients(createdUsers: any[]) {
  try {
    const adminUser = createdUsers.find(user => user.role === 'manager');
    const clients = [];
    
    for (const clientData of seedData.clients) {
      const client = new Client({
        ...clientData,
        createdBy: adminUser._id
      });
      
      clients.push(client);
    }
    
    await Client.insertMany(clients);
    console.log(`✅ ${clients.length} müvekkil oluşturuldu`);
    return clients;
  } catch (error) {
    console.error('❌ Müvekkil oluşturma hatası:', error);
    return [];
  }
}

async function createCases(createdUsers: any[], createdClients: any[]) {
  try {
    const adminUser = createdUsers.find(user => user.role === 'manager');
    const lawyer = createdUsers.find(user => user.role === 'lawyer');
    const client1 = createdClients[0];
    const client2 = createdClients[1];
    const client3 = createdClients[2]; // Elif Kara
    const client4 = createdClients[3]; // Delta İnşaat
    
    const cases = [
      {
        caseNumber: '19/1',
        clientInfo: {
          clientId: client1._id,
          clientRole: 'davaci'
        },
        opposingParties: [
          {
            name: 'XYZ İnşaat Ltd. Şti.',
            role: 'davali',
            address: 'Ankara Caddesi No: 100, Ankara',
            phone: '+90 312 555 9999',
            lawyer: {
              name: 'Av. Mehmet Şahin',
              barNumber: 'ANK98765',
              phone: '+90 312 555 8888'
            }
          }
        ],
        assignedLawyers: [
          {
            lawyerId: lawyer._id,
            assignmentDate: new Date(),
            isPrimary: true,
            authorizationStatus: 'authorized'
          }
        ],
        caseType: {
          legalType: 'hukuk',
          courtType: 'Asliye Hukuk Mhk.',
          subject: 'Sözleşmeden Doğan Alacak Davası',
          description: 'İnşaat sözleşmesinden doğan 500.000 TL alacağın tahsili'
        },
        dateInfo: {
          caseDate: new Date('2024-01-20'),
          filingDate: new Date('2024-01-25'),
          lastUpdateDate: new Date()
        },
        court: {
          province: 'İstanbul',
          district: 'Kadıköy',
          courtName: 'Kadıköy 2. Asliye Hukuk Mahkemesi',
          courtNumber: 2,
          fileNumber: {
            year: 2024,
            sequence: 1
          }
        },
        financial: {
          agreedFee: {
            amount: 75000,
            currency: 'TRY',
            agreementDate: new Date('2024-01-15'),
            paymentTerms: '50% peşin, 50% dava sonunda',
            paymentStatus: 'partial'
          },
          expenses: {
            advanceAmount: 25000,
            spentAmount: 5000,
            remainingBalance: 20000,
            expenses: [
              {
                description: 'Mahkeme harçları',
                amount: 3000,
                date: new Date('2024-01-25'),
                category: 'harç'
              },
              {
                description: 'Ekspertiz ücreti',
                amount: 2000,
                date: new Date('2024-02-01'),
                category: 'ekspertiz'
              }
            ]
          }
        },
        hearings: [
          {
            date: new Date('2024-03-15'),
            time: '09:30',
            courtroom: 'Salon 3',
            type: 'durusma',
            status: 'scheduled',
            notes: 'İlk duruşma - tarafların dinlenmesi',
            participants: [lawyer._id.toString()],
            documents: []
          }
        ],
        notifications: [],
        inspections: [],
        documents: [],
        status: 'active',
        priority: 'medium',
        colorCode: 'green',
        notes: 'Müvekkil düzenli takip yapıyor. Karşı taraf uzlaşmaya açık görünüyor.',
        tags: ['alacak-davası', 'inşaat', 'hukuk'],
        createdBy: adminUser._id
      },
      {
        caseNumber: '20/1',
        clientInfo: {
          clientId: client2._id,
          clientRole: 'davali'
        },
        opposingParties: [
          {
            name: 'TechRival A.Ş.',
            role: 'davaci',
            address: 'Teknokent Mah. İnovasyon Cad. No: 5, İstanbul',
            phone: '+90 212 555 7777',
            lawyer: {
              name: 'Av. Dr. Zeynep Aktaş',
              barNumber: 'IST11111',
              phone: '+90 212 555 6666'
            }
          }
        ],
        assignedLawyers: [
          {
            lawyerId: adminUser._id,
            assignmentDate: new Date(),
            isPrimary: true,
            authorizationStatus: 'authorized'
          }
        ],
        caseType: {
          legalType: 'hukuk',
          courtType: 'Fikri ve Sinai Haklar Hukuk Mhk.',
          subject: 'Fikri Mülkiyet İhlali Davası',
          description: 'Patent ihlali nedeniyle tazminat davası'
        },
        dateInfo: {
          caseDate: new Date('2024-02-01'),
          filingDate: new Date('2024-02-05'),
          lastUpdateDate: new Date()
        },
        court: {
          province: 'İstanbul',
          district: 'Çağlayan',
          courtName: 'İstanbul Fikri ve Sinai Haklar Hukuk Mahkemesi',
          courtNumber: 1,
          fileNumber: {
            year: 2024,
            sequence: 1
          }
        },
        financial: {
          agreedFee: {
            amount: 150000,
            currency: 'TRY',
            agreementDate: new Date('2024-01-30'),
            paymentTerms: '60% peşin, 40% dava sonunda',
            paymentStatus: 'paid'
          },
          expenses: {
            advanceAmount: 50000,
            spentAmount: 15000,
            remainingBalance: 35000,
            expenses: [
              {
                description: 'Patent araştırması',
                amount: 10000,
                date: new Date('2024-02-01'),
                category: 'araştırma'
              },
              {
                description: 'Teknik ekspertiz',
                amount: 5000,
                date: new Date('2024-02-10'),
                category: 'ekspertiz'
              }
            ]
          }
        },
        hearings: [
          {
            date: new Date('2024-04-10'),
            time: '14:00',
            courtroom: 'Salon 1',
            type: 'durusma',
            status: 'scheduled',
            notes: 'Deliller ve teknik inceleme sonuçları değerlendirilecek',
            participants: [adminUser._id.toString()],
            documents: []
          }
        ],
        notifications: [],
        inspections: [],
        documents: [],
        status: 'active',
        priority: 'high',
        colorCode: 'green',
        notes: 'Karmaşık teknik konular içeriyor. Uzman görüşü alınacak.',
        tags: ['fikri-mülkiyet', 'patent', 'teknoloji'],
        createdBy: adminUser._id
      },
      {
        caseNumber: '21/1',
        clientInfo: {
          clientId: client3._id,
          clientRole: 'davaci'
        },
        opposingParties: [
          {
            name: 'Ankara Devlet Hastanesi',
            role: 'davali',
            address: 'Sıhhiye Mah. Hastane Cad. No: 1, Ankara',
            phone: '+90 312 555 1000',
            lawyer: {
              name: 'Av. Dr. Ahmet Özkan',
              barNumber: 'ANK54321',
              phone: '+90 312 555 2000'
            }
          }
        ],
        assignedLawyers: [
          {
            lawyerId: lawyer._id,
            assignmentDate: new Date(),
            isPrimary: true,
            authorizationStatus: 'authorized'
          }
        ],
        caseType: {
          legalType: 'hukuk',
          courtType: 'Asliye Hukuk Mhk.',
          subject: 'Tıbbi Malpraktis Tazminat Davası',
          description: 'Yanlış teşhis ve tedavi nedeniyle manevi-maddi tazminat talep eden dava'
        },
        dateInfo: {
          caseDate: new Date('2024-02-15'),
          filingDate: new Date('2024-02-20'),
          lastUpdateDate: new Date()
        },
        court: {
          province: 'Ankara',
          district: 'Kızılay',
          courtName: 'Ankara 5. Asliye Hukuk Mahkemesi',
          courtNumber: 5,
          fileNumber: {
            year: 2024,
            sequence: 1
          }
        },
        financial: {
          agreedFee: {
            amount: 100000,
            currency: 'TRY',
            agreementDate: new Date('2024-02-10'),
            paymentTerms: '40% peşin, 60% dava sonunda',
            paymentStatus: 'partial'
          },
          expenses: {
            advanceAmount: 30000,
            spentAmount: 8000,
            remainingBalance: 22000,
            expenses: [
              {
                description: 'Tıbbi ekspertiz ücreti',
                amount: 5000,
                date: new Date('2024-02-25'),
                category: 'ekspertiz'
              },
              {
                description: 'Mahkeme harçları',
                amount: 3000,
                date: new Date('2024-02-20'),
                category: 'harç'
              }
            ]
          }
        },
        hearings: [
          {
            date: new Date('2024-04-20'),
            time: '10:00',
            courtroom: 'Salon 2',
            type: 'durusma',
            status: 'scheduled',
            notes: 'Tıbbi ekspertiz raporu değerlendirilecek',
            participants: [lawyer._id.toString()],
            documents: []
          }
        ],
        notifications: [],
        inspections: [],
        documents: [],
        status: 'active',
        priority: 'high',
        colorCode: 'green',
        notes: 'Hassas tıbbi malpraktis davası. Ekspertiz raporu kritik.',
        tags: ['malpraktis', 'tıp', 'tazminat'],
        createdBy: adminUser._id
      },
      {
        caseNumber: '22/1',
        clientInfo: {
          clientId: client4._id,
          clientRole: 'davali'
        },
        opposingParties: [
          {
            name: 'Gamma Yapı A.Ş.',
            role: 'davaci',
            address: 'Maslak Mah. Büyükdere Cad. No: 200, İstanbul',
            phone: '+90 212 555 3000',
            lawyer: {
              name: 'Av. Murat Kaya',
              barNumber: 'IST77777',
              phone: '+90 212 555 4000'
            }
          }
        ],
        assignedLawyers: [
          {
            lawyerId: adminUser._id,
            assignmentDate: new Date(),
            isPrimary: true,
            authorizationStatus: 'authorized'
          }
        ],
        caseType: {
          legalType: 'hukuk',
          courtType: 'Ticaret Mhk.',
          subject: 'Sözleşme İhlali ve Tazminat Davası',
          description: 'İnşaat projesi gecikme ve kalite sorunları nedeniyle tazminat davası'
        },
        dateInfo: {
          caseDate: new Date('2024-03-01'),
          filingDate: new Date('2024-03-05'),
          lastUpdateDate: new Date()
        },
        court: {
          province: 'İstanbul',
          district: 'Sarıyer',
          courtName: 'İstanbul 2. Ticaret Mahkemesi',
          courtNumber: 2,
          fileNumber: {
            year: 2024,
            sequence: 1
          }
        },
        financial: {
          agreedFee: {
            amount: 200000,
            currency: 'TRY',
            agreementDate: new Date('2024-02-25'),
            paymentTerms: '50% peşin, 50% dava sonunda',
            paymentStatus: 'paid'
          },
          expenses: {
            advanceAmount: 75000,
            spentAmount: 25000,
            remainingBalance: 50000,
            expenses: [
              {
                description: 'İnşaat ekspertizi',
                amount: 15000,
                date: new Date('2024-03-10'),
                category: 'ekspertiz'
              },
              {
                description: 'Mahkeme harçları',
                amount: 10000,
                date: new Date('2024-03-05'),
                category: 'harç'
              }
            ]
          }
        },
        hearings: [
          {
            date: new Date('2024-05-15'),
            time: '09:00',
            courtroom: 'Salon 4',
            type: 'durusma',
            status: 'scheduled',
            notes: 'İnşaat ekspertiz raporu sunulacak',
            participants: [adminUser._id.toString()],
            documents: []
          }
        ],
        notifications: [],
        inspections: [],
        documents: [],
        status: 'active',
        priority: 'medium',
        colorCode: 'green',
        notes: 'Büyük inşaat projesi uyuşmazlığı. Teknik detaylar karışık.',
        tags: ['inşaat', 'sözleşme', 'ticaret'],
        createdBy: adminUser._id
      }
    ];
    
    await Case.insertMany(cases);
    console.log(`✅ ${cases.length} dava oluşturuldu`);
  } catch (error) {
    console.error('❌ Dava oluşturma hatası:', error);
  }
}

function getDefaultPermissions(role: string) {
  const permissions = {
    manager: [
      { module: 'clients', actions: ['read', 'write', 'delete', 'approve'] },
      { module: 'cases', actions: ['read', 'write', 'delete', 'approve'] },
      { module: 'financial', actions: ['read', 'write', 'delete', 'approve'] },
      { module: 'users', actions: ['read', 'write', 'delete'] },
      { module: 'reports', actions: ['read', 'write', 'export'] }
    ],
    lawyer: [
      { module: 'clients', actions: ['read', 'write'] },
      { module: 'cases', actions: ['read', 'write'] },
      { module: 'financial', actions: ['read'] },
      { module: 'reports', actions: ['read', 'export'] }
    ],
    assistant: [
      { module: 'clients', actions: ['read', 'write'] },
      { module: 'cases', actions: ['read', 'write'] },
      { module: 'reports', actions: ['read'] }
    ],
    secretary: [
      { module: 'clients', actions: ['read'] },
      { module: 'cases', actions: ['read'] },
      { module: 'reports', actions: ['read'] }
    ],
    accountant: [
      { module: 'clients', actions: ['read'] },
      { module: 'cases', actions: ['read'] },
      { module: 'financial', actions: ['read', 'write', 'approve'] },
      { module: 'reports', actions: ['read', 'write', 'export'] }
    ],
    intern: [
      { module: 'clients', actions: ['read'] },
      { module: 'cases', actions: ['read'] }
    ]
  };

  return permissions[role as keyof typeof permissions] || [];
}

async function runSeed() {
  try {
    console.log('🌱 Seed verisi oluşturuluyor...');
    
    await connectDB();
    await clearDatabase();
    
    const users = await createUsers();
    const clients = await createClients(users);
    await createCases(users, clients);
    
    console.log('✅ Tüm seed verisi başarıyla oluşturuldu!');
    console.log('📋 Oluşturulan veriler:');
    console.log(`   👥 ${users.length} kullanıcı`);
    console.log(`   🏢 ${clients.length} müvekkil`);
    console.log(`   ⚖️  4 dava`);
    console.log('');
    console.log('🔐 Giriş bilgileri:');
    console.log('   Admin: murat.hayzaran@hukukburosu.com / admin123456');
    console.log('   Avukat: ayse.kaya@hukukburosu.com / lawyer123456');
    console.log('   Asistan: mehmet.ozkan@hukukburosu.com / assistant123456');
    console.log('   Sekreter: zeynep.demir@hukukburosu.com / secretary123456');
    console.log('   Muhasebeci: ali.yilmaz@hukukburosu.com / accountant123456');
    
  } catch (error) {
    console.error('❌ Seed hatası:', error);
  } finally {
    await mongoose.disconnect();
    console.log('📝 Veritabanı bağlantısı kapatıldı');
    process.exit(0);
  }
}

// Eğer bu dosya doğrudan çalıştırılıyorsa seed'i çalıştır
if (require.main === module) {
  runSeed();
}

export { runSeed };