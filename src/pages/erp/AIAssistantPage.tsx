import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles, TrendingUp, Package, Users, IndianRupee, AlertTriangle, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatCurrency } from '@/lib/utils';
import { askAI } from "@/services/aiService";

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const suggestions = [
  { icon: Package, text: 'How much stock is available?' },
  { icon: AlertTriangle, text: 'Which products are low in stock?' },
  { icon: Users, text: 'Who are the top customers?' },
  { icon: IndianRupee, text: "What is today's revenue?" },
  { icon: TrendingUp, text: "Forecast next month's sales" },
  { icon: AlertTriangle, text: 'Which invoices are overdue?' },
];

const aiResponses: Record<string, string> = {
  'stock': `📦 **Current Stock Summary:**\n\n| Product | Stock | Status |\n|---------|------:|--------|\n| TMT 8mm (Tata) | 12,500 Kg | ✅ Healthy |\n| TMT 10mm (Tata) | 18,500 Kg | ✅ Healthy |\n| TMT 12mm (JSW) | 9,800 Kg | ✅ Healthy |\n| TMT 16mm (SAIL) | 22,000 Kg | ✅ Healthy |\n| UltraTech OPC 53 | 3,200 Bags | ✅ Healthy |\n| ACC PPC | 2,800 Bags | ✅ Healthy |\n| Ambuja OPC 43 | 1,850 Bags | ✅ Healthy |\n| GI Pipe 1" | 450 Pcs | ⚠️ Monitor |\n| MS Angle 50x50 | 320 Pcs | ⚠️ Monitor |\n| ISMC 150 | 85 Pcs | 🔴 Low |\n\n**Total Inventory Value: ₹1.2 Crore**\n\n💡 *Recommendation: Consider reordering ISMC 150 channels — stock is below reorder level.*`,
  'low': `⚠️ **Low Stock Alert - 3 Products Need Attention:**\n\n1. **ISMC 150 Channel** — 85 units (Reorder: 15) — Status: 🟢 Above reorder but declining fast\n2. **MS Angle 50x50x6mm** — 320 units (Reorder: 40) — Status: 🟡 Monitor\n3. **GI Pipe 1 inch** — 450 units (Reorder: 50) — Status: 🟡 Monitor\n\n📊 **Trend Analysis:** ISMC 150 consumption increased 35% this month. At current rate, stock will last ~2 weeks.\n\n💡 **Recommendation:** Place a purchase order with SAIL dealer for 200 units of ISMC 150 and 100 units of MS Angle immediately.`,
  'top': `👥 **Top 5 Customers by Revenue:**\n\n1. 🥇 **Metro Infrastructure Ltd** — ₹52,00,000 (65 orders)\n   - Outstanding: ₹2,15,000 | Tier: Platinum\n\n2. 🥈 **Sai Constructions Pvt Ltd** — ₹23,50,000 (47 orders)\n   - Outstanding: ₹85,000 | Tier: Platinum\n\n3. 🥉 **BuildRight Engineers** — ₹15,80,000 (32 orders)\n   - Outstanding: ₹42,000 | Tier: Gold\n\n4. **Krishna Builders** — ₹8,90,000 (21 orders)\n   - Outstanding: ₹28,000 | Tier: Silver\n\n5. **Lakshmi Homes** — ₹3,20,000 (8 orders)\n   - Outstanding: ₹12,000 | Tier: Bronze\n\n💡 *Metro Infrastructure contributes 38% of total revenue. Consider offering them a loyalty discount.*`,
  'revenue': `💰 **Today's Revenue Summary (23 Jun 2024):**\n\n- **Today's Sales:** ₹3,20,000\n- **Orders Today:** 3\n- **Average Order Value:** ₹1,06,667\n\n📈 **Comparison:**\n- vs Yesterday: +22.1% ↑\n- vs Last Week Avg: +15.3% ↑\n- vs Month Avg: +8.5% ↑\n\n**Top Selling Today:**\n1. TMT Steel 10mm — ₹1,85,000\n2. UltraTech Cement — ₹95,000\n3. Binding Wire — ₹40,000\n\n💡 *Strong day! Revenue is trending 12.5% above monthly target.*`,
  'forecast': `📈 **Sales Forecast — Next 3 Months (AI Prediction):**\n\n| Month | Predicted | Range | Confidence |\n|-------|----------:|-------|:-----------:|\n| Jul 2024 | ₹48,00,000 | ₹42L - ₹54L | 87% |\n| Aug 2024 | ₹51,00,000 | ₹44L - ₹58L | 82% |\n| Sep 2024 | ₹46,00,000 | ₹39L - ₹53L | 78% |\n\n📊 **Key Insights:**\n- Upward trend expected due to monsoon construction season\n- TMT Steel demand to increase 15-20%\n- Cement demand may dip slightly in Aug (monsoon effect)\n\n💡 **Recommendations:**\n1. Stock up on TMT bars — increase by 20%\n2. Maintain cement at current levels\n3. Prepare for ₹1.45 Cr quarterly revenue`,
  'overdue': `🔴 **Overdue Invoices:**\n\n1. **INV/24-25/00001** — Sai Constructions\n   - Amount: ₹48,600 (of ₹2,48,600)\n   - Due: 20 Jul 2024\n   - Status: Partially Paid\n   - Days Overdue: Not yet due (3 days remaining)\n\n📊 **Outstanding Summary:**\n- Total Receivables: ₹4,37,980\n- 0-30 days: ₹3,89,380 (89%)\n- 30-60 days: ₹48,600 (11%)\n- 60+ days: ₹0 (0%)\n\n💡 *Overall receivables health is GOOD. Only 11% of receivables are approaching due date. Send a payment reminder to Sai Constructions.*`,
};



