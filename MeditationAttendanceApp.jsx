import React, { useState, useEffect } from 'react';
import { Sparkles, Users, Calendar, Award, Plus, Trash2, Check, X } from 'lucide-react';

const MeditationAttendanceApp = () => {
  const [currentView, setCurrentView] = useState('login');
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState({});
  const [meetings, setMeetings] = useState({});
  const [attendances, setAttendances] = useState({});
  const [showCelebration, setShowCelebration] = useState(false);
  const [celebrationMessage, setCelebrationMessage] = useState('');
  const [confirmDialog, setConfirmDialog] = useState(null);

  const ADMINS = ['admin1', 'admin2', 'admin3', 'admin4', 'admin5', 'admin6'];
  const CENTERS = ['강남', '서울대입구역', '홍대', '야외활동'];
  const COURSES = ['1', '2', '3', '4', '5', '6', '7', '희망반', '행복반'];
  const CENTER_EXAMPLES = ['서울대입구역', '홍대입구역', '대학로'];
  
  const ENCOURAGEMENT_MESSAGES = [
    '오늘도 함께해주셔서 감사합니다! 🙏',
    '명상의 여정을 응원합니다! ✨',
    '꾸준한 실천이 아름답습니다! 💫',
    '함께 성장하는 우리! 🌟',
    '오늘도 평화로운 시간 되세요! 🧘',
    '마음을 돌보는 당신이 멋져요! 💖'
  ];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [usersResult, meetingsResult, attendancesResult] = await Promise.all([
        window.storage.get('users', true).catch(() => null),
        window.storage.get('meetings', true).catch(() => null),
        window.storage.get('attendances', true).catch(() => null)
      ]);

      if (usersResult?.value) setUsers(JSON.parse(usersResult.value));
      if (meetingsResult?.value) setMeetings(JSON.parse(meetingsResult.value));
      if (attendancesResult?.value) setAttendances(JSON.parse(attendancesResult.value));
    } catch (error) {
      console.log('데이터 로드 중 오류:', error);
    }
  };

  const saveData = async (type, data) => {
    try {
      await window.storage.set(type, JSON.stringify(data), true);
    } catch (error) {
      console.error('저장 실패:', error);
    }
  };

  const handleLogin = (userId) => {
    if (users[userId]) {
      setCurrentUser({ userId, ...users[userId] });
      setCurrentView('main');
    } else {
      alert('등록되지 않은 아이디입니다.');
    }
  };

  const handleSignup = (userId, name, center, course) => {
    if (users[userId]) {
      alert('이미 존재하는 아이디입니다.');
      return;
    }
    const newUsers = { ...users, [userId]: { name, center, course } };
    setUsers(newUsers);
    saveData('users', newUsers);
    setCurrentUser({ userId, name, center, course });
    setCurrentView('main');
  };

  const createMeeting = (date, center) => {
    const newMeetings = { ...meetings, [date]: { center, createdBy: currentUser.userId, isOpen: true } };
    setMeetings(newMeetings);
    saveData('meetings', newMeetings);
  };

  const toggleMeeting = (date) => {
    const newMeetings = { 
      ...meetings, 
      [date]: { ...meetings[date], isOpen: !meetings[date].isOpen } 
    };
    setMeetings(newMeetings);
    saveData('meetings', newMeetings);
  };

  const deleteMeeting = (date) => {
    const newMeetings = { ...meetings };
    delete newMeetings[date];
    setMeetings(newMeetings);
    saveData('meetings', newMeetings);

    const newAttendances = { ...attendances };
    delete newAttendances[date];
    setAttendances(newAttendances);
    saveData('attendances', newAttendances);
  };

  const deleteAttendance = (date, userId) => {
    const newAttendances = { ...attendances };
    if (newAttendances[date]) {
      delete newAttendances[date][userId];
      if (Object.keys(newAttendances[date]).length === 0) {
        delete newAttendances[date];
      }
    }
    setAttendances(newAttendances);
    saveData('attendances', newAttendances);
  };

  const markAttendance = (date, updatedCenter, updatedCourse) => {
    if (updatedCenter || updatedCourse) {
      const newUsers = { 
        ...users, 
        [currentUser.userId]: { 
          ...users[currentUser.userId],
          ...(updatedCenter && { center: updatedCenter }),
          ...(updatedCourse && { course: updatedCourse })
        } 
      };
      setUsers(newUsers);
      saveData('users', newUsers);
      setCurrentUser({ ...currentUser, center: updatedCenter || currentUser.center, course: updatedCourse || currentUser.course });
    }

    const newAttendances = { 
      ...attendances, 
      [date]: { ...(attendances[date] || {}), [currentUser.userId]: true } 
    };
    setAttendances(newAttendances);
    saveData('attendances', newAttendances);

    const randomMessage = ENCOURAGEMENT_MESSAGES[Math.floor(Math.random() * ENCOURAGEMENT_MESSAGES.length)];
    setCelebrationMessage(randomMessage);
    setShowCelebration(true);
    setTimeout(() => setShowCelebration(false), 3000);
  };

  const getRanking = () => {
    return Object.keys(users)
      .map(userId => {
        const count = Object.keys(attendances).filter(date => attendances[date]?.[userId]).length;
        return { userId, ...users[userId], count };
      })
      .sort((a, b) => b.count - a.count);
  };

  const isAdmin = currentUser && ADMINS.includes(currentUser.userId);
  const todayDate = new Date().toISOString().split('T')[0];
  const todayMeeting = meetings[todayDate];

  if (currentView === 'login') {
    return <LoginView onLogin={handleLogin} onSignup={() => setCurrentView('signup')} />;
  }

  if (currentView === 'signup') {
    return <SignupView onSignup={handleSignup} onBack={() => setCurrentView('login')} courses={COURSES} centerExamples={CENTER_EXAMPLES} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100">
      {showCelebration && <CelebrationEffect message={celebrationMessage} />}
      {confirmDialog && (
        <ConfirmDialog
          message={confirmDialog.message}
          onConfirm={() => {
            confirmDialog.onConfirm();
            setConfirmDialog(null);
          }}
          onCancel={() => setConfirmDialog(null)}
        />
      )}
      
      <header className="bg-gradient-to-r from-orange-500 to-orange-600 text-white p-4 shadow-lg">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Sparkles className="w-6 h-6" />
            <h1 className="text-xl font-bold">명상 모임 출석</h1>
          </div>
          <button 
            onClick={() => { setCurrentUser(null); setCurrentView('login'); }}
            className="text-sm bg-white/20 px-3 py-1 rounded-full hover:bg-white/30 transition"
          >
            로그아웃
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 pb-20">
        <UserInfoCard user={currentUser} ranking={getRanking()} />
        
        {isAdmin && (
          <AdminPanel 
            onCreateMeeting={createMeeting}
            onToggleMeeting={toggleMeeting}
            centers={CENTERS}
            todayMeeting={todayMeeting}
          />
        )}

        <AttendanceBox 
          todayMeeting={todayMeeting}
          hasAttended={attendances[todayDate]?.[currentUser.userId]}
          onAttend={markAttendance}
          currentUser={currentUser}
          courses={COURSES}
          centerExamples={CENTER_EXAMPLES}
        />

        <RankingSection ranking={getRanking()} currentUserId={currentUser.userId} />

        <AttendanceHistory 
          meetings={meetings}
          attendances={attendances}
          currentUser={currentUser}
          isAdmin={isAdmin}
          onDeleteMeeting={(date) => {
            setConfirmDialog({
              message: '이 모임을 삭제하시겠습니까?',
              onConfirm: () => deleteMeeting(date)
            });
          }}
          onDeleteAttendance={(date, userId, userName) => {
            setConfirmDialog({
              message: `${userName}님의 출석을 삭제하시겠습니까?`,
              onConfirm: () => deleteAttendance(date, userId)
            });
          }}
          users={users}
        />
      </main>
    </div>
  );
};

