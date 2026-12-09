import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bot,
  Send,
  Trash2,
  Plus,
  MessageSquare,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { aiService, SUGGESTED_QUESTIONS } from '../services/aiService';
import ConfirmDialog from '../components/common/ConfirmDialog';

export default function AdvisorPage() {
  const { transactions, budgets, goals, selectedMonth, currency, addToast } = useFinance();

  const [sessions, setSessions] = useState(() => aiService.getSessions());
  const [activeSessionId, setActiveSessionId] = useState(() => {
    const initial = aiService.getSessions();
    return initial[0]?.id || 'chat_default';
  });
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [clearConfirmOpen, setClearConfirmOpen] = useState(false);

  const messagesEndRef = useRef(null);

  const activeSession = useMemo(
    () => sessions.find((s) => s.id === activeSessionId) || sessions[0],
    [sessions, activeSessionId]
  );

  const insights = useMemo(
    () =>
      aiService.generateInsights({
        transactions,
        budgets,
        goals,
        selectedMonth,
        currency,
      }),
    [transactions, budgets, goals, selectedMonth, currency]
  );

  useEffect(() => {
    aiService.saveSessions(sessions);
  }, [sessions]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeSession?.messages?.length, isTyping]);

  const handleSend = async (promptText) => {
    const trimmed = (promptText ?? input).trim();
    if (!trimmed || isTyping) return;

    const userMsg = {
      id: `msg_u_${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toISOString(),
    };

    const targetId = activeSession.id;
    setSessions((prev) =>
      prev.map((s) =>
        s.id === targetId
          ? {
              ...s,
              title:
                s.messages.length <= 1
                  ? trimmed.slice(0, 36) + (trimmed.length > 36 ? '…' : '')
                  : s.title,
              updatedAt: new Date().toISOString(),
              messages: [...s.messages, userMsg],
            }
          : s
      )
    );
    setInput('');
    setIsTyping(true);

    try {
      const assistantMsg = await aiService.sendMessage({
        prompt: trimmed,
        context: { transactions, budgets, goals, selectedMonth, currency },
        conversationId: targetId.startsWith('chat_') || targetId === 'chat_default' ? undefined : targetId,
      });
      setSessions((prev) =>
        prev.map((s) =>
          s.id === targetId
            ? {
                ...s,
                updatedAt: new Date().toISOString(),
                id: assistantMsg.conversationId || s.id,
                messages: [...s.messages, assistantMsg],
              }
            : s
        )
      );
    } catch (error) {
      const errorMsg = { id: `msg_error_${Date.now()}`, role: 'assistant', summary: 'Unable to get AI response', content: error.message || 'Please try again.', timestamp: new Date().toISOString() };
      setSessions((prev) => prev.map((s) => s.id === targetId ? { ...s, messages: [...s.messages, errorMsg] } : s));
    } finally {
      setIsTyping(false);
    }
  };

  const createNewConversation = () => {
    const newSession = {
      id: `chat_${Date.now()}`,
      title: 'New Financial Check-in',
      updatedAt: new Date().toISOString(),
      messages: [
        {
          id: `msg_welcome_${Date.now()}`,
          role: 'assistant',
          summary: 'Ready for Analysis',
          content:
            'Ask a question about your monthly expenses, category trends, budgets, or savings targets.',
          timestamp: new Date().toISOString(),
        },
      ],
    };
    setSessions((prev) => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
  };

  const clearActiveConversation = () => {
    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSession.id
          ? {
              ...s,
              title: 'New Financial Check-in',
              updatedAt: new Date().toISOString(),
              messages: [
                {
                  id: `msg_reset_${Date.now()}`,
                  role: 'assistant',
                  summary: 'Conversation Cleared',
                  content:
                    'Your conversation history was cleared. Choose a prompt below or ask a new question.',
                  timestamp: new Date().toISOString(),
                },
              ],
            }
          : s
      )
    );
    addToast('Conversation cleared.', 'info');
  };

  const getToneIcon = (tone) => {
    if (tone === 'danger') return <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />;
    if (tone === 'warning') return <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />;
    if (tone === 'success') return <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />;
    return <Info className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            AI Financial Advisor
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Simulated conversational insights derived from your current ledger, structured for <code className="font-mono text-xs">POST /api/ai/chat</code>.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={createNewConversation}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#0B1528] text-white hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-700 whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Chat</span>
          </button>
          <button
            type="button"
            onClick={() => setClearConfirmOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Chat</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Chat Workspace */}
        <div className="lg:col-span-8 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col h-[640px] overflow-hidden">
          {/* Assistant Header */}
          <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 bg-slate-50/60 dark:bg-slate-900">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#0B1528] dark:bg-emerald-600 text-white flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  FinSight Advisor
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Local financial analysis simulation
                </p>
              </div>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[180px]">
              {activeSession?.title}
            </span>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {activeSession?.messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  {isUser ? (
                    <div className="max-w-lg rounded-xl rounded-br-xs bg-[#0B1528] dark:bg-emerald-600 text-white px-4 py-3 text-sm leading-relaxed">
                      {msg.content}
                    </div>
                  ) : (
                    <div className="flex items-start gap-3 max-w-xl">
                      <div className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                        <Bot className="w-4 h-4" />
                      </div>
                      <div className="rounded-xl rounded-tl-xs bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/80 px-4 py-3 text-sm space-y-1.5">
                        {msg.summary && (
                          <p className="font-semibold text-slate-900 dark:text-white text-xs uppercase tracking-wider">
                            {msg.summary}
                          </p>
                        )}
                        <p className="text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed">
                          {msg.content}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {isTyping && (
              <div className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="rounded-xl rounded-tl-xs bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
                  Analyzing your transactions and budgets...
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Suggested Prompts + Input */}
          <div className="border-t border-slate-200 dark:border-slate-800 p-4 space-y-3 bg-white dark:bg-slate-900">
            <div className="flex flex-wrap gap-2">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={isTyping}
                  onClick={() => handleSend(q)}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-2.5"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about your spending, category limits, or savings plan..."
                aria-label="Ask AI financial advisor"
                className="flex-1 px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
              <button
                type="submit"
                disabled={!input.trim() || isTyping}
                aria-label="Send message"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0B1528] text-white hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-700 disabled:opacity-50 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </form>
          </div>
        </div>

        {/* Right Sidebar: Financial Insights + Recent Chats */}
        <div className="lg:col-span-4 space-y-6">
          {/* Structured Financial Insights */}
          <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Financial Insights
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Automated observations from your active ledger
              </p>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {insights.map((ins) => (
                <div key={ins.id} className="py-3.5 first:pt-1 last:pb-1 space-y-1">
                  <div className="flex items-center gap-2">
                    {getToneIcon(ins.tone)}
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {ins.category}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {ins.title}
                  </p>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {ins.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Chat History */}
          <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Recent Conversations
            </h2>
            <div className="space-y-1.5">
              {sessions.slice(0, 5).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveSessionId(s.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-xs transition-colors cursor-pointer ${
                    s.id === activeSession?.id
                      ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300 font-semibold'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{s.title}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={clearConfirmOpen}
        onClose={() => setClearConfirmOpen(false)}
        onConfirm={clearActiveConversation}
        title="Clear Conversation"
        description="Remove all messages in this advisor thread?"
        confirmLabel="Clear"
      />
    </div>
  );
}