export default function AIAssistantPage() {
  const [messages, setMessages] = useState<Message[]>([
    { id: '0', role: 'assistant', content: '👋 Hello! I\'m **Jayasree AI**, your intelligent business assistant.\n\nI can analyze your inventory, sales, customers, and financials in real-time. Ask me anything about your business!', timestamp: new Date() },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const getAIResponse = async (message: string) => {
  try {
    setLoading(true);

    const response = await askAI(message);

    return response.answer;
  } catch (err) {
    console.error(err);
    return "Unable to connect to the AI server.";
  } finally {
    setLoading(false);
  }
};


  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text: string) => {
  if (!text.trim()) return;

  const userMsg: Message = {
    id: Date.now().toString(),
    role: "user",
    content: text,
    timestamp: new Date(),
  };

  setMessages((prev) => [...prev, userMsg]);
  setInput("");
  setIsTyping(true);

  try {
    const response = await getAIResponse(text);

    const aiMsg: Message = {
      id: (Date.now() + 1).toString(),
      role: "assistant",
      content: response,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, aiMsg]);
  } catch (error: any) {
    console.error("AI Error");
    console.log(error);
    console.log(error.response);
    console.log(error.response?.data);

    const aiMsg: Message = {
      id: (Date.now() + 1).toString(),
      role: "assistant",
      content: "Unable to connect to the AI server.",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, aiMsg]);
  } finally {
    setIsTyping(false);
  }
};

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - var(--header-height) - 3rem)' }}>
      <div style={{ marginBottom: '1rem' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Sparkles size={24} color="var(--color-accent-400)" /> Jayasree AI Assistant
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>AI-powered business intelligence at your fingertips</p>
      </div>

      {/* Chat Area */}
      <div className="glass-card" style={{ flex: 1, padding: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Messages */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <AnimatePresence>
            {messages.map(msg => (
              <motion.div key={msg.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}
                style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', maxWidth: msg.role === 'user' ? '80%' : '90%', alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start', flexDirection: msg.role === 'user' ? 'row-reverse' : 'row' }}>
                <div style={{
                  width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
                  background: msg.role === 'assistant' ? 'var(--gradient-accent)' : 'var(--bg-tertiary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {msg.role === 'assistant' ? <Bot size={16} color="var(--text-inverse)" /> : <User size={16} color="var(--text-secondary)" />}
                </div>
                <div style={{
                  padding: '1rem 1.25rem', borderRadius: 'var(--radius-lg)',
                  background: msg.role === 'user' ? 'rgba(245,158,11,0.1)' : 'var(--bg-tertiary)',
                  border: `1px solid ${msg.role === 'user' ? 'rgba(245,158,11,0.2)' : 'var(--border-primary)'}`,
                  fontSize: '0.9rem', lineHeight: 1.7, color: 'var(--text-secondary)',
                  whiteSpace: 'pre-wrap',
                }}>
                  {msg.content.split('\n').map((line, i) => {
                    if (line.startsWith('**') && line.endsWith('**')) return <strong key={i} style={{ color: 'var(--text-primary)' }}>{line.replace(/\*\*/g, '')}<br /></strong>;
                    if (line.startsWith('|')) return <span key={i} style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>{line}<br /></span>;
                    if (line.startsWith('💡') || line.startsWith('📊') || line.startsWith('📈') || line.startsWith('📦') || line.startsWith('⚠️') || line.startsWith('🔴') || line.startsWith('👥') || line.startsWith('💰')) return <div key={i} style={{ marginTop: '0.5rem', color: 'var(--text-primary)' }}>{line}</div>;
                    return <span key={i}>{line}<br /></span>;
                  })}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {isTyping && (
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--gradient-accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Bot size={16} color="var(--text-inverse)" />
              </div>
              <div style={{ display: 'flex', gap: '0.3rem', padding: '1rem', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-lg)' }}>
                <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} color="var(--color-accent-400)" />
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Analyzing...</span>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Suggestions */}
        {messages.length <= 1 && (
          <div style={{ padding: '0 1.5rem 1rem', display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {suggestions.map(s => {
              const Icon = s.icon;
              return (
                <button key={s.text} onClick={() => sendMessage(s.text)}
                  style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', background: 'var(--bg-tertiary)', border: '1px solid var(--border-primary)', borderRadius: 'var(--radius-full)', fontSize: '0.8rem', color: 'var(--text-secondary)', cursor: 'pointer', transition: 'all var(--transition-fast)' }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--color-accent-400)'; e.currentTarget.style.color = 'var(--color-accent-400)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border-primary)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}>
                  <Icon size={14} /> {s.text}
                </button>
              );
            })}
          </div>
        )}

        {/* Input */}
        <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid var(--border-primary)', display: 'flex', gap: '0.75rem' }}>
          <input className="input-field" placeholder="Ask Jayasree AI anything about your business..." value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') sendMessage(input); }}
            style={{ flex: 1, height: 44 }} />
          <button onClick={() => sendMessage(input)} className="btn btn-primary" style={{ height: 44, width: 44, padding: 0 }} disabled={!input.trim() || isTyping}>
            <Send size={18} />
          </button>
        </div>
      </div>

      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
