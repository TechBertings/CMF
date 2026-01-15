import { useState, useRef, useEffect } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';

export const DatePicker = ({ value, onChange, disabled = false, label, name }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [viewMode, setViewMode] = useState('days'); // 'days', 'months', 'years'
  const containerRef = useRef(null);

  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ];

  const daysOfWeek = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
        setViewMode('days');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
      days.push({
        day: prevMonthLastDay - i,
        isCurrentMonth: false,
        date: new Date(year, month - 1, prevMonthLastDay - i)
      });
    }

    for (let day = 1; day <= daysInMonth; day++) {
      days.push({
        day,
        isCurrentMonth: true,
        date: new Date(year, month, day)
      });
    }

    const remainingDays = 42 - days.length;
    for (let day = 1; day <= remainingDays; day++) {
      days.push({
        day,
        isCurrentMonth: false,
        date: new Date(year, month + 1, day)
      });
    }

    return days;
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  };

  const handleDateSelect = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const formattedDate = `${year}-${month}-${day}`;
    
    // Create a proper event object with name
    if (onChange) {
      onChange({ target: { name: name, value: formattedDate } });
    }
    setIsOpen(false);
    setViewMode('days');
  };

  const isToday = (date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const isSelected = (date) => {
    if (!value) return false;
    const selectedDate = new Date(value);
    return date.toDateString() === selectedDate.toDateString();
  };

  const previousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  };

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
  };

  const previousYear = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear() - 1, currentMonth.getMonth()));
  };

  const nextYear = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear() + 1, currentMonth.getMonth()));
  };

  const previousDecade = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear() - 10, currentMonth.getMonth()));
  };

  const nextDecade = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear() + 10, currentMonth.getMonth()));
  };

  const handleMonthSelect = (monthIndex) => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), monthIndex));
    setViewMode('days');
  };

  const handleYearSelect = (year) => {
    setCurrentMonth(new Date(year, currentMonth.getMonth()));
    setViewMode('months');
  };

  const getDecadeRange = () => {
    const year = currentMonth.getFullYear();
    const startYear = Math.floor(year / 10) * 10;
    return { start: startYear, end: startYear + 9 };
  };

  const generateYearRange = () => {
    const { start } = getDecadeRange();
    const years = [];
    for (let i = start - 1; i <= start + 10; i++) {
      years.push(i);
    }
    return years;
  };

  const days = getDaysInMonth(currentMonth);
  const decade = getDecadeRange();

  return (
    <div ref={containerRef} className="relative">
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1.5">
          {label}
        </label>
      )}
      
      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={`w-full px-3 py-2 bg-white border border-gray-300 rounded text-left text-gray-700 hover:border-blue-400 focus:outline-none focus:border-blue-500 disabled:bg-gray-50 disabled:cursor-not-allowed transition-colors text-sm flex items-center justify-between ${
          disabled ? 'opacity-50' : ''
        }`}
      >
        <span className={value ? 'text-gray-700' : 'text-gray-400'}>
          {value ? formatDate(value) : 'Select date'}
        </span>
        <Calendar className="w-4 h-4 text-gray-400" />
      </button>

      {isOpen && !disabled && (
        <div className="absolute z-50 mt-2 bg-white rounded-lg shadow-xl p-4 w-80 border border-gray-300">
          
          {/* DAYS VIEW */}
          {viewMode === 'days' && (
            <>
              <div className="flex items-center justify-between mb-4">
                <button
                  type="button"
                  onClick={previousMonth}
                  className="p-1.5 hover:bg-gray-100 rounded transition"
                >
                  <ChevronLeft className="w-5 h-5 text-gray-600" />
                </button>
                
                <button
                  type="button"
                  onClick={() => setViewMode('months')}
                  className="text-gray-900 font-medium hover:bg-gray-100 px-3 py-1 rounded transition"
                >
                  {months[currentMonth.getMonth()]} {currentMonth.getFullYear()}
                </button>
                
                <button
                  type="button"
                  onClick={nextMonth}
                  className="p-1.5 hover:bg-gray-100 rounded transition"
                >
                  <ChevronRight className="w-5 h-5 text-gray-600" />
                </button>
              </div>

              <div className="grid grid-cols-7 gap-1 mb-2">
                {daysOfWeek.map(day => (
                  <div key={day} className="text-center text-xs font-medium text-gray-500 py-2">
                    {day}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1">
                {days.map((dayObj, index) => {
                  const isTodayDate = isToday(dayObj.date);
                  const isSelectedDate = isSelected(dayObj.date);
                  
                  return (
                    <button
                      key={index}
                      type="button"
                      onClick={() => handleDateSelect(dayObj.date)}
                      className={`
                        p-2 text-sm rounded transition text-center
                        ${!dayObj.isCurrentMonth ? 'text-gray-400' : 'text-gray-700'}
                        ${isTodayDate && dayObj.isCurrentMonth ? 'bg-gray-900 text-white font-semibold' : ''}
                        ${isSelectedDate && !isTodayDate ? 'bg-gray-700 text-white' : ''}
                        ${!isTodayDate && !isSelectedDate && dayObj.isCurrentMonth ? 'hover:bg-gray-100' : ''}
                        ${!dayObj.isCurrentMonth ? 'hover:bg-gray-50' : ''}
                      `}
                    >
                      {dayObj.day}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {/* MONTHS VIEW */}
          {viewMode === 'months' && (
            <>
              <div className="flex items-center justify-between mb-4">
                <button
                  type="button"
                  onClick={previousYear}
                  className="p-1.5 hover:bg-gray-100 rounded transition"
                >
                  <ChevronLeft className="w-5 h-5 text-gray-600" />
                </button>
                
                <button
                  type="button"
                  onClick={() => setViewMode('years')}
                  className="text-gray-900 font-medium hover:bg-gray-100 px-3 py-1 rounded transition"
                >
                  {currentMonth.getFullYear()}
                </button>
                
                <button
                  type="button"
                  onClick={nextYear}
                  className="p-1.5 hover:bg-gray-100 rounded transition"
                >
                  <ChevronRight className="w-5 h-5 text-gray-600" />
                </button>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {months.map((month, index) => (
                  <button
                    key={month}
                    type="button"
                    onClick={() => handleMonthSelect(index)}
                    className={`
                      p-3 text-sm rounded transition text-center
                      ${currentMonth.getMonth() === index 
                        ? 'bg-gray-900 text-white font-semibold' 
                        : 'text-gray-700 hover:bg-gray-100'}
                    `}
                  >
                    {month}
                  </button>
                ))}
              </div>
            </>
          )}

          {/* YEARS VIEW */}
          {viewMode === 'years' && (
            <>
              <div className="flex items-center justify-between mb-4">
                <button
                  type="button"
                  onClick={previousDecade}
                  className="p-1.5 hover:bg-gray-100 rounded transition"
                >
                  <ChevronLeft className="w-5 h-5 text-gray-600" />
                </button>
                
                <span className="text-gray-900 font-medium">
                  {decade.start}-{decade.end}
                </span>
                
                <button
                  type="button"
                  onClick={nextDecade}
                  className="p-1.5 hover:bg-gray-100 rounded transition"
                >
                  <ChevronRight className="w-5 h-5 text-gray-600" />
                </button>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {generateYearRange().map((year) => {
                  const isOutOfRange = year < decade.start || year > decade.end;
                  return (
                    <button
                      key={year}
                      type="button"
                      onClick={() => handleYearSelect(year)}
                      className={`
                        p-3 text-sm rounded transition text-center
                        ${isOutOfRange ? 'text-gray-400' : ''}
                        ${currentMonth.getFullYear() === year && !isOutOfRange
                          ? 'bg-gray-900 text-white font-semibold' 
                          : isOutOfRange 
                            ? 'text-gray-400 hover:bg-gray-50' 
                            : 'text-gray-700 hover:bg-gray-100'}
                      `}
                    >
                      {year}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

// Demo Component
export default function DatePickerDemo() {
  const [date, setDate] = useState('');
  const [effectivityDate, setEffectivityDate] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'Date') setDate(value);
    if (name === 'EffectivityDate') setEffectivityDate(value);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Multi-Level DatePicker</h1>
        
        <div className="bg-white rounded-lg shadow p-6 space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <DatePicker
              label="Date"
              name="Date"
              value={date}
              onChange={handleChange}
            />
            
            <DatePicker
              label="Effectivity Date"
              name="EffectivityDate"
              value={effectivityDate}
              onChange={handleChange}
            />
          </div>

   
        </div>

   
      </div>
    </div>
  );
}