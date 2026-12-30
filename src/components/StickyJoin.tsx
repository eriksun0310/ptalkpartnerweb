'use client';

import { useEffect, useState } from 'react';

/**
 * 手機版底部固定的「我想加入」按鈕。
 * 滑過 Hero 後才出現，滑到加入或合約區塊時隱藏，避免重複按鈕、也避免擋到簽署卡截圖。
 */
export function StickyJoin() {
  const [heroVisible, setHeroVisible] = useState(true);
  const [joinVisible, setJoinVisible] = useState(false);

  const [signVisible, setSignVisible] = useState(false);

  useEffect(() => {
    const hero = document.getElementById('hero');
    const join = document.getElementById('join');
    const sign = document.getElementById('sign');
    if (!hero || !join || !sign) return;

    const observer = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.target === hero) setHeroVisible(e.isIntersecting);
        if (e.target === join) setJoinVisible(e.isIntersecting);
        if (e.target === sign) setSignVisible(e.isIntersecting);
      }
    });
    observer.observe(hero);
    observer.observe(join);
    observer.observe(sign);
    return () => observer.disconnect();
  }, []);

  const show = !heroVisible && !joinVisible && !signVisible;

  return (
    <div
      aria-hidden={!show}
      className={`fixed inset-x-0 bottom-0 z-10 border-t border-line bg-bg/95 px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur transition-transform duration-200 sm:hidden ${show ? 'translate-y-0' : 'pointer-events-none translate-y-full'}`}
    >
      <a
        href="#join"
        tabIndex={show ? 0 : -1}
        className="block rounded-full bg-brand py-3 text-center text-[15px] font-bold text-card"
      >
        我想加入
      </a>
    </div>
  );
}
