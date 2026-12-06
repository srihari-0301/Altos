import React, { useState } from 'react';
import { Send, Sparkles, CornerDownLeft } from 'lucide-react';

interface CommandInputProps {
  onSubmit: (command: string) => void;
  isLoading?: boolean;
}

const PRESET_COMMANDS = [
  "Prepare everything I need for tomorrow.",
  "Check urgent emails and draft replies.",
  "Scan my calendar for conflicts and check upcoming bills.",
  "Analyze pending assignments and rank emergency priorities."
];

export const CommandInput: React.FC<CommandInputProps> = ({ onSubmit, isLoading }) => {
  const [command, setCommand] = useState('');

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSend = () => {
    if (!command.trim() || isLoading) return;
    onSubmit(command.trim());
    setCommand('');
  };

  return (
    <div className="w-full space-y-3">
      <div
        className="relative rounded-2xl p-1 transition-all duration-300 focus-within:ring-2 focus-within:ring-purple-500/50 shadow-xl"
        style={{
          background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.3), rgba(59, 130, 246, 0.2))',
        }}
      >
        <div
          className="rounded-xl p-3 flex flex-col justify-between"
          style={{ background: '#0d1117' }}
        >
          <div className="flex items-start gap-2.5">
            <Sparkles size={18} className="text-purple-400 mt-1 shrink-0" />
            <textarea
              value={command}
              onChange={(e) => setCommand(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Tell ALTOS what you need handled... (e.g. 'Prepare everything I need for tomorrow.')"
              className="w-full bg-transparent resize-none border-none outline-none text-sm placeholder:text-slate-500 min-h-[72px]"
              style={{ color: '#f0f6fc' }}
              disabled={isLoading}
            />
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#30363d]/50 mt-2">
            <span className="text-[11px] text-slate-500 flex items-center gap-1">
              Press <kbd className="px-1.5 py-0.5 rounded text-[10px] bg-[#161b22] border border-[#30363d]">Enter <CornerDownLeft size={10} className="inline" /></kbd> to run
            </span>

            <button
              onClick={handleSend}
              disabled={!command.trim() || isLoading}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 shadow-md shadow-purple-500/20"
            >
              {isLoading ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Delegating...</span>
                </>
              ) : (
                <>
                  <Send size={13} />
                  <span>Execute Command</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Preset pills */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-slate-500 font-medium">Quick Prompts:</span>
        {PRESET_COMMANDS.map((preset, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setCommand(preset)}
            className="text-xs px-3 py-1 rounded-full transition-all text-slate-400 hover:text-slate-200 border border-[#30363d] hover:border-purple-500/50 bg-[#161b22]/60 hover:bg-[#161b22]"
          >
            {preset}
          </button>
        ))}
      </div>
    </div>
  );
};