const LoginView = ({ onLogin, onSignup }) => {
  const [userId, setUserId] = useState('');

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <Sparkles className="w-16 h-16 text-orange-500 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-orange-600 mb-2">명상 모임</h1>
          <p className="text-gray-600">출석 관리 시스템</p>
        </div>
        
        <div className="space-y-4">
          <input
            type="text"
            placeholder="아이디를 입력하세요"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && userId && onLogin(userId)}
            className="w-full px-4 py-3 border-2 border-orange-200 rounded-lg focus:border-orange-500 focus:outline-none"
          />
          
          <button
            onClick={() => userId && onLogin(userId)}
            className="w-full bg-gradient-to-r from-orange-500 to-orange-600 text-white py-3 rounded-lg font-semibold hover:from-orange-600 hover:to-orange-700 transition"
          >
            로그인
          </button>
          
          <button
            onClick={onSignup}
            className="w-full bg-white text-orange-600 py-3 rounded-lg font-semibold border-2 border-orange-500 hover:bg-orange-50 transition"
          >
            회원가입
          </button>
        </div>
      </div>
    </div>
  );
};

const SignupView = ({ onSignup, onBack, courses, centerExamples }) => {
  const [userId, setUserId] = useState('');
  const [name, setName] = useState('');
  const [center, setCenter] = useState('');
  const [course, setCourse] = useState('');

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <h2 className="text-2xl font-bold text-orange-600 mb-6 text-center">회원가입</h2>
        
        <div className="space-y-4">
          <input
            type="text"
            placeholder="아이디"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            className="w-full px-4 py-3 border-2 border-orange-200 rounded-lg focus:border-orange-500 focus:outline-none"
          />
          
          <input
            type="text"
            placeholder="이름"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-3 border-2 border-orange-200 rounded-lg focus:border-orange-500 focus:outline-none"
          />
          
          <div>
            <input
              type="text"
              placeholder="명상센터 (예: 서울대입구역, 홍대입구역, 대학로)"
              value={center}
              onChange={(e) => setCenter(e.target.value)}
              className="w-full px-4 py-3 border-2 border-orange-200 rounded-lg focus:border-orange-500 focus:outline-none"
            />
            <p className="text-xs text-gray-500 mt-1 px-1">예시: {centerExamples.join(', ')}</p>
          </div>
          
          <select
            value={course}
            onChange={(e) => setCourse(e.target.value)}
            className="w-full px-4 py-3 border-2 border-orange-200 rounded-lg focus:border-orange-500 focus:outline-none"
          >
            <option value="">과정 선택</option>
            {courses.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          
          <button
            onClick={() => userId && name && center && course && onSignup(userId, name, center, course)}
            className="w-full bg-gradient-to-r from-orange-500 to-orange-600 text-white py-3 rounded-lg font-semibold hover:from-orange-600 hover:to-orange-700 transition"
          >
            가입하기
          </button>
          
          <button
            onClick={onBack}
            className="w-full bg-gray-100 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-200 transition"
          >
            돌아가기
          </button>
        </div>
      </div>
    </div>
  );
};

