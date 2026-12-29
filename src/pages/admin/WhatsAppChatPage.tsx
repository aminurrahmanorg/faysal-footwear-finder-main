import { useMemo, useState, useRef, useEffect } from 'react';
import { useWhatsAppMessages, sendWhatsApp, type WhatsAppMessage } from '@/hooks/useWhatsAppMessages';
import { useSettings } from '@/hooks/useDatabase';
import { ArrowLeft, Send, Search, MessageCircle, CheckCheck, Check, AlertCircle, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';

interface Conversation {
  phone: string;
  name: string;
  last: WhatsAppMessage;
  unread: number;
  count: number;
}

const StatusIcon = ({ status }: { status: string | null }) => {
  if (status === 'read') return <CheckCheck className="w-3.5 h-3.5 text-blue-500" />;
  if (status === 'delivered') return <CheckCheck className="w-3.5 h-3.5 text-muted-foreground" />;
  if (status === 'sent') return <Check className="w-3.5 h-3.5 text-muted-foreground" />;
  if (status === 'failed') return <AlertCircle className="w-3.5 h-3.5 text-destructive" />;
  return <Clock className="w-3.5 h-3.5 text-muted-foreground" />;
};

const MessageMedia = ({ message }: { message: WhatsAppMessage }) => {
  if (!message.media_url) return null;

  if (message.media_type === 'image') {
    return (
      <a href={message.media_url} target="_blank" rel="noreferrer" className="block mb-2">
        <img src={message.media_url} alt="WhatsApp attachment" className="max-h-72 w-full rounded-md object-cover" loading="lazy" />
      </a>
    );
  }

  if (message.media_type === 'video') {
    return <video src={message.media_url} controls className="mb-2 max-h-72 w-full rounded-md" />;
  }

  if (message.media_type === 'audio') {
    return <audio src={message.media_url} controls className="mb-2 w-full" />;
  }

  return (
    <a href={message.media_url} target="_blank" rel="noreferrer" className="mb-2 block text-xs font-semibold text-primary underline">
      Open attachment
    </a>
  );
};

const WhatsAppChatPage = () => {
  const { data: messages = [], isLoading } = useWhatsAppMessages();
  const { data: settings } = useSettings();
  const wsEnabled = (settings as any)?.wa_enabled;

  const [selectedPhone, setSelectedPhone] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [composer, setComposer] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const conversations = useMemo<Conversation[]>(() => {
    const byPhone = new Map<string, WhatsAppMessage[]>();
    for (const m of messages) {
      const arr = byPhone.get(m.customer_phone) || [];
      arr.push(m);
      byPhone.set(m.customer_phone, arr);
    }
    const list: Conversation[] = [];
    for (const [phone, arr] of byPhone) {
      arr.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
      const last = arr[arr.length - 1];
      let unread = 0;
      for (let i = arr.length - 1; i >= 0; i--) {
        if (arr[i].direction === 'inbound') unread++;
        else break;
      }
      const name = arr.map(m => m.customer_name).filter(Boolean)[0] || '';
      list.push({ phone, name, last, unread, count: arr.length });
    }
    list.sort((a, b) => new Date(b.last.created_at).getTime() - new Date(a.last.created_at).getTime());
    return list;
  }, [messages]);

  const filteredConversations = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter(c =>
      c.phone.toLowerCase().includes(q) ||
      (c.name || '').toLowerCase().includes(q) ||
      (c.last.body || '').toLowerCase().includes(q),
    );
  }, [conversations, search]);

  const activeThread = useMemo(() => {
    if (!selectedPhone) return [] as WhatsAppMessage[];
    return messages
      .filter(m => m.customer_phone === selectedPhone)
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  }, [messages, selectedPhone]);

  const activeName = activeThread.find(m => m.customer_name)?.customer_name || '';

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeThread.length, selectedPhone]);

  const handleSend = async () => {
    if (!composer.trim() || !selectedPhone) return;
    if (!wsEnabled) { toast.error('Enable WhatsApp API in Settings first'); return; }
    setSending(true);
    try {
      await sendWhatsApp({ to: selectedPhone, message: composer, customer_name: activeName || undefined });
      setComposer('');
      toast.success('Message sent');
    } catch (e: any) {
      toast.error(e?.message || 'Failed to send');
    } finally {
      setSending(false);
    }
  };

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="font-heading text-3xl font-bold uppercase tracking-wider text-foreground">WhatsApp Chat</h1>
          <p className="font-body text-sm text-muted-foreground mt-1">
            {wsEnabled ? 'Live inbox — incoming and outgoing messages' : 'Enable WhatsApp API in Settings to start chatting'}
          </p>
        </div>
        {!wsEnabled && (
          <a href="/admin/settings" className="text-xs text-primary underline">Open Settings</a>
        )}
      </div>

      <div className="bg-card border border-border rounded-lg overflow-hidden flex" style={{ height: 'calc(100vh - 200px)', minHeight: 500 }}>
        {/* Conversation list */}
        <div className={`${selectedPhone ? 'hidden md:flex' : 'flex'} w-full md:w-80 border-r border-border flex-col`}>
          <div className="p-3 border-b border-border">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search name or phone..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-background border border-border rounded-md font-body focus:outline-none focus:border-primary"
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto">
            {isLoading && <p className="p-4 text-xs text-muted-foreground">Loading...</p>}
            {!isLoading && filteredConversations.length === 0 && (
              <p className="p-6 text-xs text-muted-foreground text-center">No conversations yet.</p>
            )}
            {filteredConversations.map(c => (
              <button
                key={c.phone}
                onClick={() => setSelectedPhone(c.phone)}
                className={`w-full text-left px-3 py-3 border-b border-border/50 flex gap-3 items-start hover:bg-secondary/50 transition-colors ${selectedPhone === c.phone ? 'bg-secondary' : ''}`}
              >
                <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm shrink-0">
                  {(c.name || c.phone).slice(0, 2).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-body text-sm font-semibold text-foreground truncate">
                      {c.name || c.phone}
                    </p>
                    <span className="text-[10px] text-muted-foreground shrink-0">
                      {formatDistanceToNow(new Date(c.last.created_at), { addSuffix: false })}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 mt-0.5">
                    <p className="text-xs text-muted-foreground truncate">
                      {c.last.direction === 'outbound' ? '✓ ' : ''}{c.last.body || ''}
                    </p>
                    {c.unread > 0 && (
                      <span className="bg-green-500 text-white text-[10px] font-bold rounded-full px-1.5 min-w-[18px] h-[18px] flex items-center justify-center shrink-0">
                        {c.unread}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Active chat */}
        <div className={`${selectedPhone ? 'flex' : 'hidden md:flex'} flex-1 flex-col bg-secondary/30`}>
          {!selectedPhone ? (
            <div className="flex-1 flex items-center justify-center text-muted-foreground flex-col gap-2">
              <MessageCircle className="w-12 h-12 opacity-30" />
              <p className="text-sm">Select a conversation</p>
            </div>
          ) : (
            <>
              <div className="p-3 border-b border-border bg-card flex items-center gap-3">
                <button className="md:hidden text-muted-foreground" onClick={() => setSelectedPhone(null)}>
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">
                  {(activeName || selectedPhone).slice(0, 2).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-body text-sm font-semibold truncate">{activeName || selectedPhone}</p>
                  <p className="text-xs text-muted-foreground">+{selectedPhone}</p>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-2">
                {activeThread.map(m => (
                  <div key={m.id} className={`flex ${m.direction === 'outbound' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[75%] rounded-lg px-3 py-2 ${
                      m.direction === 'outbound' ? 'bg-green-100 dark:bg-green-900/40 text-foreground' : 'bg-card border border-border text-foreground'
                    }`}>
                      {m.template_name && (
                        <p className="text-[10px] uppercase text-muted-foreground mb-1">Template: {m.template_name}</p>
                      )}
                      <MessageMedia message={m} />
                      <p className="text-sm whitespace-pre-wrap break-words">{m.body}</p>
                      <div className="flex items-center justify-end gap-1 mt-1">
                        <span className="text-[10px] text-muted-foreground">
                          {new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        {m.direction === 'outbound' && <StatusIcon status={m.status} />}
                      </div>
                      {m.error && <p className="text-[10px] text-destructive mt-1">{m.error}</p>}
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              <div className="p-3 border-t border-border bg-card flex gap-2">
                <textarea
                  value={composer}
                  onChange={e => setComposer(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
                  }}
                  rows={2}
                  placeholder={wsEnabled ? 'Type a message... (Enter to send, Shift+Enter for new line)' : 'WhatsApp API disabled'}
                  disabled={!wsEnabled || sending}
                  className="flex-1 px-3 py-2 text-sm bg-background border border-border rounded-md font-body resize-none focus:outline-none focus:border-primary"
                />
                <button
                  onClick={handleSend}
                  disabled={!composer.trim() || sending || !wsEnabled}
                  className="bg-green-600 hover:bg-green-700 text-white px-4 rounded-md flex items-center gap-1.5 text-sm font-semibold disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default WhatsAppChatPage;
