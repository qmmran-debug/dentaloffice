
import React, { useState } from 'react';

type ManualSubTab = 'CLINIC' | 'DESK';

const ManualModule: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<ManualSubTab>('CLINIC');

  const manuals = {
    CLINIC: [
      { id: 1, title: '기본 기구 준비 및 멸균 관리', content: '진료실 기본 기구 세팅 방법 및 Autoclave 사용법 가이드입니다.' },
      { id: 2, title: '체어 사이드 어시스트 프로토콜', content: '각 진료 항목별 어시스트 위치 및 기구 전달 순서 매뉴얼입니다.' },
      { id: 3, title: '임플란트 수술 준비 매뉴얼', content: '수술실 세팅, 엔진 조작법 및 수술 기구 소독 프로토콜입니다.' },
    ],
    DESK: [
      { id: 1, title: '초진 환자 접수 및 상담 응대', content: '환자 내원 시 첫 인사부터 문진표 작성 안내까지의 응대 매뉴얼입니다.' },
      { id: 2, title: '진료비 수납 및 예약 관리 시스템', content: '보험 청구 기초 및 효율적인 예약 스케줄 관리 방법 가이드입니다.' },
      { id: 3, title: '전화 상담 및 리콜 관리', content: '친절한 전화 응대 멘트 및 환자 사후 관리(리콜) 스케줄링 방법입니다.' },
    ]
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex bg-white p-1.5 rounded-2xl shadow-sm border border-gray-100 mb-8 max-w-sm mx-auto">
        <button
          onClick={() => setActiveSubTab('CLINIC')}
          className={`flex-1 py-3 px-6 rounded-xl text-sm font-bold transition-all ${
            activeSubTab === 'CLINIC' ? 'bg-sky-500 text-white shadow-lg shadow-sky-100' : 'text-gray-500 hover:bg-gray-50'
          }`}
        >
          1. 진료실
        </button>
        <button
          onClick={() => setActiveSubTab('DESK')}
          className={`flex-1 py-3 px-6 rounded-xl text-sm font-bold transition-all ${
            activeSubTab === 'DESK' ? 'bg-sky-500 text-white shadow-lg shadow-sky-100' : 'text-gray-500 hover:bg-gray-50'
          }`}
        >
          2. 데스크
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {manuals[activeSubTab].map((item) => (
          <div key={item.id} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-10 h-10 bg-sky-50 text-sky-600 rounded-xl flex items-center justify-center font-bold mb-4">
              {item.id}
            </div>
            <h3 className="text-lg font-bold text-gray-800 mb-3">{item.title}</h3>
            <p className="text-sm text-gray-500 leading-relaxed mb-6">
              {item.content}
            </p>
            <button className="w-full py-2.5 bg-gray-50 text-gray-600 text-xs font-bold rounded-xl hover:bg-gray-100 transition-colors">
              매뉴얼 전문 보기
            </button>
          </div>
        ))}
      </div>

      <div className="mt-12 p-8 bg-sky-50 rounded-3xl border border-sky-100 flex flex-col items-center text-center">
        <div className="text-3xl mb-4">📂</div>
        <h4 className="text-sky-800 font-bold mb-2">추가 매뉴얼 업데이트 요청</h4>
        <p className="text-sky-600/70 text-sm max-w-md">
          필요한 매뉴얼이 리스트에 없나요? 관리자에게 새로운 매뉴얼 등록을 요청하여 병원 업무의 표준화를 함께 만들어가세요.
        </p>
        <button className="mt-6 px-6 py-2 bg-white text-sky-600 font-bold text-sm rounded-full shadow-sm hover:shadow-md transition-all">
          등록 요청하기
        </button>
      </div>
    </div>
  );
};

export default ManualModule;