const CelebrationEffect = ({ message }) => {
  return (
    <div className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center">
      <div className="animate-bounce">
        <div className="bg-gradient-to-r from-orange-400 to-orange-600 text-white text-2xl font-bold px-8 py-6 rounded-2xl shadow-2xl">
          {message}
        </div>
      </div>
      {[...Array(20)].map((_, i) => (
        <div
          key={i}
          className="absolute animate-ping"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 0.5}s`,
            animationDuration: '1s'
          }}
        >
          <Sparkles className="w-8 h-8 text-orange-500" />
        </div>
      ))}
    </div>
  );
};

const ConfirmDialog = ({ message, onConfirm, onCancel }) => {
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full">
        <p className="text-lg text-gray-800 mb-6">{message}</p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-300 transition"
          >
            취소
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 bg-red-500 text-white py-3 rounded-lg font-semibold hover:bg-red-600 transition"
          >
            삭제
          </button>
        </div>
      </div>
    </div>
  );
};

const UserInfoCard = ({ user, ranking }) => {
  const userRank = ranking.findIndex(r => r.userId === user.userId) + 1;
  const userAttendanceCount = ranking.find(r => r.userId === user.userId)?.count || 0;

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">{user.name}님</h2>
          <p className="text-gray-600">{user.center} · {user.course}</p>
        </div>
        <div className="text-right">
          <div className="text-3xl font-bold text-orange-600">#{userRank}</div>
          <p className="text-sm text-gray-600">총 {userAttendanceCount}회 참석</p>
        </div>
      </div>
    </div>
  );
};

const AdminPanel = ({ onCreateMeeting, onToggleMeeting, centers, todayMeeting }) => {
  const [selectedCenter, setSelectedCenter] = useState(centers[0]);
  const todayDate = new Date().toISOString().split('T')[0];

  return (
    <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl shadow-lg p-6 mb-6 text-white">
      <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
        <Users className="w-6 h-6" />
        관리자 패널
      </h3>
      
      {todayMeeting ? (
        <div className="space-y-3">
          <div className="bg-white/20 rounded-lg p-4">
            <p className="font-semibold">오늘 모임 정보</p>
            <p className="text-sm">센터: {todayMeeting.center}</p>
            <p className="text-sm">
              상태: {todayMeeting.isOpen ? '✅ 출석 가능' : '🔒 출석 마감'}
            </p>
          </div>
          <button
            onClick={() => onToggleMeeting(todayDate)}
            className={`w-full px-6 py-3 rounded-lg font-semibold transition flex items-center justify-center gap-2 ${
              todayMeeting.isOpen 
                ? 'bg-red-500 hover:bg-red-600 text-white' 
                : 'bg-green-500 hover:bg-green-600 text-white'
            }`}
          >
            {todayMeeting.isOpen ? '🔒 모임 마감하기' : '✅ 모임 다시 열기'}
          </button>
        </div>
      ) : (
        <div className="flex gap-2">
          <select
            value={selectedCenter}
            onChange={(e) => setSelectedCenter(e.target.value)}
            className="flex-1 px-4 py-2 rounded-lg bg-white text-gray-800"
          >
            {centers.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <button
            onClick={() => onCreateMeeting(todayDate, selectedCenter)}
            className="bg-white text-orange-600 px-6 py-2 rounded-lg font-semibold hover:bg-orange-50 transition flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            오늘 모임 열기
          </button>
        </div>
      )}
    </div>
  );
};

const AttendanceBox = ({ todayMeeting, hasAttended, onAttend, currentUser, courses, centerExamples }) => {
  const [showConfirm, setShowConfirm] = useState(false);
  const [tempCenter, setTempCenter] = useState(currentUser.center);
  const [tempCourse, setTempCourse] = useState(currentUser.course);
  const todayDate = new Date().toISOString().split('T')[0];

  const handleAttendClick = () => {
    if (!todayMeeting) {
      alert('오늘은 열린 모임이 없습니다.');
      return;
    }
    if (!todayMeeting.isOpen) {
      alert('출석이 마감되었습니다.');
      return;
    }
    if (hasAttended) {
      alert('이미 출석하셨습니다!');
      return;
    }
    setShowConfirm(true);
  };

  const confirmAttendance = () => {
    onAttend(todayDate, tempCenter, tempCourse);
    setShowConfirm(false);
  };

  if (showConfirm) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
        <h3 className="text-xl font-bold text-orange-600 mb-4">정보 확인</h3>
        <p className="text-gray-700 mb-4">출석 전 센터와 과정 정보를 확인해주세요</p>
        
        <div className="space-y-4 mb-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">명상센터</label>
            <input
              type="text"
              value={tempCenter}
              onChange={(e) => setTempCenter(e.target.value)}
              placeholder="예: 서울대입구역, 홍대입구역, 대학로"
              className="w-full px-4 py-2 border-2 border-orange-200 rounded-lg focus:border-orange-500 focus:outline-none"
            />
          </div>
          
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">과정</label>
            <select
              value={tempCourse}
              onChange={(e) => setTempCourse(e.target.value)}
              className="w-full px-4 py-2 border-2 border-orange-200 rounded-lg focus:border-orange-500 focus:outline-none"
            >
              {courses.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
        
        <div className="flex gap-2">
          <button
            onClick={confirmAttendance}
            className="flex-1 bg-gradient-to-r from-orange-500 to-orange-600 text-white py-3 rounded-lg font-semibold hover:from-orange-600 hover:to-orange-700 transition"
          >
            확인 및 출석하기
          </button>
          <button
            onClick={() => setShowConfirm(false)}
            className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-300 transition"
          >
            취소
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-orange-100 to-orange-200 rounded-2xl shadow-lg p-8 mb-6 relative overflow-hidden">
      <div className="absolute top-4 right-4 text-6xl">🧘</div>
      
      <h3 className="text-2xl font-bold text-orange-800 mb-2">오늘의 출석</h3>
      {todayMeeting && (
        <p className="text-orange-700 mb-4">모임 장소: {todayMeeting.center}</p>
      )}
      
      <button
        onClick={handleAttendClick}
        disabled={!todayMeeting || !todayMeeting.isOpen || hasAttended}
        className={`w-full py-4 rounded-xl font-bold text-lg transition shadow-lg ${
          hasAttended 
            ? 'bg-green-500 text-white cursor-not-allowed' 
            : todayMeeting && todayMeeting.isOpen
            ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white hover:from-orange-600 hover:to-orange-700 transform hover:scale-105'
            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
        }`}
      >
        {hasAttended ? (
          <span className="flex items-center justify-center gap-2">
            <Check className="w-6 h-6" />
            출석 완료!
          </span>
        ) : todayMeeting && todayMeeting.isOpen ? (
          '출석하기'
        ) : todayMeeting && !todayMeeting.isOpen ? (
          '출석 마감됨'
        ) : (
          '오늘은 모임이 없습니다'
        )}
      </button>
    </div>
  );
};

const RankingSection = ({ ranking, currentUserId }) => {
  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
      <h3 className="text-xl font-bold text-orange-600 mb-4 flex items-center gap-2">
        <Award className="w-6 h-6" />
        출석 랭킹
      </h3>
      
      <div className="space-y-2">
        {ranking.slice(0, 10).map((user, index) => (
          <div
            key={user.userId}
            className={`flex items-center justify-between p-4 rounded-lg transition ${
              user.userId === currentUserId
                ? 'bg-orange-100 border-2 border-orange-500'
                : 'bg-gray-50 hover:bg-gray-100'
            }`}
          >
            <div className="flex items-center gap-4">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                index === 0 ? 'bg-yellow-400 text-white' :
                index === 1 ? 'bg-gray-300 text-white' :
                index === 2 ? 'bg-orange-400 text-white' :
                'bg-gray-200 text-gray-600'
              }`}>
                {index + 1}
              </div>
              <div>
                <div className="font-semibold text-gray-800">{user.name}</div>
                <div className="text-sm text-gray-600">{user.center} · {user.course}</div>
              </div>
            </div>
            <div className="text-xl font-bold text-orange-600">{user.count}회</div>
          </div>
        ))}
      </div>
    </div>
  );
};

