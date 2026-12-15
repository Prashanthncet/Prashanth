import React, { useId, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Eye, EyeOff } from 'lucide-react';

interface Props {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  autoComplete?: 'current-password' | 'new-password';
  autoFocus?: boolean;
  disabled?: boolean;
  onCapsLock?: (on: boolean) => void;
}

const inputCls =
  'w-full pl-3.5 pr-12 py-2.5 rounded-xl bg-[#050508]/90 border border-white/12 text-sm text-white placeholder-[#64748b] focus:outline-none focus:border-[var(--accent-bright)] focus:ring-2 focus:ring-[var(--accent)]/25 transition disabled:opacity-60';
const labelCls = 'block font-mono-label text-xs uppercase tracking-wider text-[#94a3b8] mb-1.5';

/** Password input with an animated show/hide eye toggle. Hidden by default. */
export const PasswordField: React.FC<Props> = ({
  label, value, onChange, placeholder, autoComplete = 'current-password', autoFocus, disabled, onCapsLock,
}) => {
  const [visible, setVisible] = useState(false);
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className={labelCls}>{label}</label>
      <div className="relative">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyUp={(e) => onCapsLock?.(e.getModifierState('CapsLock'))}
          placeholder={placeholder}
          autoComplete={autoComplete}
          autoFocus={autoFocus}
          disabled={disabled}
          spellCheck={false}
          autoCapitalize="off"
          className={inputCls}
        />
        <motion.button
          type="button"
          onClick={() => setVisible((v) => !v)}
          whileTap={{ scale: 0.85 }}
          whileHover={{ scale: 1.08 }}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
          className="absolute right-1.5 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-[#94a3b8] transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={visible ? 'off' : 'on'}
              initial={{ opacity: 0, rotate: -90, scale: 0.4 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, rotate: 90, scale: 0.4 }}
              transition={{ duration: 0.18 }}
              className="grid place-items-center"
              style={visible ? { color: 'var(--accent-bright)' } : undefined}
            >
              {visible ? <EyeOff size={18} /> : <Eye size={18} />}
            </motion.span>
          </AnimatePresence>
        </motion.button>
      </div>
    </div>
  );
};
