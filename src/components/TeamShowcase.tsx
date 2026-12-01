import React, { useEffect, useRef, useState } from 'react';
import { Award, BookOpen, Briefcase, GraduationCap, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { TEAM_MEMBERS } from '../data/zarinxamData';
import { TeamMember } from '../types';

export const TeamShowcase: React.FC = () => {
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [onlineCount] = useState<number>(() => Math.floor(Math.random() * 41) + 5);
  const [animatedStats, setAnimatedStats] = useState({
    users: 0,
    staff: 0,
    online: 0,
  });
  const [gaugeReady, setGaugeReady] = useState(false);

  const statsRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const hasCountedRef = useRef(false);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedMember(null);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  useEffect(() => {
    if (selectedMember) {
      setGaugeReady(false);
      const t = setTimeout(() => setGaugeReady(true), 120);
      return () => clearTimeout(t);
    }
    setGaugeReady(false);
  }, [selectedMember]);

  useEffect(() => {
    const el = statsRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasCountedRef.current) {
            hasCountedRef.current = true;
            const steps = 32;
            let currentStep = 0;
            const timer = setInterval(() => {
              currentStep++;
              const progress = Math.min(1, currentStep / steps);
              setAnimatedStats({
                users: Math.round(800000 * progress),
                staff: Math.round(50 * progress),
                online: Math.round(onlineCount * progress),
              });
              if (currentStep >= steps) clearInterval(timer);
            }, 35);
          }
        });
      },
      { threshold: 0.3 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [onlineCount]);

  const scrollTrack = (direction: 'left' | 'right') => {
    if (!trackRef.current) return;
    const offset = direction === 'left' ? -280 : 280;
    trackRef.current.scrollBy({ left: offset, behavior: 'smooth' });
  };

  return (
    <section id="team" className="w-full py-12 lg:py-16 bg-[#1a1c1e]/60 scroll-mt-24">
      <div className="max-w-7xl mx-auto px-4 md:px-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold text-[#E9D19B] tracking-wide mb-1">
              سرمایه انسانی و اساتید زرین‌اکزم
            </p>
            <h2 className="text-2xl lg:text-4xl font-extrabold text-white">
              پنجره‌ای کوچک از <span className="text-[#E9D19B]">آشنایی بزرگ</span>
            </h2>
            <p className="text-sm lg:text-base text-[#d0c5b5] mt-1">
              نمونه‌ای از اعضای خانواده بزرگ زرین‌اکزم — برای مشاهده رزومه و شاخص‌های تخصصی روی هر کارت کلیک کنید.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => scrollTrack('right')}
              aria-label="اسکرول به راست"
              className="w-10 h-10 rounded-xl bg-[#202327] border border-white/10 text-[#d0c5b5] hover:border-[#E9D19B]/60 hover:text-[#E9D19B] flex items-center justify-center cursor-pointer transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => scrollTrack('left')}
              aria-label="اسکرول به چپ"
              className="w-10 h-10 rounded-xl bg-[#202327] border border-white/10 text-[#d0c5b5] hover:border-[#E9D19B]/60 hover:text-[#E9D19B] flex items-center justify-center cursor-pointer transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Horizontal Interactive Team Gallery */}
        <div
          ref={trackRef}
          className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory scroll-smooth"
        >
          {TEAM_MEMBERS.map((member) => {
            const imgFailed = failedImages[member.id];
            return (
              <button
                key={member.id}
                type="button"
                onClick={() => setSelectedMember(member)}
                className="flex-none w-56 sm:w-60 rounded-2xl bg-[#202327] border border-white/10 hover:border-[#E9D19B]/60 p-5 text-center flex flex-col items-center justify-between gap-3 snap-start transition-transform hover:-translate-y-1 cursor-pointer group focus-visible:outline-2 focus-visible:outline-[#E9D19B]"
              >
                <div className="flex flex-col items-center gap-3">
                  {imgFailed ? (
                    <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#2b261c] to-[#141619] border-2 border-[#E9D19B]/60 flex items-center justify-center text-2xl font-black text-[#E9D19B]">
                      {member.name.charAt(0)}
                    </div>
                  ) : (
                    <img
                      src={member.imageUrl}
                      alt={member.name}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [member.id]: true }))
                      }
                      className="w-24 h-24 rounded-full object-cover border-2 border-[#E9D19B]/50 group-hover:border-[#E9D19B] transition-colors bg-[#141619]"
                    />
                  )}

                  <div>
                    <h3 className="text-lg font-bold text-white">{member.name}</h3>
                    <p className="text-xs text-[#E9D19B] font-medium mt-0.5">{member.title}</p>
                    <p className="text-[11px] text-[#B9BFC6] mt-1 line-clamp-1">
                      {member.university}
                    </p>
                  </div>
                </div>

                <span className="text-[11px] font-semibold text-[#d0c5b5] group-hover:text-[#E9D19B] pt-2 border-t border-white/5 w-full">
                  مشاهده پروفایل و امتیازات
                </span>
              </button>
            );
          })}
        </div>

        {/* 3 Live Authentic Stats Boxes from htmlZ */}
        <div
          ref={statsRef}
          className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8"
        >
          <div className="rounded-2xl bg-[#202327] border border-white/10 p-6 text-center">
            <div className="text-3xl lg:text-4xl font-black text-[#E9D19B] tabular-nums">
              {animatedStats.users.toLocaleString('fa-IR')}+
            </div>
            <div className="text-sm text-[#d0c5b5] mt-1.5">کاربران فعال</div>
          </div>

          <div className="rounded-2xl bg-[#202327] border border-white/10 p-6 text-center">
            <div className="text-3xl lg:text-4xl font-black text-[#E9D19B] tabular-nums">
              {animatedStats.staff.toLocaleString('fa-IR')}+
            </div>
            <div className="text-sm text-[#d0c5b5] mt-1.5">پرسنل آکادمی زرین‌اکزم</div>
          </div>

          <div className="rounded-2xl bg-[#202327] border border-white/10 p-6 text-center">
            <div className="text-3xl lg:text-4xl font-black text-[#E9D19B] tabular-nums">
              {animatedStats.online.toLocaleString('fa-IR')}+
            </div>
            <div className="text-sm text-[#d0c5b5] mt-1.5">کاربران آنلاین هم‌اکنون</div>
          </div>
        </div>
      </div>

      {/* Team Member Profile Modal */}
      {selectedMember && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedMember(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="team-modal-name"
        >
          <div
            className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#1a1c1e] border border-[#E9D19B]/40 p-6 lg:p-8 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedMember(null)}
              aria-label="بستن پروفایل"
              className="w-9 h-9 rounded-full bg-[#282a2c] text-[#d0c5b5] hover:text-white flex items-center justify-center absolute top-4 left-4 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex flex-col items-center text-center gap-3 pb-5 border-b border-white/10">
              {failedImages[selectedMember.id] ? (
                <div className="w-28 h-28 rounded-full bg-gradient-to-br from-[#2b261c] to-[#141619] border-2 border-[#E9D19B] flex items-center justify-center text-3xl font-black text-[#E9D19B]">
                  {selectedMember.name.charAt(0)}
                </div>
              ) : (
                <img
                  src={selectedMember.imageUrl}
                  alt={selectedMember.name}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setFailedImages((prev) => ({ ...prev, [selectedMember.id]: true }))
                  }
                  className="w-28 h-28 rounded-full object-cover border-2 border-[#E9D19B]"
                />
              )}

              <div>
                <h3 id="team-modal-name" className="text-2xl font-extrabold text-white">
                  {selectedMember.name}
                </h3>
                <p className="text-sm font-semibold text-[#E9D19B] mt-0.5">
                  {selectedMember.title}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-[#d0c5b5] mt-1">
                <span className="inline-flex items-center gap-1.5">
                  <GraduationCap className="w-4 h-4 text-[#E9D19B]" />
                  <span>{selectedMember.university}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-[#E9D19B]" />
                  <span>{selectedMember.department}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Briefcase className="w-4 h-4 text-[#E9D19B]" />
                  <span>{selectedMember.position}</span>
                </span>
              </div>
            </div>

            <div className="py-5 flex flex-col gap-4">
              <p className="text-sm lg:text-base text-[#e2e2e5] leading-relaxed text-justify">
                {selectedMember.bio}
              </p>

              <div className="rounded-xl bg-[#202327] border border-[#E9D19B]/25 px-4 py-3 text-center text-sm font-bold text-[#E9D19B]">
                {selectedMember.slogan}
              </div>

              {/* 3 Progress Gauges */}
              <div className="flex flex-col gap-3 mt-1">
                {[
                  {
                    label: 'رضایت‌مندی شما',
                    value: selectedMember.satisfaction,
                    max: 5,
                  },
                  {
                    label: 'تبحر علمی',
                    value: selectedMember.expertise,
                    max: 10,
                  },
                  {
                    label: 'امتیاز زرین‌اکزم',
                    value: selectedMember.zarinScore,
                    max: 10,
                  },
                ].map((g) => {
                  const pct = gaugeReady ? (g.value / g.max) * 100 : 0;
                  return (
                    <div
                      key={g.label}
                      className="rounded-xl bg-[#141619] border border-white/5 p-3.5"
                    >
                      <div className="flex items-center justify-between text-xs mb-2">
                        <span className="text-[#d0c5b5] font-medium flex items-center gap-1.5">
                          <Award className="w-3.5 h-3.5 text-[#E9D19B]" />
                          <span>{g.label}</span>
                        </span>
                        <span className="text-[#E9D19B] font-bold tabular-nums" dir="ltr">
                          {g.value.toFixed(1)} / {g.max}
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-l from-[#E9D19B] to-[#94743E] transition-all duration-700 ease-out"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