const AttendanceHistory = ({ meetings, attendances, currentUser, isAdmin, onDeleteMeeting, onDeleteAttendance, users }) => {
  const [selectedMeeting, setSelectedMeeting] = useState(null);
  const meetingDates = Object.keys(meetings).sort().reverse();

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <h3 className="text-xl font-bold text-orange-600 mb-4 flex items-center gap-2">
        <Calendar className="w-6 h-6" />
        출석 기록
      </h3>
      
      <div className="space-y-2">
        {meetingDates.map(date => {
          const attended = attendances[date]?.[currentUser.userId];
          const meeting = meetings[date];
          const isSelected = selectedMeeting === date;
          
          return (
            <div key={date}>
              <div
                className={`flex items-center justify-between p-4 rounded-lg transition ${
                  isAdmin ? 'cursor-pointer' : ''
                } ${
                  attended ? 'bg-orange-100 border-2 border-orange-500' : 'bg-gray-100'
                }`}
              >
                <div 
                  className="flex-1"
                  onClick={() => isAdmin && setSelectedMeeting(isSelected ? null : date)}
                >
                  <div className="font-semibold text-gray-800">{date}</div>
                  <div className="text-sm text-gray-600">
                    {meeting.center} 
                    {meeting.isOpen === false && <span className="ml-2 text-red-600">🔒 마감됨</span>}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {attended ? (
                    <span className="bg-orange-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
                      참석
                    </span>
                  ) : (
                    <span className="bg-gray-400 text-white px-3 py-1 rounded-full text-sm font-semibold">
                      불참
                    </span>
                  )}
                  {isAdmin && (
                    <button
                      onClick={() => onDeleteMeeting(date)}
                      className="text-red-500 hover:text-red-700 p-1"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </div>
              
              {isAdmin && isSelected && (
                <div className="mt-2 p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-semibold text-gray-700 mb-3">참석자 목록</h4>
                  <div className="space-y-2">
                    {Object.keys(attendances[date] || {}).map(userId => {
                      const user = users[userId];
                      return (
                        <div key={userId} className="flex items-center justify-between bg-white p-3 rounded hover:bg-gray-50">
                          <div className="text-sm text-gray-700">
                            • {user?.name} ({user?.center} · {user?.course})
                          </div>
                          <button
                            onClick={() => onDeleteAttendance(date, userId, user?.name)}
                            className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded transition ml-2 flex-shrink-0"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      );
                    })}
                    {Object.keys(attendances[date] || {}).length === 0 && (
                      <p className="text-sm text-gray-500">아직 참석자가 없습니다.</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MeditationAttendanceApp;

git remote add origin https://github.com/seomexico376-ui/meditation-attendance-app.git
git branch -M main
git push -u origin main