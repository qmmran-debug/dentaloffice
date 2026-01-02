
import React, { useState, useEffect } from 'react';

interface Post {
  id: string;
  category: 'NOTICE' | 'GENERAL';
  title: string;
  content: string;
  author: string;
  createdAt: string;
  views: number;
}

interface CalendarEvent {
  id: string;
  year: number;
  month: number;
  day: number;
  title: string;
  color: string;
  category: string;
}

const STORAGE_KEY = 'SGP_BULLETIN_DATA';
const CALENDAR_STORAGE_KEY = 'SGP_CALENDAR_DATA';

const BulletinModule: React.FC<{ currentUser: any, initialTab?: 'NOTICE' | 'CALENDAR' | 'GENERAL' }> = ({ currentUser, initialTab }) => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([]);
  const [isWriting, setIsWriting] = useState(false);
  const [isCalendarModalOpen, setIsCalendarModalOpen] = useState(false);
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'NOTICE' | 'CALENDAR' | 'GENERAL'>(initialTab || 'NOTICE');
  
  // 현재 보고 있는 달력의 연도와 월 관리 (월은 0-11)
  const [viewDate, setViewDate] = useState(new Date());

  // 일정 추가/수정 폼 상태
  const [eventFormData, setEventFormData] = useState({
    day: new Date().getDate(),
    title: '',
    category: 'seminar'
  });

  const categories = [
    { id: 'holiday', label: '공휴일/휴무', color: 'bg-red-100 text-red-600' },
    { id: 'seminar', label: '세미나/교육', color: 'bg-sky-100 text-sky-600' },
    { id: 'social', label: '회식/친목', color: 'bg-emerald-100 text-emerald-600' },
    { id: 'etc', label: '기타 일정', color: 'bg-amber-100 text-amber-600' }
  ];

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  useEffect(() => {
    const savedPosts = localStorage.getItem(STORAGE_KEY);
    if (savedPosts) {
      setPosts(JSON.parse(savedPosts));
    } else {
      const initial: Post[] = [
        { id: '1', category: 'NOTICE', title: '5월 전직원 친절 교육 안내', content: '이번주 수요일 점심시간에 친절 교육이 있습니다.', author: '관리자', createdAt: new Date().toISOString(), views: 12 },
      ];
      setPosts(initial);
    }

    const savedEvents = localStorage.getItem(CALENDAR_STORAGE_KEY);
    if (savedEvents) {
      const parsed = JSON.parse(savedEvents);
      setCalendarEvents(parsed);
    } else {
      setCalendarEvents([
        { id: 'ev-1', year: 2025, month: 4, day: 5, title: '어린이날', category: 'holiday', color: 'bg-red-100 text-red-600' },
        { id: 'ev-2', year: 2025, month: 4, day: 15, title: '전직원 세미나', category: 'seminar', color: 'bg-sky-200 text-sky-700' },
        { id: 'ev-3', year: 2025, month: 4, day: 22, title: '병원 회식', category: 'social', color: 'bg-emerald-100 text-emerald-600' },
      ]);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
  }, [posts]);

  useEffect(() => {
    localStorage.setItem(CALENDAR_STORAGE_KEY, JSON.stringify(calendarEvents));
  }, [calendarEvents]);

  const [newPost, setNewPost] = useState({
    category: 'GENERAL' as Post['category'],
    title: '',
    content: ''
  });

  const handleSubmitPost = (e: React.FormEvent) => {
    e.preventDefault();
    const post: Post = {
      id: Date.now().toString(),
      category: newPost.category,
      title: newPost.title,
      content: newPost.content,
      author: currentUser.name,
      createdAt: new Date().toISOString(),
      views: 0
    };
    setPosts([post, ...posts]);
    setIsWriting(false);
    setNewPost({ category: 'GENERAL', title: '', content: '' });
    setActiveTab(newPost.category);
  };

  const handleOpenAddModal = () => {
    setEditingEventId(null);
    setEventFormData({
      day: new Date().getDate(),
      title: '',
      category: 'seminar'
    });
    setIsCalendarModalOpen(true);
  };

  const handleOpenEditModal = (event: CalendarEvent) => {
    // 관리자이거나 권한이 있는 경우에만 수정 가능하도록 설정 가능 (현재는 전체 허용 후 저장 시 관리자 체크 가능)
    setEditingEventId(event.id);
    setEventFormData({
      day: event.day,
      title: event.title,
      category: event.category
    });
    setIsCalendarModalOpen(true);
  };

  const handleSaveEvent = (e: React.FormEvent) => {
    e.preventDefault();
    const selectedCat = categories.find(c => c.id === eventFormData.category);
    
    if (editingEventId) {
      // 수정 모드
      setCalendarEvents(calendarEvents.map(ev => 
        ev.id === editingEventId 
          ? { ...ev, day: eventFormData.day, title: eventFormData.title, category: eventFormData.category, color: selectedCat?.color || ev.color }
          : ev
      ));
    } else {
      // 추가 모드
      const newEvent: CalendarEvent = {
        id: 'ev-' + Date.now(),
        year: viewDate.getFullYear(),
        month: viewDate.getMonth(),
        day: eventFormData.day,
        title: eventFormData.title,
        category: eventFormData.category,
        color: selectedCat?.color || 'bg-gray-100 text-gray-600'
      };
      setCalendarEvents([...calendarEvents, newEvent]);
    }
    
    setIsCalendarModalOpen(false);
    setEditingEventId(null);
  };

  const handleDeleteEvent = () => {
    if (!editingEventId) return;
    if (window.confirm('이 일정을 삭제하시겠습니까?')) {
      setCalendarEvents(calendarEvents.filter(ev => ev.id !== editingEventId));
      setIsCalendarModalOpen(false);
      setEditingEventId(null);
    }
  };

  const filteredPosts = posts.filter(p => p.category === activeTab);

  // 달력 렌더링을 위한 계산
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date();
  const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;

  const prevMonth = () => setViewDate(new Date(year, month - 1, 1));
  const nextMonth = () => setViewDate(new Date(year, month + 1, 1));
  const goToday = () => setViewDate(new Date());

  const renderCalendar = () => (
    <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-sm text-center animate-in fade-in duration-500">
      <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center px-4 gap-6">
        <div className="text-left">
          <div className="flex items-center space-x-3 mb-1">
             <h3 className="text-2xl font-black text-gray-800">{year}년 {month + 1}월</h3>
             <div className="flex items-center bg-gray-100 p-1 rounded-lg">
                <button onClick={prevMonth} className="p-1 hover:bg-white hover:shadow-sm rounded transition-all text-gray-400 hover:text-sky-500">
                   <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" /></svg>
                </button>
                <button onClick={goToday} className="px-2 text-[10px] font-bold text-gray-500 hover:text-sky-500">오늘</button>
                <button onClick={nextMonth} className="p-1 hover:bg-white hover:shadow-sm rounded transition-all text-gray-400 hover:text-sky-500">
                   <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" /></svg>
                </button>
             </div>
          </div>
          <p className="text-gray-400 text-xs font-medium">원내 주요 행사 및 개인 일정을 확인하세요.</p>
        </div>
        {(currentUser?.role === 'ADMIN' || currentUser?.permissions?.BULLETIN) && (
          <button 
            onClick={handleOpenAddModal}
            className="bg-sky-500 text-white px-5 py-2.5 rounded-xl text-xs font-bold hover:bg-sky-600 transition-all flex items-center space-x-2 shadow-lg shadow-sky-100"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" /></svg>
            <span>일정 추가</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-7 gap-px bg-gray-50 border border-gray-100 rounded-2xl overflow-hidden mb-4">
        {['일','월','화','수','목','금','토'].map((d, i) => (
          <div key={d} className={`bg-white text-[11px] font-bold py-3 ${i === 0 ? 'text-red-400' : i === 6 ? 'text-sky-400' : 'text-gray-400'}`}>{d}</div>
        ))}
        
        {Array.from({length: firstDayOfMonth}).map((_, i) => (
          <div key={`empty-${i}`} className="bg-gray-50/30 h-28"></div>
        ))}

        {Array.from({length: daysInMonth}).map((_, i) => {
          const day = i + 1;
          const dayEvents = calendarEvents.filter(e => e.year === year && e.month === month && e.day === day);
          const isToday = isCurrentMonth && today.getDate() === day;
          const dayOfWeek = (firstDayOfMonth + i) % 7;

          return (
            <div key={day} className={`h-28 bg-white p-1 flex flex-col items-center justify-start transition-colors group relative border-t border-l border-gray-50 ${dayEvents.length > 0 ? 'bg-sky-50/10' : 'hover:bg-gray-50/50'}`}>
              <span className={`text-xs font-bold w-6 h-6 flex items-center justify-center rounded-full mt-1 ${
                isToday ? 'bg-sky-500 text-white shadow-md' : 
                dayOfWeek === 0 ? 'text-red-400' : 
                dayOfWeek === 6 ? 'text-sky-400' : 'text-gray-400'
              }`}>{day}</span>
              <div className="w-full space-y-0.5 mt-1 overflow-y-auto no-scrollbar px-0.5">
                {dayEvents.map((ev) => (
                  <div 
                    key={ev.id} 
                    onClick={() => handleOpenEditModal(ev)}
                    className={`px-1.5 py-0.5 text-[9px] font-bold rounded truncate w-full text-left cursor-pointer hover:brightness-95 transition-all shadow-sm ${ev.color}`}
                    title={ev.title + " (클릭하여 수정)"}
                  >
                    {ev.title}
                  </div>
                ))}
              </div>
            </div>
          );
        })}

        {Array.from({length: (7 - (firstDayOfMonth + daysInMonth) % 7) % 7}).map((_, i) => (
          <div key={`empty-end-${i}`} className="bg-gray-50/30 h-28 border-t border-l border-gray-50"></div>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-6 border-t pt-6">
        {categories.map(c => (
          <div key={c.id} className="flex items-center space-x-2">
            <div className={`w-3.5 h-3.5 rounded shadow-sm ${c.color.split(' ')[0]}`}></div>
            <span className="text-[11px] font-bold text-gray-500">{c.label}</span>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div className="flex bg-white p-1 rounded-xl border border-gray-100 shadow-sm">
          {[
            { id: 'NOTICE', label: '공지사항' },
            { id: 'CALENDAR', label: '일정 달력' },
            { id: 'GENERAL', label: '자유게시판' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id as any);
                setIsWriting(false);
              }}
              className={`px-6 py-2.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === tab.id ? 'bg-sky-500 text-white shadow-md' : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        
        {activeTab !== 'CALENDAR' && (
          <button 
            onClick={() => setIsWriting(true)}
            className="bg-sky-500 text-white px-6 py-2.5 rounded-xl font-bold text-sm shadow-lg shadow-sky-100 hover:bg-sky-600 transition-all flex items-center space-x-2"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" /></svg>
            <span>글쓰기</span>
          </button>
        )}
      </div>

      {/* 일정 추가/수정 모달 */}
      {isCalendarModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" onClick={() => setIsCalendarModalOpen(false)}></div>
          <div className="relative bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b bg-gray-50 flex justify-between items-center">
              <h3 className="text-xl font-bold text-gray-800">
                {editingEventId ? '일정 정보 수정' : `${year}년 ${month + 1}월 일정 추가`}
              </h3>
              <button onClick={() => setIsCalendarModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <form onSubmit={handleSaveEvent} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-2 ml-1">날짜 ({month + 1}월 몇 일)</label>
                <input 
                  type="number" 
                  min="1" max={daysInMonth} 
                  className="w-full border-gray-200 border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-sky-500 outline-none font-bold"
                  value={eventFormData.day}
                  onChange={(e) => setEventFormData({...eventFormData, day: parseInt(e.target.value) || 1})}
                  required 
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-2 ml-1">일정 제목</label>
                <input 
                  type="text" 
                  placeholder="예: 5월 전직원 워크숍"
                  className="w-full border-gray-200 border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-sky-500 outline-none font-bold"
                  value={eventFormData.title}
                  onChange={(e) => setEventFormData({...eventFormData, title: e.target.value})}
                  required 
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-2 ml-1">카테고리 선택</label>
                <div className="grid grid-cols-2 gap-2">
                  {categories.map(cat => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setEventFormData({...eventFormData, category: cat.id})}
                      className={`px-3 py-3 rounded-xl text-[11px] font-bold border transition-all ${
                        eventFormData.category === cat.id 
                        ? 'border-sky-500 bg-sky-50 text-sky-600 ring-2 ring-sky-100 shadow-sm' 
                        : 'border-gray-100 bg-gray-50 text-gray-400 hover:bg-gray-100'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="pt-4 flex flex-col space-y-2">
                <button type="submit" className="w-full bg-sky-500 text-white font-bold py-4 rounded-2xl hover:bg-sky-600 transition-all shadow-lg shadow-sky-100">
                  {editingEventId ? '수정 내용 저장' : '이 날짜에 저장하기'}
                </button>
                {editingEventId && (
                  <button 
                    type="button" 
                    onClick={handleDeleteEvent}
                    className="w-full bg-red-50 text-red-500 font-bold py-4 rounded-2xl hover:bg-red-100 transition-all border border-red-100"
                  >
                    일정 삭제하기
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      {isWriting && (
        <div className="bg-white p-6 rounded-3xl border border-sky-100 shadow-xl mb-8 animate-in slide-in-from-top-4">
          <h3 className="text-lg font-bold text-gray-800 mb-4">게시글 작성하기</h3>
          <form onSubmit={handleSubmitPost} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <select 
                value={newPost.category}
                onChange={(e) => setNewPost({...newPost, category: e.target.value as any})}
                className="border-gray-200 border rounded-xl px-4 py-3 text-sm font-bold focus:ring-2 focus:ring-sky-500 outline-none"
              >
                <option value="GENERAL">자유게시판</option>
                <option value="NOTICE">공지사항</option>
              </select>
              <input 
                type="text" 
                placeholder="제목을 입력하세요" 
                className="md:col-span-3 border-gray-200 border rounded-xl px-4 py-3 text-sm font-bold focus:ring-2 focus:ring-sky-500 outline-none"
                required
                value={newPost.title}
                onChange={(e) => setNewPost({...newPost, title: e.target.value})}
              />
            </div>
            <textarea 
              placeholder="내용을 입력하세요" 
              className="w-full h-32 border-gray-200 border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-sky-500 outline-none resize-none"
              required
              value={newPost.content}
              onChange={(e) => setNewPost({...newPost, content: e.target.value})}
            />
            <div className="flex justify-end space-x-2">
              <button type="button" onClick={() => setIsWriting(false)} className="px-6 py-2 text-gray-400 font-bold text-sm">취소</button>
              <button type="submit" className="bg-sky-500 text-white px-8 py-2.5 rounded-xl font-bold text-sm">등록하기</button>
            </div>
          </form>
        </div>
      )}

      {activeTab === 'CALENDAR' ? (
        renderCalendar()
      ) : (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden animate-in fade-in duration-500">
          <div className="divide-y">
            {filteredPosts.length === 0 ? (
              <div className="p-20 text-center text-gray-400 font-medium">등록된 게시글이 없습니다.</div>
            ) : (
              filteredPosts.map((post) => (
                <div key={post.id} className="p-6 hover:bg-gray-50 transition-colors cursor-pointer group">
                  <div className="flex items-center space-x-3 mb-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-black ${
                      post.category === 'NOTICE' ? 'bg-red-50 text-red-500' : 'bg-gray-100 text-gray-400'
                    }`}>
                      {post.category === 'NOTICE' ? '공지' : '일반'}
                    </span>
                    <span className="text-[11px] text-gray-400 font-medium">{new Date(post.createdAt).toLocaleDateString()}</span>
                  </div>
                  <h4 className="text-lg font-bold text-gray-800 group-hover:text-sky-600 transition-colors">{post.title}</h4>
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center space-x-2">
                      <div className="w-6 h-6 bg-sky-100 rounded-full flex items-center justify-center text-[10px] font-bold text-sky-600">
                        {post.author[0]}
                      </div>
                      <span className="text-xs font-bold text-gray-600">{post.author}</span>
                    </div>
                    <div className="flex items-center space-x-3 text-gray-400 text-xs">
                      <span className="flex items-center space-x-1">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                        <span>{post.views}</span>
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default BulletinModule;
