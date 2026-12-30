'use client';

import { useRef, useState, type PointerEvent } from 'react';

const ACK_ITEMS = [
  '本人已閱讀並理解全部條款，特別是第五條之平台技術限制。',
  '本人理解分潤以 Apple App Store 數據計算，Google Play 之購買暫不納入。',
  '本人理解數據顯示門檻僅影響數據顯示，不影響分潤請求權。',
  '本人理解 last-touch 歸因之規則，即多次點擊時僅計入最後一次點擊之連結。',
  '本人同意甲方依第十一條蒐集及使用本人之個人資料。',
] as const;

const INPUT_CLASS =
  'mt-0.5 block h-10 w-full min-w-0 rounded-lg border border-line-2 bg-card px-2.5 text-[16px] text-ink';

/** 日期欄位預設帶今天（在瀏覽器端填入，避免與預先產生的 HTML 不一致） */
function fillToday(el: HTMLInputElement | null) {
  if (!el || el.value) return;
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  el.value = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/**
 * 簽署卡：線上填寫 + 手指簽名，填好後直接截圖回傳。
 * 資料只留在使用者的畫面上，不會送出或儲存。
 */
export function SignCard() {
  const [fieldsOk, setFieldsOk] = useState(false);
  const [signed, setSigned] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const last = useRef<{ x: number; y: number } | null>(null);
  const done = fieldsOk && signed;

  function point(e: PointerEvent<HTMLCanvasElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  function start(e: PointerEvent<HTMLCanvasElement>) {
    const c = e.currentTarget;
    c.setPointerCapture(e.pointerId);
    // 簽第一筆前才依實際顯示尺寸設定解析度（改尺寸會清空畫布）
    if (!signed) {
      const ratio = window.devicePixelRatio || 1;
      c.width = c.clientWidth * ratio;
      c.height = c.clientHeight * ratio;
      c.getContext('2d')?.scale(ratio, ratio);
    }
    last.current = point(e);
  }

  function move(e: PointerEvent<HTMLCanvasElement>) {
    const ctx = e.currentTarget.getContext('2d');
    if (!ctx || !last.current) return;
    const p = point(e);
    ctx.strokeStyle = getComputedStyle(e.currentTarget).color;
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(last.current.x, last.current.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    last.current = p;
    setSigned(true);
  }

  function stop() {
    last.current = null;
  }

  function clear() {
    const c = canvasRef.current;
    c?.getContext('2d')?.clearRect(0, 0, c.width, c.height);
    setSigned(false);
  }

  return (
    <div className="mt-5">
      <p
        aria-live="polite"
        className={`mb-2 text-[14.5px] font-semibold ${done ? 'text-brand' : 'text-ink-2'}`}
      >
        {done
          ? '填好了！把下面整張簽署卡截圖傳給我們就完成了。'
          : '填完欄位、勾選同意、簽上名字，再截圖下面這張卡。'}
      </p>

      <form
        ref={(el) => {
          if (el) setFieldsOk(el.checkValidity());
        }}
        onChange={(e) => setFieldsOk(e.currentTarget.checkValidity())}
        onSubmit={(e) => e.preventDefault()}
        className="rounded-2xl border-[1.5px] border-ink bg-card px-4 py-4 sm:px-6"
      >
        <p className="text-[11px] font-bold tracking-[0.2em] text-brand">PTALK 合作夥伴計劃</p>
        <h3 className="mb-3 text-lg font-bold">推廣合作協議書　簽署卡</h3>

        <div className="grid grid-cols-2 gap-x-3 gap-y-2.5 text-[12px] text-ink-2">
          <label className="col-span-2">
            乙方全名
            <input required pattern=".*\S.*" autoComplete="name" className={INPUT_CLASS} />
          </label>
          <label className="col-span-2">
            聯絡方式
            <input required pattern=".*\S.*" placeholder="Email / Threads" className={INPUT_CLASS} />
          </label>
          <label>
            簽署日期
            <input ref={fillToday} type="date" required className={INPUT_CLASS} />
          </label>
          <label>
            合作起始日
            <input ref={fillToday} type="date" required className={INPUT_CLASS} />
          </label>
        </div>

        <ul className="mt-3 list-disc pl-4 text-[12px]/[1.6] text-ink-2">
          {ACK_ITEMS.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ul>
        <label className="mt-2 flex items-center gap-2 text-[13.5px] font-bold">
          <input type="checkbox" required className="size-5 shrink-0 accent-brand" />
          我同意協議書全部條款及以上事項
        </label>

        <div className="mt-3 flex items-center justify-between text-[12px] text-ink-2">
          <span>簽名（用手指或滑鼠簽全名）</span>
          <button type="button" onClick={clear} className="cursor-pointer px-2 py-1 underline">
            清除重簽
          </button>
        </div>
        <canvas
          ref={canvasRef}
          aria-label="簽名欄"
          onPointerDown={start}
          onPointerMove={move}
          onPointerUp={stop}
          onPointerCancel={stop}
          className="block h-28 w-full touch-none rounded-lg border border-dashed border-line-2 bg-bg text-ink"
        />
      </form>
    </div>
  );
}
