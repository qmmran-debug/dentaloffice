
import React, { useState, useEffect } from 'react';

type DocumentSubTab = 'INFO' | 'CONTACTS' | 'DOCS' | 'CREDENTIALS';

const STORAGE_KEY = 'SGP_DOCUMENT_DATA';

const DocumentModule: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<DocumentSubTab>('INFO');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // 데이터 상태 관리
  const [infoData, setInfoData] = useState<any[]>([]);
  const [contacts, setContacts] = useState<any[]>([]);
  const [docs, setDocs] = useState<any[]>([]);
  const [credentials, setCredentials] = useState<any[]>([]);

  // 초기 데이터 로드
  useEffect(() => {
    const savedData = localStorage.getItem(STORAGE_KEY);
    if (savedData) {
      const parsed = JSON.parse(savedData);
      setInfoData(parsed.infoData || []);
      setContacts(parsed.contacts || []);
      setDocs(parsed.docs || []);
      setCredentials(parsed.credentials || []);
    } else {
      // 기본값 설정
      setInfoData([
        { label: '의료기관명', value: '서울강남플란트치과의원' },
        { label: '의료기관 기호', value: '11300000' },
        { label: '사업자등록번호', value: '000-00-00000' },
        { label: '대표원장', value: '홍길동' },
        { label: '전화번호', value: '02-123-4567' },
        { label: '팩스번호', value: '02-123-4568' },
        { label: '주소', value: '서울특별시 강남구 ...' },
        { label: '개원일', value: '2020년 01월 01일' },
      ]);
      setContacts([
        { category: '치과재료', name: '플란트몰', contact: '010-1111-2222', memo: '화요일 배송' },
        { category: '기공소', name: '에이스기공소', contact: '010-3333-4444', memo: '임플란트 전문' },
      ]);
      setDocs([
        { name: '의료기관 개설신고증', location: '상담실 내 파일함 A', status: '원본보관', fileName: '개설신고증_2024.pdf' },
        { name: '사업자등록증 사본', location: '공용 PC 문서폴더', status: '디지털화 완료', fileName: '사업자등록증_사본.jpg' },
      ]);
      setCredentials([
        { site: '건강보험심사평가원', id: 'sgp_clinic', pw: '********', type: '보험청구' },
      ]);
    }
  }, []);

  // 데이터 저장
  useEffect(() => {
    const dataToSave = { infoData, contacts, docs, credentials };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
  }, [infoData, contacts, docs, credentials]);

  // 모달 폼 상태
  const [formData, setFormData] = useState<any>({});
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleOpenModal = () => {
    setFormData({});
    setSelectedFile(null);
    setIsModalOpen(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeSubTab === 'INFO') {
      setInfoData([...infoData, { label: formData.label, value: formData.value }]);
    } else if (activeSubTab === 'CONTACTS') {
      setContacts([...contacts, { ...formData }]);
    } else if (activeSubTab === 'DOCS') {
      setDocs([...docs, { 
        ...formData, 
        fileName: selectedFile ? selectedFile.name : null 
      }]);
    } else if (activeSubTab === 'CREDENTIALS') {
      setCredentials([...credentials, { ...formData }]);
    }
    setIsModalOpen(false);
  };

  const renderContent = () => {
    switch (activeSubTab) {
      case 'INFO':
        return (
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-6 border-b bg-gray-50">
              <h3 className="text-lg font-bold text-gray-800">1. 병원 기본정보</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x border-b last:border-0">
              {infoData.map((item, index) => (
                <div key={index} className="flex p-4 items-center group">
                  <span className="w-1/3 text-xs font-bold text-gray-400 uppercase">{item.label}</span>
                  <span className="flex-grow font-semibold text-gray-700">{item.value}</span>
                  <button onClick={() => setInfoData(infoData.filter((_, i) => i !== index))} className="opacity-0 group-hover:opacity-100 p-1 text-gray-300 hover:text-red-500 transition-all">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </div>
              ))}
            </div>
          </div>
        );
      case 'CONTACTS':
        return (
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-gray-50 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4">카테고리</th>
                  <th className="px-6 py-4">거래처명</th>
                  <th className="px-6 py-4">연락처</th>
                  <th className="px-6 py-4">메모</th>
                  <th className="px-6 py-4"></th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {contacts.map((c, i) => (
                  <tr key={i} className="hover:bg-gray-50 group">
                    <td className="px-6 py-4 text-xs font-bold text-sky-600">{c.category}</td>
                    <td className="px-6 py-4 text-sm font-bold text-gray-800">{c.name}</td>
                    <td className="px-6 py-4 text-sm text-gray-600 font-medium">{c.contact}</td>
                    <td className="px-6 py-4 text-xs text-gray-400">{c.memo}</td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={() => setContacts(contacts.filter((_, idx) => idx !== i))} className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-500 transition-all">
                         <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      case 'DOCS':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {docs.map((d, i) => (
              <div key={i} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-start space-x-4 group">
                <div className="p-3 bg-sky-50 text-sky-600 rounded-xl">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div className="flex-grow">
                  <h4 className="font-bold text-gray-800">{d.name}</h4>
                  <div className="flex flex-col space-y-1 mt-2">
                    {d.fileName && (
                      <div className="flex items-center space-x-1.5 bg-gray-50 px-2 py-1 rounded-lg w-fit">
                        <svg className="w-3 h-3 text-sky-500" fill="currentColor" viewBox="0 0 20 20"><path d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" /></svg>
                        <span className="text-[10px] text-sky-600 font-bold max-w-[120px] truncate">{d.fileName}</span>
                      </div>
                    )}
                    <p className="text-[11px] text-gray-400">보관 위치: {d.location}</p>
                  </div>
                  <span className="inline-block mt-2 px-2 py-0.5 bg-gray-100 text-gray-500 rounded text-[10px] font-bold">{d.status}</span>
                </div>
                <button onClick={() => setDocs(docs.filter((_, idx) => idx !== i))} className="opacity-0 group-hover:opacity-100 p-1 text-gray-300 hover:text-red-500 transition-all">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
              </div>
            ))}
          </div>
        );
      case 'CREDENTIALS':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {credentials.map((c, i) => (
              <div key={i} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm group relative">
                <button onClick={() => setCredentials(credentials.filter((_, idx) => idx !== i))} className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 p-1 text-gray-300 hover:text-red-500 transition-all">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
                <p className="text-[10px] font-bold text-sky-500 uppercase mb-1">{c.type}</p>
                <h4 className="font-bold text-gray-800 mb-4">{c.site}</h4>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs bg-gray-50 p-2 rounded-lg">
                    <span className="text-gray-400">ID</span>
                    <span className="font-bold text-gray-700">{c.id}</span>
                  </div>
                  <div className="flex justify-between text-xs bg-gray-50 p-2 rounded-lg">
                    <span className="text-gray-400">PW</span>
                    <span className="font-bold text-gray-700 tracking-tighter">{c.pw}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      {/* 탭 네비게이션 */}
      <div className="flex flex-wrap bg-white p-1.5 rounded-2xl shadow-sm border border-gray-100 mb-8 justify-center gap-1">
        {[
          { id: 'INFO', label: '1. 병원 기본정보' },
          { id: 'CONTACTS', label: '2. 거래처 연락망' },
          { id: 'DOCS', label: '3. 개원서류 및 보관' },
          { id: 'CREDENTIALS', label: '4. 병원 ID&PW' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveSubTab(tab.id as DocumentSubTab)}
            className={`py-2.5 px-5 rounded-xl text-xs font-bold transition-all ${
              activeSubTab === tab.id ? 'bg-sky-500 text-white shadow-lg' : 'text-gray-500 hover:bg-gray-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 콘텐츠 영역 */}
      <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
        {renderContent()}
      </div>

      {/* 추가 버튼 */}
      <div className="mt-8 flex justify-end">
        <button 
          onClick={handleOpenModal}
          className="flex items-center space-x-2 px-6 py-3 bg-sky-500 text-white rounded-2xl text-sm font-bold hover:bg-sky-600 transition-all shadow-lg shadow-sky-100"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
          </svg>
          <span>새 항목 추가 (관리자 전용)</span>
        </button>
      </div>

      {/* 입력 모달 */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
          <div className="relative bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b bg-gray-50 flex justify-between items-center">
              <h3 className="text-xl font-bold text-gray-800">
                {activeSubTab === 'INFO' && '기본정보 추가'}
                {activeSubTab === 'CONTACTS' && '거래처 추가'}
                {activeSubTab === 'DOCS' && '보관 서류 추가'}
                {activeSubTab === 'CREDENTIALS' && '계정 정보 추가'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            
            <form onSubmit={handleAddItem} className="p-6 space-y-4">
              {activeSubTab === 'INFO' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase mb-1 ml-1">항목명</label>
                    <input type="text" className="w-full border-gray-200 border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-sky-500 outline-none" placeholder="예: 야간진료 요일" required onChange={(e) => setFormData({...formData, label: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase mb-1 ml-1">내용</label>
                    <input type="text" className="w-full border-gray-200 border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-sky-500 outline-none" placeholder="예: 매주 수요일" required onChange={(e) => setFormData({...formData, value: e.target.value})} />
                  </div>
                </>
              )}

              {activeSubTab === 'CONTACTS' && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-400 uppercase mb-1 ml-1">카테고리</label>
                      <input type="text" className="w-full border-gray-200 border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-sky-500 outline-none" placeholder="기공소" required onChange={(e) => setFormData({...formData, category: e.target.value})} />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-400 uppercase mb-1 ml-1">업체명</label>
                      <input type="text" className="w-full border-gray-200 border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-sky-500 outline-none" placeholder="에이스" required onChange={(e) => setFormData({...formData, name: e.target.value})} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase mb-1 ml-1">연락처</label>
                    <input type="text" className="w-full border-gray-200 border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-sky-500 outline-none" placeholder="010-0000-0000" required onChange={(e) => setFormData({...formData, contact: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase mb-1 ml-1">메모</label>
                    <input type="text" className="w-full border-gray-200 border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-sky-500 outline-none" placeholder="전달사항" onChange={(e) => setFormData({...formData, memo: e.target.value})} />
                  </div>
                </>
              )}

              {activeSubTab === 'DOCS' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase mb-1 ml-1">서류명</label>
                    <input 
                      type="text" 
                      className="w-full border-gray-200 border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-sky-500 outline-none" 
                      placeholder="예: 의료기관 개설신고증"
                      required 
                      onChange={(e) => setFormData({...formData, name: e.target.value})} 
                    />
                  </div>
                  
                  {/* 파일 업로드 섹션 */}
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase mb-1 ml-1">파일 업로드</label>
                    <div className="relative">
                      <input 
                        type="file" 
                        id="file-upload"
                        className="hidden"
                        onChange={handleFileChange}
                      />
                      <label 
                        htmlFor="file-upload"
                        className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-200 rounded-2xl cursor-pointer hover:border-sky-500 hover:bg-sky-50 transition-all bg-white"
                      >
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                          <svg className="w-8 h-8 mb-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path></svg>
                          <p className="mb-2 text-sm text-gray-500 font-bold">
                            {selectedFile ? selectedFile.name : '파일을 선택하거나 드래그하세요'}
                          </p>
                          <p className="text-xs text-gray-400 uppercase font-bold">PDF, JPG, PNG (Max. 10MB)</p>
                        </div>
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase mb-1 ml-1">보관 위치</label>
                    <input type="text" className="w-full border-gray-200 border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-sky-500 outline-none" placeholder="예: 상담실 파일함 A" required onChange={(e) => setFormData({...formData, location: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase mb-1 ml-1">상태</label>
                    <input type="text" className="w-full border-gray-200 border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-sky-500 outline-none" placeholder="원본보관/사본/스캔완료" required onChange={(e) => setFormData({...formData, status: e.target.value})} />
                  </div>
                </>
              )}

              {activeSubTab === 'CREDENTIALS' && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-400 uppercase mb-1 ml-1">사이트명</label>
                      <input type="text" className="w-full border-gray-200 border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-sky-500 outline-none" required onChange={(e) => setFormData({...formData, site: e.target.value})} />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-400 uppercase mb-1 ml-1">아이디</label>
                      <input type="text" className="w-full border-gray-200 border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-sky-500 outline-none" required onChange={(e) => setFormData({...formData, id: e.target.value})} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase mb-1 ml-1">비밀번호</label>
                    <input type="password" placeholder="••••••••" className="w-full border-gray-200 border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-sky-500 outline-none" required onChange={(e) => setFormData({...formData, pw: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase mb-1 ml-1">용도/타입</label>
                    <input type="text" className="w-full border-gray-200 border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-sky-500 outline-none" placeholder="예: 보험청구" required onChange={(e) => setFormData({...formData, type: e.target.value})} />
                  </div>
                </>
              )}

              <div className="pt-4">
                <button type="submit" className="w-full bg-sky-500 text-white font-bold py-4 rounded-2xl hover:bg-sky-600 transition-all shadow-lg shadow-sky-100">항목 저장하기</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DocumentModule;
